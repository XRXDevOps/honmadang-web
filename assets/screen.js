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

export function createScreen({ onChange, doc = document, nav = navigator, view = window }) {
  const kind = doc.fullscreenEnabled ? detectScreen(nav) : "none";
  const usable = kind !== "none", android = kind === "android";
  let denied = false, entering = false;
  const lock = async () => { try { await view.screen.orientation.lock("landscape"); } catch { /* 고정을 못 해도 전체 화면은 쓴다 */ } };
  const windowed = () => usable && !denied && !entering && !doc.fullscreenElement;

  if (usable) doc.addEventListener("fullscreenchange", onChange);
  if (android) doc.addEventListener("visibilitychange", () => {
    if (doc.hidden) return;
    if (doc.fullscreenElement) lock();
    onChange();
  });
  return {
    /** 안드로이드: 다시 누를 때까지 덮어야 하는가 */
    lost: () => android && windowed(),
    /** PC: 전체 화면 버튼을 보일 것인가 */
    offered: () => !android && windowed(),
    /** 누른 직후에 불러야 브라우저가 허락한다. 거절되면 버튼도 덮개도 없이 게임을 그대로 둔다. */
    async enter() {
      if (!usable) return;
      entering = true;
      onChange();
      try {
        if (!doc.fullscreenElement) await doc.documentElement.requestFullscreen({ navigationUI: "hide" });
        denied = false;
        if (android) await lock();
      } catch { denied = true; }
      entering = false;
      onChange();
    },
    exit() { if (usable && doc.fullscreenElement) doc.exitFullscreen().catch(() => {}); }
  };
}
