// 안드로이드의 전체 화면과 가로 고정. 아이폰과 PC에서는 아무것도 하지 않는다.
export function createScreen({ onChange, doc = document, nav = navigator, view = window }) {
  const usable = /Android/i.test(nav.userAgent) && doc.fullscreenEnabled;
  let denied = false;
  const lock = async () => { try { await view.screen.orientation.lock("landscape"); } catch { /* 고정을 못 해도 전체 화면은 쓴다 */ } };

  if (usable) {
    doc.addEventListener("fullscreenchange", onChange);
    doc.addEventListener("visibilitychange", () => {
      if (doc.hidden) return;
      if (doc.fullscreenElement) lock();
      onChange();
    });
  }
  return {
    /** 전체 화면이 풀려 다시 눌러야 하는가 */
    lost: () => usable && !denied && !doc.fullscreenElement,
    /** 누른 직후에 불러야 브라우저가 허락한다. 거절되면 덮개로 게임을 막지 않는다. */
    async enter() {
      if (!usable) return;
      try {
        if (!doc.fullscreenElement) await doc.documentElement.requestFullscreen({ navigationUI: "hide" });
        denied = false;
        await lock();
      } catch { denied = true; }
      onChange();
    },
    exit() { if (usable && doc.fullscreenElement) doc.exitFullscreen().catch(() => {}); }
  };
}
