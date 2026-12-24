// 화면 문구는 모두 여기에 둔다. 언어를 더할 때는 같은 키로 사전을 하나 더 넣는다.
const TEXT = {
  ko: {
    title: "혼마당 · 새 소식",
    heading: "새 소식",
    home: "첫 화면",
    back: "목록으로 돌아가기",
    tabs: "소식 종류",
    all: "전체",
    pinned: "중요",
    google: "12월 31일부터 구글 계정으로 로그인할 수 있습니다.",
    kinds: { notice: "공지", patch: "패치 노트", maintenance: "점검" },
    empty: {
      all: "아직 소식이 없어요",
      notice: "아직 공지가 없습니다. 새 공지가 나오면 여기에 올라옵니다.",
      patch: "아직 패치 노트가 없습니다. 업데이트가 나오면 여기에 올라옵니다.",
      maintenance: "아직 점검 안내가 없습니다. 점검이 잡히면 여기에 올라옵니다.",
    },
  },
  en: {
    title: "Honmadang · News",
    heading: "News",
    home: "Home",
    back: "Back to the list",
    tabs: "News type",
    all: "All",
    pinned: "Important",
    google: "Starting December 31, you can sign in with Google.",
    kinds: { notice: "Notice", patch: "Patch Notes", maintenance: "Maintenance" },
    empty: {
      all: "No news yet",
      notice: "No notices yet. New notices will appear here.",
      patch: "No patch notes yet. They will appear here when an update is released.",
      maintenance: "No maintenance notices yet. They will appear here when maintenance is scheduled.",
    },
  },
  ja: {
    title: "Honmadang · お知らせ",
    heading: "お知らせ",
    home: "ホーム",
    back: "一覧に戻る",
    tabs: "お知らせの種類",
    all: "すべて",
    pinned: "重要",
    google: "12月31日からGoogleアカウントでログインできます。",
    kinds: { notice: "お知らせ", patch: "パッチノート", maintenance: "メンテナンス" },
    empty: {
      all: "まだお知らせはありません",
      notice: "お知らせはまだありません。新しいお知らせはここに掲載します。",
      patch: "パッチノートはまだありません。アップデートがあるとここに掲載します。",
      maintenance: "メンテナンスのお知らせはまだありません。予定が決まるとここに掲載します。",
    },
  },
  "zh-Hans": {
    title: "Honmadang · 最新公告",
    heading: "最新公告",
    home: "首页",
    back: "返回列表",
    tabs: "公告类型",
    all: "全部",
    pinned: "重要",
    google: "12月31日起可以使用Google账号登录。",
    kinds: { notice: "公告", patch: "更新说明", maintenance: "维护" },
    empty: {
      all: "还没有公告",
      notice: "还没有公告。新公告会显示在这里。",
      patch: "还没有更新说明。有更新时会显示在这里。",
      maintenance: "还没有维护通知。安排维护时会显示在这里。",
    },
  },
  "zh-Hant": {
    title: "Honmadang · 最新公告",
    heading: "最新公告",
    home: "首頁",
    back: "返回列表",
    tabs: "公告類型",
    all: "全部",
    pinned: "重要",
    google: "12月31日起可以使用Google帳號登入。",
    kinds: { notice: "公告", patch: "更新說明", maintenance: "維護" },
    empty: {
      all: "還沒有公告",
      notice: "還沒有公告。新公告會顯示在這裡。",
      patch: "還沒有更新說明。有更新時會顯示在這裡。",
      maintenance: "還沒有維護通知。安排維護時會顯示在這裡。",
    },
  },
};

// 언어를 고르는 규칙은 assets/language.js와 같다. 캐시에 남은 예전 HTML에서도 돌게 모듈로 불러오지 않는다.
function normalizeLanguage(value) {
  const parts = String(value || "").trim().toLowerCase().replace(/_/g, "-").split("-");
  if (["ko", "en", "ja"].includes(parts[0])) return parts[0];
  if (parts[0] !== "zh") return null;
  if (parts.indexOf("hans") > 0) return "zh-Hans";
  return parts.some((part) => ["hant", "tw", "hk", "mo"].includes(part)) ? "zh-Hant" : "zh-Hans";
}
let requested = null;
try { requested = localStorage.getItem("honmadang.lang"); } catch { /* storage blocked: use the browser language */ }
const language = normalizeLanguage(requested) ?? normalizeLanguage(navigator.language) ?? "en";
const text = TEXT[language];
document.documentElement.lang = language;
document.documentElement.classList.add("js");
document.title = text.title;

