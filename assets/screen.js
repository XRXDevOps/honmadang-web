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
  const lock = async () => { try { await view.screen.orientation.lock("landscape"); return true; } catch { return false; } };
  const portrait = () => view.innerWidth / view.innerHeight < 0.75;
  /** 고정된 뒤 화면이 실제로 돌아갈 때까지 잠깐 기다린다. 그사이 전체 화면이 풀리면 그만둔다. */
  const turned = async () => {
    for (let i = 0; i < 24 && portrait() && doc.fullscreenElement; i++) await new Promise((done) => setTimeout(done, 50));
    if (doc.fullscreenElement) await new Promise((done) => setTimeout(done, 150));
  };
  const windowed = () => usable && !entering && !doc.fullscreenElement;

  if (usable) doc.addEventListener("fullscreenchange", onChange);
  if (android) doc.addEventListener("visibilitychange", () => {
    if (doc.hidden) return;
    entering = false;   // 바뀌는 도중에 잠기면 답이 오지 않는 브라우저가 있다
    if (doc.fullscreenElement) lock();
    onChange();
  });
  return {
    /** 안드로이드: 다시 누를 때까지 덮어야 하는가. 가로 고정에 실패한 기기도 전체 화면이 풀리면 덮는다. */
    lost: () => android && !denied && windowed(),
    /** 안드로이드: 전체 화면과 가로로 바뀌는 중인가. 그사이 게임의 가로 안내가 비치지 않게 덮는다. */
    turning: () => android && entering && portrait(),
    /** 작은 전체 화면 버튼을 보일 것인가. 안드로이드에서는 전체 화면이 거절된 뒤에만 덮개 대신 보인다. */
    offered: () => windowed() && android === denied,
    /** 누른 직후에 불러야 브라우저가 허락한다. 거절되면 덮개 없이 게임을 그대로 둔다. */
    async enter() {
      if (!usable) return;
      entering = true;
      onChange();
      try {
        if (!doc.fullscreenElement) await doc.documentElement.requestFullscreen({ navigationUI: "hide" });
        denied = false;
        if (android) {
          if (await lock() && portrait()) await turned();
        }
      } catch { denied = true; }
      entering = false;
      onChange();
    },
    exit() { if (usable && doc.fullscreenElement) doc.exitFullscreen().catch(() => {}); }
  };
}
