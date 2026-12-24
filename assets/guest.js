// 게스트 세션: 익명 가입, 갱신, 저장. Supabase Auth 요청 두 개만 쓰므로 라이브러리 없이 fetch로 부른다.
const FRESH_MS = 60_000;   // 게임이 다시 물어도 이 시간 안에는 같은 토큰으로 답한다
const EARLY_MS = 90_000;   // 만료 전에 미리 바꾼다
const TIMEOUT_MS = 15_000;
// 이 답일 때만 저장한 게스트를 지운다. 통신 오류나 다른 거절로는 지우지 않는다.
const LOST = new Set(["user_not_found", "refresh_token_not_found", "session_not_found"]);

export class GuestError extends Error {
  // limited: 가입 한도, lost: 서버에 없는 계정, banned: 정지된 계정, closed: 그 밖의 거절, network: 잠시 실패
  constructor(kind) { super(kind); this.kind = kind; }
}

export function createGuest({ url, key, env, storage = localStorage, locks = navigator.locks,
  fetch: send = (...a) => fetch(...a), now = () => Date.now() }) {
  const name = `honmadang.guest.${env}`;
  const exclusive = (work) => locks ? locks.request(name, work) : work();

  function read() {
    try {
      const s = JSON.parse(storage.getItem(name));
      return s && typeof s.access === "string" && typeof s.refresh === "string" ? s : null;
    } catch { return null; }
  }
  const write = (s) => storage.setItem(name, JSON.stringify(s));

  async function call(path, body) {
    let response, data;
    try {
      response = await send(url + path, { method: "POST", cache: "no-store", credentials: "omit",
        redirect: "error", signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: { apikey: key, "Content-Type": "application/json" }, body: JSON.stringify(body) });
      data = await response.json().catch(() => ({}));
    } catch { throw new GuestError("network"); }
    if (response.status === 429) throw new GuestError("limited");
    if (response.status >= 500) throw new GuestError("network");
    if (!response.ok) {
      const code = data.error_code ?? data.error;
      if (code === "user_banned") throw new GuestError("banned");
      throw new GuestError(LOST.has(code) && path.includes("refresh_token") ? "lost" : "closed");
    }
    if (!data.access_token || !data.refresh_token || !(data.expires_in > 0)) throw new GuestError("network");
    return { access: data.access_token, refresh: data.refresh_token, issued: now(),
      expires: Math.floor(now() + data.expires_in * 1000), user: data.user?.id ?? null };
  }

  async function refresh(old) {
    try {
      const next = await call("/auth/v1/token?grant_type=refresh_token", { refresh_token: old.refresh });
      const session = { ...old, ...next, user: next.user ?? old.user };
      write(session);
      return session;
    } catch (error) {
      if (error.kind === "lost") storage.removeItem(name);
      throw error;
    }
  }

  return {
    current: read,
    /** 저장된 게스트를 쓰고, 없을 때만 새로 만든다. 갱신에 실패해도 새 계정을 만들지 않는다. */
    start: (consent) => exclusive(async () => {
      const saved = read();
      const session = !saved ? { ...await call("/auth/v1/signup", {}), consent }
        : saved.expires - now() > EARLY_MS ? { ...saved, consent } : { ...await refresh(saved), consent };
      write(session);
      return session;
    }),
    /** force: 게임이 토큰을 다시 달라고 한 때. 방금 받은 토큰이면 그대로 준다. */
    token: (force = false) => exclusive(async () => {
      const saved = read();
      if (!saved) throw new GuestError("lost");
      const left = saved.expires - now(), age = now() - saved.issued;
      if (left > 0 && age >= 0 && age < FRESH_MS || !force && left > EARLY_MS) return saved;
      return refresh(saved);
    }),
    clear: () => storage.removeItem(name),
    earlyMs: EARLY_MS
  };
}