let posts = [], kind = "all", listTop = 0, opened = null;
const byId = (id) => document.getElementById(id);
const translated = (values) => values[language] ?? values.en ?? values.ko;

function element(tag, className, content) {
  const node = document.createElement(tag);
  node.className = className;
  if (content) node.textContent = content;
  return node;
}

// 이 언어의 본문만 남긴다. 아직 번역이 없는 글은 영어, 한국어 순으로 보여 준다.
function chooseBody(article) {
  const find = (code) => article.querySelector(`:scope > [lang="${code}"]`);
  const body = find(language) ?? find("en") ?? find("ko");
  for (const other of article.querySelectorAll(":scope > [lang]")) other.hidden = other !== body;
  return body;
}

// 제목이 영어로 대신 나오면 글꼴과 읽는 소리도 영어로 고른다.
function title(post) {
  const node = element("strong", "", translated(post.title));
  if (!post.title[language]) node.lang = post.title.en ? "en" : "ko";
  return node;
}

function card(post) {
  const link = element("a", "post");
  link.href = "#" + post.anchor;
  const meta = element("span", "meta");
  if (post.pinned) meta.append(element("span", "important", text.pinned));
  const chip = element("span", "chip", text.kinds[post.kind] ?? post.kind);
  chip.dataset.kind = post.kind;
  const date = element("time", "", post.date);
  date.dateTime = post.date;
  meta.append(chip, date);
  const summary = post.body.querySelector(".summary") ?? post.body.querySelector("p");
  link.append(meta, title(post), element("span", "excerpt", summary?.textContent));
  return link;
}

function showList() {
  const shown = posts.filter((post) => kind === "all" || post.kind === kind);
  for (const tab of byId("tabs").children) tab.setAttribute("aria-pressed", String(tab.dataset.kind === kind));
  byId("pinned").replaceChildren(...shown.filter((post) => post.pinned).map(card));
  byId("posts").replaceChildren(...shown.filter((post) => !post.pinned).map((post) => {
    const row = document.createElement("li");
    row.append(card(post));
    return row;
  }));
  byId("empty").textContent = shown.length ? "" : text.empty[kind];
  byId("empty").hidden = shown.length > 0;
}

function route() {
  const article = [...document.querySelectorAll("article")].find((item) => "#" + item.id === location.hash) ?? null;
  const previous = opened;
  opened = article;
  byId("list").hidden = Boolean(article);
  for (const item of document.querySelectorAll("article")) item.hidden = item !== article;
  for (const back of document.querySelectorAll(".back")) back.hidden = !article;
  const heading = article?.querySelector(":scope > :not([hidden]) h2");
  document.title = heading ? `${heading.textContent} · ${text.title}` : text.title;
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    scrollTo(0, 0);
  } else if (previous) {
    document.querySelector(`#list a[href="#${previous.id}"]`)?.focus({ preventScroll: true });
    scrollTo(0, listTop);
  }
}

function goBack(event) {
  if (event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  if (history.state?.fromList) {
    history.back();
  } else {
    // 게임이나 다른 곳에서 글 주소로 바로 들어온 경우에는 이 자리를 목록으로 바꾼다.
    history.replaceState(null, "", location.pathname + location.search);
    route();
  }
}

addEventListener("DOMContentLoaded", () => {
  history.scrollRestoration = "manual";
  for (const node of document.querySelectorAll("[data-text]")) node.textContent = text[node.dataset.text];
  const bodies = new Map([...document.querySelectorAll("article")].map((article) => [article.id, chooseBody(article)]));
  posts = JSON.parse(document.querySelector("main").dataset.list)
    .filter((post) => bodies.get(post.anchor))
    .map((post) => ({ ...post, body: bodies.get(post.anchor) }));

  const tabs = byId("tabs");
  tabs.setAttribute("aria-label", text.tabs);
  for (const [value, label] of [["all", text.all], ...Object.entries(text.kinds)]) {
    const tab = element("button", "", label);
    tab.type = "button";
    tab.dataset.kind = value;
    tab.onclick = () => { kind = value; showList(); };
    tabs.append(tab);
  }
  byId("list").addEventListener("click", (event) => { if (event.target.closest(".post")) listTop = scrollY; });
  for (const back of document.querySelectorAll(".back")) back.onclick = goBack;
  showList();
  route();
});
addEventListener("hashchange", () => {
  if (!opened && location.hash) history.replaceState({ fromList: true }, "");
  route();
});
