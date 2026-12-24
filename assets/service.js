// 게임 주소와 게임 서버(동의 기록, 계정 삭제)
const TUNNEL = /^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/;
const LOCAL = /^http:\/\/127\.0\.0\.1:\d{2,5}$/;
const GAME = "https://play.honmadang.com", API = "https://api.honmadang.com";

const allowed = (value, env, own) =>
  typeof value === "string" && (value === own || TUNNEL.test(value) || env === "dev" && LOCAL.test(value));
export const isGameAddress = (value, env) => allowed(value, env, GAME);
export const isApiAddress = (value, env) => allowed(value, env, API);

const day = (version) => /^\d{4}-\d{2}-\d{2}$/.test(version) ? Date.parse(version + "T00:00:00Z") : NaN;
/** 이 버전에 동의한 사람에게 다시 묻지 않아도 되는가. 지금 버전이거나, 날짜가 최소 버전 이후여야 한다. */
export const coversConsent = (version, { terms_version: current, terms_minimum: minimum }) =>
  !!version && (version === current || day(version) >= day(minimum));

export function createService(config, { fetch: send = (...a) => fetch(...a) } = {}) {
  const options = (extra) => ({ cache: "no-store", credentials: "omit", redirect: "error",
    signal: AbortSignal.timeout(15_000), ...extra });
  const acceptGame = (value) => isGameAddress(value, config.env) ? value : null;
  const acceptApi = (value) => isApiAddress(value, config.env) ? value : null;

  /** 게임 서버 API 주소. 정하는 곳은 여기뿐이다. */
  const apiAddress = (live) => config.env === "dev" && acceptApi(config.api)
    || (live.status === "online" ? acceptApi(live.api_url) : null);

  /** 두 주소를 읽는다. 쓸 수 없으면 wait에 이유가 온다: maintenance(점검·꺼짐), moving(그 밖). */
  async function addresses() {
    let live = {}, answered = false;
    try {
      const response = await send(config.supabase_url + "/rest/v1/rpc/pvp_client_config", options({
        method: "POST", body: "{}",
        headers: { apikey: config.supabase_publishable_key, "Content-Type": "application/json" } }));
      if (response.ok) { live = await response.json() ?? {}; answered = true; }
    } catch { /* 아래에서 주소 없음으로 다룬다 */ }
    const game = acceptGame(live.news_url) ?? (config.env === "dev" ? acceptGame(config.game) : null), api = apiAddress(live);
    const closed = answered && (live.status !== "online" || !live.api_url);
    return { game, api, wait: !api && closed ? "maintenance" : !game || !api ? "moving" : null };
  }

  const call = (api, path, token, extra = {}) => send(api + path, options({ ...extra,
    headers: { Authorization: "Bearer " + token, ...(extra.body && { "Content-Type": "application/json" }) } }));

  return {
    addresses,
    /**
     * 동의를 서버에 남긴다. false면 다시 시도한다.
     * version은 그 사람이 실제로 동의한 버전이다. 옛 버전에 동의한 사람을 새 버전으로 바꿔 보내지 않는다.
     * minimum을 모르는 옛 서버에서 버전이 다르거나 서버가 이 버전을 받지 않으면, 게임이 약관을 직접 묻는다.
     */
    async recordConsent(api, token, version) {
      try {
        const state = await call(api, "/api/consent", token);
        if (!state.ok) return false;
        const { required, accepted, minimum } = await state.json();
        if (accepted || !minimum && required !== version) return true;
        const saved = await call(api, "/api/consent", token,
          { method: "PUT", body: JSON.stringify({ version, age14: true }) });
        return saved.ok || saved.status === 400 && (await saved.json()).error?.code === "bad_version";
      } catch { return false; }
    },
    /**
     * 첫 화면의 「내 계정」에 보일 값. 닉네임을 못 받으면 null이고, 나머지는 받지 못한 값만 빠진다.
     * 이 요청들은 서버가 그날의 첫 접속으로 센다(하루 첫 접속 엽전, 접속 선물).
     */
    async account(api, token) {
      const read = async (path) => {
        try {
          const response = await call(api, path, token);
          return response.ok ? await response.json() : null;
        } catch { return null; }
      };
      const me = await read("/api/me");
      if (!me?.nickname) return null;
      const [wallet, cards, history] = await Promise.all(["/api/wallet", "/api/cards", "/api/history"].map(read));
      const count = (value) => Number.isSafeInteger(value) ? value : null;
      return {
        nickname: String(me.nickname), number: me.number > 0 ? String(me.number).padStart(4, "0") : null, portrait: me.profileKey,
        rank: me.ranked?.record ? { tier: me.ranked.record.tierKey, step: me.ranked.record.stepKey } : null,
        matchesLeft: count(me.rank?.remainingQuickMatches) ?? 0,
        coins: count(wallet?.balance),
        cards: cards && count(Object.values(cards).reduce((sum, copies) => sum + copies, 0)),
        wins: count(history?.wins), losses: count(history?.losses)
      };
    },
    /** true: 지워짐, "busy": 대전 중, false: 실패 */
    async deleteAccount(api, token) {
      try {
        const response = await call(api, "/api/me", token, { method: "DELETE" });
        return response.ok ? true : response.status === 409 ? "busy" : false;
      } catch { return false; }
    }
  };
}
