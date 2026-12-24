// 언어를 정하는 한 곳. 첫 화면과 소식이 화면을 그리기 전에 읽는다. 게임에도 이 언어를 넘긴다.
// 고를 수 있는 언어는 _config.yml의 languages가 정하고, html의 data-languages로 온다.
globalThis.honmadangLanguage ??= (() => {
  const SAVED = "honmadang.lang", page = document.documentElement;
  const offered = (page.dataset.languages || "ko en").split(" ");
  function normalize(value) {
    const parts = String(value || "").trim().toLowerCase().replace(/_/g, "-").split("-");
    if (["ko", "en", "ja"].includes(parts[0])) return parts[0];
    if (parts[0] !== "zh") return null;
    if (parts.indexOf("hans") > 0) return "zh-Hans";
    return parts.some((part) => ["hant", "tw", "hk", "mo"].includes(part)) ? "zh-Hant" : "zh-Hans";
  }
  /** 이 사이트에서 고를 수 있는 언어로 바꾼 값. 모르는 값이면 null. */
  function accept(value) {
    const language = normalize(value);
    return offered.includes(language) ? language : null;
  }
  /** 직접 고른 언어, 브라우저 언어 목록에서 처음 맞는 언어, 영어 순서. */
  function choose() {
    let saved = null;
    try { saved = localStorage.getItem(SAVED); } catch { /* 저장소가 막히면 브라우저 언어를 쓴다 */ }
    const wanted = [saved, ...(navigator.languages?.length ? navigator.languages : [navigator.language])];
    return wanted.map(accept).find(Boolean) ?? "en";
  }
  function save(language) {
    try { localStorage.setItem(SAVED, language); } catch { /* 이 화면에서만 유지한다 */ }
  }
  const language = choose();
  page.lang = language;
  // HTML에는 한국어가 들어 있다. 다른 언어는 문구를 받을 때까지 가려 한국어가 비치지 않게 한다.
  if (language !== "ko") page.classList.add("wait");
  // 계정이 있는 사람에게 처음 온 사람의 칸이 먼저 비치지 않게 한다. 첫 화면이 계정을 읽으면 뗀다.
  try { if (localStorage.getItem("honmadang.guest.prd")) page.classList.add("back"); } catch { /* 처음 온 사람으로 본다 */ }
  return { accept, choose, save };
})();
