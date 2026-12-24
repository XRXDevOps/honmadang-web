// 전체 화면. PC는 풀려도 게임을 그대로 두고 작은 버튼만 보인다.
// 안드로이드는 가로로 고정하고, 풀리면 다시 누를 때까지 게임을 덮는다. 아이폰과 아이패드는 그대로 둔다.
export function detectScreen(nav) {
  if (/Android/i.test(nav.userAgent)) return "android";
  const touch = nav.maxTouchPoints > 0;
  // 펼친 폴드의 삼성 인터넷은 자신을 X11; Linux로 알린다.
  if (touch && /Linux/.test(nav.userAgent)) return "android";
  if (/iPhone|iPad|iPod/.test(nav.userAgent) || touch && /Macintosh/.test(nav.userAgent)) return "none";
  return "pc";
}

const LIMIT_MS = 1500;
const pause = (ms) => new Promise((done) => setTimeout(done, ms));

export function createScreen({ onChange, doc = document, nav = navigator, view = window }) {
  const kind = doc.fullscreenEnabled ? detectScreen(nav) : "none";
  const usable = kind !== "none", android = kind === "android";
  let denied = false, entering = 0, turn = 0;   // entering: 지금 바꾸는 중인 차례, 없으면 0
  const lock = async () => { try { await view.screen.orientation.lock("landscape"); return true; } catch { return false; } };
  const portrait = () => view.innerWidth / view.innerHeight < 0.75;
  const windowed = () => usable && !entering && !doc.fullscreenElement;
  /**
   * 전체 화면과 가로로 바꾼다. 브라우저의 답만 믿고 기다리지 않는다.
   * 크롬은 화면이 정말 가로가 됐을 때만 lock에 답하므로, 기기가 고정을 무시하면 답이 영영 오지 않는다.
   */
  async function change(live, reached) {
    if (!doc.fullscreenElement) await doc.documentElement.requestFullscreen({ navigationUI: "hide" });
    reached();
    if (!android || !live()) return;
    let refused = false;
    lock().then((done) => { refused = !done; });
    if (!portrait()) return;
    while (live() && !refused && portrait() && doc.fullscreenElement) await pause(50);
    if (!refused && doc.fullscreenElement) await pause(150);
  }

  if (usable) doc.addEventListener("fullscreenchange", () => {
    if (doc.fullscreenElement) denied = false;   // 제한 시간이 지난 뒤 늦게 바뀐 경우도 받아들인다
    onChange();
  });
  if (android) doc.addEventListener("visibilitychange", () => {
    if (doc.hidden) return;
    entering = 0;   // 바뀌는 도중에 잠기면 답이 오지 않는 브라우저가 있다
    if (doc.fullscreenElement) lock();
    onChange();
  });
  return {
    android,
    /** 안드로이드: 다시 누를 때까지 덮어야 하는가. 가로 고정에 실패한 기기도 전체 화면이 풀리면 덮는다. */
    lost: () => android && !denied && windowed(),
    /** 안드로이드: 전체 화면과 가로로 바뀌는 중인가. 길어도 LIMIT_MS 동안만 참이다. */
    turning: () => android && !!entering && portrait(),
    /** 작은 전체 화면 버튼을 보일 것인가. 안드로이드에서는 전체 화면이 거절되거나 답이 없던 뒤에만 덮개 대신 보인다. */
    offered: () => windowed() && android === denied,
    /** 누른 직후에 불러야 브라우저가 허락한다. 거절되거나 답이 없으면 덮개 없이 게임을 그대로 둔다. */
    async enter() {
      if (!usable) return;
      const mine = entering = ++turn, live = () => entering === mine;
      onChange();
      let reached = false;
      await Promise.race([change(live, () => { reached = true; }).catch(() => {}), pause(LIMIT_MS)]);
      if (!live()) return;
      entering = 0;
      denied = !reached && !doc.fullscreenElement;
      onChange();
    },
    exit() { if (usable && doc.fullscreenElement) doc.exitFullscreen().catch(() => {}); }
  };
}
