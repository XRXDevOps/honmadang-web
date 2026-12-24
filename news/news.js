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
};

let requested = "";
try { requested = localStorage.getItem("honmadang.lang"); } catch { /* storage blocked: use the browser language */ }
const language = Object.hasOwn(TEXT, requested ?? "") ? requested
  : Object.keys(TEXT).find((code) => navigator.language.toLowerCase().split("-")[0] === code) ?? "ko";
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
  link.append(meta, element("strong", "", translated(post.title)), element("span", "excerpt", summary?.textContent));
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
