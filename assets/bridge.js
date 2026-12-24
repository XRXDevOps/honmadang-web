// 게임 iframe과 주고받는 webgame-platform v1 메시지
const PROTOCOL = "webgame-platform", VERSION = 1, READY_MS = 20_000;

/**
 * 메시지는 이 iframe의 창과 게임 출처에서 온 것만 받고, 보낼 때도 게임 출처를 정확히 지정한다.
 * getToken(force)은 { access, expires }를 준다.
 * accountLink는 구글로 연동할 수 있으면 true, 이미 구글 계정이면 false, 구글 로그인이 꺼져 있으면 넘기지 않는다.
 * onLanguage(value)는 받아들인 언어를 돌려준다. 모르는 값이면 null.
 */
export function connectGame({ host = window, frame, origin, language, device, accountLink, getToken, earlyMs,
  onReady, onSilent, onLost, onDocument, onLink, onLanguage, onTokenError, now = () => Date.now() }) {
  // keepsLanguage: 게임에서 바꾼 언어를 이 화면이 받아 저장한다는 표시
  const about = () => ({ language, device, keepsLanguage: true, ...typeof accountLink === "boolean" && { accountLink } });
  let started = false, closed = false, renewal = 0, attempt = 0;
  const silent = host.setTimeout(() => onSilent?.(), READY_MS);
  const post = (type, body) => frame.contentWindow?.postMessage(
    { protocol: PROTOCOL, version: VERSION, type, ...body }, origin);
  const credentials = (s) => ({ accessToken: s.access, expiresAt: s.expires });

  function plan(session) {
    host.clearTimeout(renewal);
    renewal = host.setTimeout(() => push(null, false), Math.max(1000, session.expires - now() - earlyMs + 500));
  }
  async function push(requestId, force) {
    try {
      const session = await getToken(force);
      if (closed) return;
      attempt = 0;
      post("token", { requestId, credentials: credentials(session) });
      plan(session);
    } catch (error) {
      if (closed) return;
      onTokenError?.(error);
      // 게임이 물은 것은 게임이 다시 묻는다. 먼저 보내는 갱신만 여기서 다시 한다.
      if (requestId === null && !closed) renewal = host.setTimeout(() => push(null, false), Math.min(60_000, 5000 * 2 ** attempt++));
    }
  }
  async function init() {
    try {
      const session = await getToken(false);
      if (closed) return;
      post("init", { credentials: credentials(session), ...about() });
      plan(session);
    } catch (error) {
      if (closed) return;
      onTokenError?.(error);
      // 언어와 기기를 먼저 주면 게임이 token_request로 토큰을 다시 묻는다.
      if (!closed) post("init", about());
    }
  }
  function receive(event) {
    if (closed || event.source !== frame.contentWindow || event.origin !== origin) return;
    const m = event.data;
    if (m?.protocol !== PROTOCOL || m.version !== VERSION) return;
    if (m.type === "ready") {
      host.clearTimeout(silent);
      started = true;
      onReady?.();
      init();
    } else if (!started) return;
    else if (m.type === "token_request" && typeof m.requestId === "string" && m.requestId.length <= 64) push(m.requestId, true);
    else if (m.type === "error") onLost?.();
    else if (m.type === "open_account_link") onLink?.();
    // 게임이 스스로 다시 켜져 ready를 또 보내면 바뀐 언어로 답한다.
    else if (m.type === "language" && typeof m.language === "string") language = onLanguage?.(m.language) ?? language;
    else if (m.type === "open_document" && ["terms", "privacy"].includes(m.document)) onDocument?.(m.document);
  }
  host.addEventListener("message", receive);
  return () => {
    closed = true;
    host.clearTimeout(silent);
    host.clearTimeout(renewal);
    host.removeEventListener("message", receive);
  };
}
