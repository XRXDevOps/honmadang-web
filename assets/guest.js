// 계정 세션 하나(게스트 또는 구글): 가입, 구글 다녀오기, 갱신, 저장. Supabase Auth 요청 몇 개만 쓰므로 라이브러리 없이 fetch로 부른다.
const FRESH_MS = 60_000;   // 게임이 다시 물어도 이 시간 안에는 같은 토큰으로 답한다
const EARLY_MS = 90_000;   // 만료 전에 미리 바꾼다
const TIMEOUT_MS = 15_000;
const TRIP_MS = 600_000;   // 구글 화면에 다녀올 수 있는 시간
// 이 답일 때만 저장한 게스트를 지운다. 통신 오류나 다른 거절로는 지우지 않는다.
const LOST = new Set(["user_not_found", "refresh_token_not_found", "session_not_found"]);

export class GuestError extends Error {
  // limited: 가입 한도, lost: 서버에 없는 게스트, expired: 끝난 구글 로그인, banned: 정지된 계정, closed: 그 밖의 거절, network: 잠시 실패
  // changed: 다른 탭에서 계정이 바뀜, cancelled: 구글 화면에서 취소, taken: 다른 계정에 이어진 구글, again: 시작한 기록이 없음, google: 그 밖의 구글 실패
  constructor(kind) { super(kind); this.kind = kind; }
}

/** 구글에서 돌아온 주소의 값을 읽고, 주소와 방문 기록에서 바로 지운다. 돌아온 것이 아니면 null. */
export function takeReturn(place = location, past = history) {
  const query = new URLSearchParams(place.search), hash = new URLSearchParams(place.hash.slice(1));
  const get = (name) => query.get(name) ?? hash.get(name);
  const back = { code: query.get("code"), error: get("error"), reason: get("error_code") };
  const secret = ["access_token", "refresh_token", "provider_token"].some((name) => get(name));
  if (!back.code && !back.error && !back.reason && !secret) return null;
  past.replaceState(null, "", place.pathname);
  return back;
}

/** 구글은 앱 안 브라우저의 로그인을 막는다. */
export const isInApp = (agent) => /KAKAOTALK|NAVER\(|DaumApps|FBAN|FBAV|Instagram|\bLine\/|TikTok|musical_ly|Snapchat|Barcelona|; wv\)/.test(agent)
  || /iPhone|iPad|iPod/.test(agent) && !/Safari\//.test(agent);

const base64url = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

