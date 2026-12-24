// 게임 주소와 게임 서버(동의 기록, 계정 삭제)
const TUNNEL = /^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/;
const LOCAL = /^http:\/\/127\.0\.0\.1:\d{2,5}$/;
const GAME = "https://play.honmadang.com", API = "https://api.honmadang.com";

const allowed = (value, env, own) =>
  typeof value === "string" && (value === own || TUNNEL.test(value) || env === "dev" && LOCAL.test(value));
export const isGameAddress = (value, env) => allowed(value, env, GAME);
export const isApiAddress = (value, env) => allowed(value, env, API);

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
     * 서버의 약관 버전이 이 화면에서 동의한 버전과 다르면 보내지 않는다. 그때는 게임이 새 약관을 직접 묻는다.
     */
    async recordConsent(api, token, version) {
      try {
        const state = await call(api, "/api/consent", token);
        if (!state.ok) return false;
        const { required, accepted } = await state.json();
        if (accepted || required !== version) return true;
        return (await call(api, "/api/consent", token,
          { method: "PUT", body: JSON.stringify({ version, age14: true }) })).ok;
      } catch { return false; }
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