export function createGuest({ url, key, env, storage = localStorage, trip = globalThis.sessionStorage, locks = navigator.locks,
  fetch: send = (...a) => fetch(...a), now = () => Date.now() }) {
  const name = `honmadang.guest.${env}`, tripName = `honmadang.google.${env}`;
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
      expires: Math.floor(now() + data.expires_in * 1000), user: data.user?.id ?? null,
      ...(typeof data.user?.is_anonymous === "boolean" && { google: !data.user.is_anonymous }) };
  }

  async function refresh(old) {
    try {
      const next = await call("/auth/v1/token?grant_type=refresh_token", { refresh_token: old.refresh });
      const session = { ...old, ...next, user: next.user ?? old.user };
      write(session);
      return session;
    } catch (error) {
      if (error.kind !== "lost") throw error;
      storage.removeItem(name);
      throw new GuestError(old.google ? "expired" : "lost");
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
    /** force: 게임이 토큰을 다시 달라고 한 때. 방금 받은 토큰이면 그대로 준다. owner: 이 계정의 토큰만 준다. */
    token: (force = false, owner = null) => exclusive(async () => {
      const saved = read();
      if (owner && saved?.user !== owner) throw new GuestError("changed");
      if (!saved) throw new GuestError("lost");
      const left = saved.expires - now(), age = now() - saved.issued;
      if (left > 0 && age >= 0 && age < FRESH_MS || !force && left > EARLY_MS) return saved;
      return refresh(saved);
    }),
    clear: () => storage.removeItem(name),
    /**
     * 구글 화면 주소를 만든다. 저장한 계정은 건드리지 않는다.
     * mode: "link"는 지금 게스트에 잇기, "sign"은 그 구글 계정으로 들어가기.
     */
    googleUrl: (mode, { consent, play = false, back }) => exclusive(async () => {
      let saved = read();
      if (mode === "link" && !saved) throw new GuestError("lost");
      if (mode === "link" && saved.expires - now() <= EARLY_MS) saved = await refresh(saved);
      const verifier = base64url(crypto.getRandomValues(new Uint8Array(32)));
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
      const query = "?" + new URLSearchParams({ provider: "google", redirect_to: back, scopes: "openid",
        code_challenge: base64url(new Uint8Array(digest)), code_challenge_method: "s256", prompt: "select_account" });
      let target = url + "/auth/v1/authorize" + query;
      if (mode === "link") {
        let response, data;
        try {
          response = await send(url + "/auth/v1/user/identities/authorize" + query + "&skip_http_redirect=true", {
            cache: "no-store", credentials: "omit", redirect: "error", signal: AbortSignal.timeout(TIMEOUT_MS),
            headers: { apikey: key, Authorization: "Bearer " + saved.access } });
          data = await response.json();
        } catch { throw new GuestError("network"); }
        if (response.status === 429) throw new GuestError("limited");
        if (!response.ok || !String(data.url).startsWith("https://accounts.google.com/")) throw new GuestError("google");
        target = data.url;
      }
      trip.setItem(tripName, JSON.stringify({ mode, verifier, consent, play, owner: saved?.user ?? null, at: now() }));
      return target;
    }),
    /** 구글에서 돌아온 뒤. 새 세션을 받아 확인한 다음에만 저장한 계정을 바꾼다. 실패하면 있던 계정이 그대로 남는다. */
    finishGoogle: (back) => exclusive(async () => {
      let started = null;
      try { started = JSON.parse(trip.getItem(tripName)); } catch { /* 시작한 기록이 없는 것으로 다룬다 */ }
      trip.removeItem(tripName);
      if (!back) return null;
      const fail = (kind) => { throw Object.assign(new GuestError(kind), { play: !!started?.play, consent: started?.consent }); };
      const same = () => (read()?.user ?? null) === started.owner;
      if (!started?.verifier || !(now() - started.at < TRIP_MS)) fail("again");
      if (back.reason === "identity_already_exists") {
        if (!same()) fail("changed");
        // 지난번에 연결까지 되고 답만 끊겼을 수 있다. 새 토큰을 받아 지금 계정에 이어진 것인지 본다.
        try { if ((await refresh(read())).google) return started; }
        catch (error) { if (error.kind === "lost" || error.kind === "banned") fail(error.kind); }
        fail("taken");
      }
      if (back.reason === "user_banned") fail("banned");
      if (back.error === "access_denied") fail("cancelled");
      if (!back.code) fail("google");
      if (!same()) fail("changed");
      let next;
      try { next = await call("/auth/v1/token?grant_type=pkce", { auth_code: back.code, code_verifier: started.verifier }); }
      catch (error) { fail(error.kind === "closed" ? "google" : error.kind); }
      if (!next.google || !next.user || started.mode === "link" && next.user !== started.owner) fail("google");
      if (!same()) fail("changed");
      write({ ...next, consent: started.consent });
      return started;
    }),
    /** 이 브라우저에서만 로그아웃한다. 서버의 세션 끝내기는 실패해도 된다. */
    logout: () => exclusive(async () => {
      const saved = read();
      storage.removeItem(name);
      if (saved) await send(url + "/auth/v1/logout?scope=local", { method: "POST", cache: "no-store", credentials: "omit",
        signal: AbortSignal.timeout(5000), headers: { apikey: key, Authorization: "Bearer " + saved.access } }).catch(() => {});
    }),
    earlyMs: EARLY_MS
  };
}
