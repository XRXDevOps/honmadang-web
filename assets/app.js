import { createGuest, isInApp, takeReturn } from "./guest.js?v=20261231k";
import { coversConsent, createService } from "./service.js?v=20261231k";
import { connectGame } from "./bridge.js?v=20261231k";
import { createScreen } from "./screen.js?v=20261231k";
import { acceptLanguage, applyText, chosenLanguage, documentAddress, loadText, root, saveLanguage, showPage, text } from "./language.js?v=20261231k";

const returned = takeReturn();   // 다른 일을 하기 전에 주소부터 지운다
const RETRY_MS = 30_000;
const WAITING = new Set(["moving", "maintenance"]);
// 캐시에 남은 예전 HTML에는 새 칸이 없을 수 있다. 그때는 보이지 않는 빈 칸으로 대신해 게스트 시작은 되게 한다.
const $ = (id) => document.getElementById(id) ?? spare();
const spare = () => { const part = document.createElement("dialog"); part.append(document.createElement("span")); return part; };
const home = $("home"), play = $("play"), notice = $("notice"), agree = $("agree"), age = $("age");
let language = chosenLanguage(), config, guest, service, consent = null;
let messageKey = null, noticeKey = null;
const screenMode = createScreen({ onChange: render });
// 휴대폰을 잠갔다 풀면 게임이 빈 화면으로 죽어 있을 수 있는데 여기서는 알 길이 없다. 그래서 돌아온 뒤에는
// 구석에 다시 연결 버튼을 두고, 게임이 비었을 때만 비쳐 보이는 안내를 게임 뒤에 둔다. 캐시에 남은 예전 HTML에는 둘 다 없다.
const again = $("again") ?? document.createElement("button"), blank = $("blank") ?? document.createElement("p");
let back = false;
let run = 0, timer = 0, disconnect = null, frame = null, deleting = false, leaving = 0;
// 첫 화면이 열릴 때 한 번 읽은 서버 상태와 내 계정. account: { user, status: "loading" | "ready" | "unknown" | "error", info }
let api = null, closed = false, account = null, accountRun = 0;

// 문구 파일을 하나도 받지 못했을 때만 보인다.
const RELOAD = "페이지를 새로 고쳐 주세요. / Please reload this page.";
const known = (key) => text(language, "status." + key) ?? text(language, "google." + key);
const phrase = (key, fallback = RELOAD) => known(key) ?? fallback;
function render() {
  const saved = guest?.current(), agreed = hasConsent(saved);
  $("language").value = language;
  $("consent").hidden = agreed || closed;
  $("closed").hidden = !closed;
  $("delete").disabled = $("logout").disabled = deleting || !!leaving;
  const kind = !saved ? "none" : saved.google ? "google" : "guest", ready = agreed || agree.checked && age.checked;
  for (const part of document.querySelectorAll("[data-account]")) part.hidden = !part.dataset.account.split(" ").includes(kind);
  showAccount(kind, closed ? "closed" : "open");
  $("google").hidden = !googleOn() || kind !== "none" || closed;
  $("link").hidden = $("other").hidden = !googleOn() || kind !== "guest";
  $("google").disabled = $("link").disabled = $("other").disabled = deleting || !!leaving || !ready;
  $("start").lastElementChild.textContent = closed ? text(language, "home.start.maint") ?? phrase("maintenance")
    : messageKey === "unrecorded" ? phrase("retry") : saved ? phrase("resume", "시작 / Start") : text(language, "home.start.guest") ?? "시작 / Start";
  $("start").disabled = !config || closed || deleting || !!leaving || !ready;
  $("message").hidden = !messageKey;
  $("message").textContent = messageKey ? phrase(messageKey).replace("{email}", config?.support_email ?? "") : "";
  notice.hidden = !noticeKey;
  notice.firstElementChild.textContent = noticeKey ? phrase(noticeKey) : "";
  $("retry").hidden = noticeKey !== "dropped" && noticeKey !== "silent";
  $("retry").textContent = text(language, noticeKey === "silent" ? "status.retry" : "page.reconnect") ?? $("retry").textContent;
  const turning = screenMode.turning();
  $("cover").hidden = play.hidden || !(turning || screenMode.lost());
  $("continue").hidden = turning;
  $("full").hidden = play.hidden || !screenMode.offered();
  again.hidden = blank.hidden = !back || !$("cover").hidden || !!noticeKey;
}
/**
 * 「내 계정」. data-when의 낱말이 모두 맞는 칸만 보인다.
 * loading, ready, error는 계정 값을 받은 정도, settled는 다 받았거나 받을 수 없는 때, unknown은 값 없이 종류만 아는 때이다.
 */
function showAccount(kind, server) {
  const status = kind === "none" ? null : account?.status ?? "unknown", info = account?.info;
  const now = new Set([kind, server, status, kind !== "none" && "saved", (status === "ready" || status === "unknown") && "settled"]);
  for (const part of document.querySelectorAll("[data-when]")) part.hidden = !part.dataset.when.split(" ").every((word) => now.has(word));
  if (status !== "ready") return;
  const say = (key, values) => Object.entries(values).reduce((line, [name, value]) => line.replace(`{${name}}`, value), text(language, "home.account." + key) ?? "").trim();
  const number = (value) => value.toLocaleString(language);
  const cell = (id, shown) => { $(id).textContent = shown ?? ""; $(id).parentElement.hidden = shown === null; return shown !== null; };
  $("nickname").textContent = info.nickname ?? "";
  $("number").textContent = info.number ? "#" + info.number : "";
  const portrait = PORTRAITS + (/^[a-z]+_[a-z0-9]+$/.test(info.portrait) ? info.portrait : DEFAULT_PORTRAIT) + ".webp";
  if (info.portrait && $("portrait").getAttribute("src") !== portrait) $("portrait").src = portrait;
  $("portrait").hidden = !info.portrait;
  const named = (key) => key ? text(language, "home." + key) ?? "" : "";
  // 구글 로그인이 열리기 전에는 랭크도 닫혀 있어 게스트에게 알릴 것이 없다.
  const rank = config.ranked !== "on" ? "" : kind === "guest" ? googleOn() && say("rankLocked", {}) : info.matchesLeft ? say("rankLeft", { n: number(info.matchesLeft) })
    : named(info.tier) && say("rank", { tier: named(info.tier), step: named(info.step) });   // 가장 높은 등급에는 단계가 없다
  $("rank").textContent = rank || "";
  $("rank").hidden = !rank;
  const cells = [cell("coins", info.coins === null ? null : number(info.coins)),
    cell("cards-owned", info.cards === null ? null : say("cardsValue", { n: number(info.cards) })),
    cell("record", info.wins === null || info.losses === null ? null : say("recordValue", { w: number(info.wins), l: number(info.losses) }))];
  $("stats").hidden = !cells.some(Boolean);
}
const PORTRAITS = new URL("profile/", import.meta.url).href, DEFAULT_PORTRAIT = "hearth_octa";

const note = (found) => { api = found.api; closed = found.wait === "maintenance"; };
/** 저장된 계정이 있을 때만 서버에 묻는다. 시작 단추는 이 답을 기다리지 않는다. */
async function loadAccount(again = false) {
  const mine = ++accountRun, saved = guest?.current(), stale = () => mine !== accountRun;
  if (!saved || closed || config.account_info !== "on") { account = null; return render(); }
  if (account?.status !== "ready" || account.user !== saved.user) account = { user: saved.user, status: "loading" };
  render();
  let answer = null, lost = null;
  try {
    if (again) note(await service.addresses());
    if (stale()) return;
    if (closed) return loadAccount();
    const session = api && await guest.token(false, saved.user);
    if (stale()) return;
    answer = session && await service.account(api, session.access);
  } catch (error) { if (FINAL.has(error.kind)) lost = error.kind; }
  if (stale()) return;
  account = { user: saved.user, status: "error", ...answer };
  if (!lost) return render();
  if (!guest.current()) account = null;
  say(lost);
}

/** 고정 글 하나와 최근 글 셋. 제목이 없는 언어는 영어로 보인다. */
function showNews() {
  const box = $("news"), slot = box.querySelector(".pinned"), list = box.querySelector("ul");
  if (!slot) return;
  let posts = [];
  try { posts = JSON.parse(box.dataset.list); } catch { /* 아래에서 빈 목록으로 다룬다 */ }
  const pinned = posts.find((post) => post.pinned), recent = posts.filter((post) => post !== pinned).slice(0, 3);
  const part = (tag, name, words) => { const node = document.createElement(tag); node.className = name; node.textContent = words; return node; };
  const link = (post) => {
    const line = part("a", post === pinned ? "pin" : "", ""), kind = text(language, "home.news.kind." + post.kind) ?? "";
    line.href = root + "news/#" + post.anchor;
    const chip = part("span", "chip", post === pinned ? `${text(language, "home.news.pinned") ?? ""} ${kind}`.trim() : kind);
    chip.dataset.kind = post.kind;
    const title = part("span", "tt", post.title[language] ?? post.title.en ?? post.title.ko);
    if (!post.title[language]) title.lang = post.title.en ? "en" : "ko";
    const date = part("time", "", post.date.slice(5).replace("-", "."));
    date.dateTime = post.date;
    line.append(chip, title, date);
    return line;
  };
  slot.replaceChildren(...pinned ? [link(pinned)] : []);
  slot.hidden = !pinned;
  list.replaceChildren(...recent.map((post) => { const row = document.createElement("li"); row.append(link(post)); return row; }));
  list.hidden = !recent.length;
  box.classList.toggle("unpinned", !pinned);
  box.querySelector(".none").hidden = posts.length > 0;
}

const googleOn = () => config?.google_login === "on";
const hasConsent = (session) => !!session && coversConsent(session.consent?.version, config);
const say = (key) => { messageKey = key; render(); };
const tell = (key) => { noticeKey = key; render(); };

function closeGame() {
  run++;
  clearTimeout(timer);
  disconnect?.();
  frame?.remove();
  disconnect = frame = null;
  back = false;
}
function showHome(key = null) {
  closeGame();
  $("document").close();
  $("ask").close();
  play.hidden = true;
  home.hidden = false;
  document.body.classList.remove("playing");
  color("#101117");
  screenMode.exit();
  noticeKey = null;
  say(key);
  loadAccount();   // 게임에서 바뀐 엽전과 전적을 다시 읽는다
}
/** 휴대폰 브라우저의 위아래 띠 색 */
const color = (value) => { document.querySelector("meta[name=theme-color]").content = value; };
/** 게임 화면을 닫고 첫 화면으로. 뒤로 가기로 같은 게임 화면이 다시 열리지 않게 기록도 바꾼다. */
function leave(key) {
  history.replaceState(null, "");
  showHome(key);
}

async function enter() {
  closeGame();
  const mine = run, stale = () => mine !== run;
  home.hidden = true;
  play.hidden = false;
  document.body.classList.add("playing");
  color("#14151b");
  accountRun++;   // 첫 화면의 계정 읽기는 그만둔다
  messageKey = null;
  if (!WAITING.has(noticeKey)) tell("loading");
  const wait = (key) => { tell(key); timer = setTimeout(enter, RETRY_MS); };

  const found = await service.addresses(), { game } = found;
  if (stale()) return;
  note(found);
  if (found.wait) return wait(found.wait);
  let session;
  try { session = await guest.start(consent ?? guest.current()?.consent); }
  catch (error) { if (!stale()) leave(reason(error)); return; }
  if (stale()) return;
  const recorded = await service.recordConsent(api, session.access, session.consent.version);
  if (stale()) return;
  if (!recorded) return leave("unrecorded");

  frame = document.createElement("iframe");
  frame.title = "혼마당 Honmadang";
  frame.allow = "autoplay; fullscreen; gamepad";
  frame.referrerPolicy = "origin";
  frame.setAttribute("sandbox", "allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox");   // 게임 안에서 연 소식의 새 창 링크
  play.append(frame);
  disconnect = connectGame({
    frame, origin: game, language, earlyMs: guest.earlyMs,
    device: matchMedia("(pointer: coarse)").matches ? "mobile" : "desktop",
    getToken: (force) => guest.token(force, session.user),
    onReady() { clearTimeout(timer); tell(null); frame.focus(); },
    onSilent: () => wait("silent"),   // 늦게라도 ready가 오면 onReady가 안내를 지우고 이어 간다
    onLost: () => tell("dropped"),
    onDocument: openDocument,
    accountLink: googleOn() ? !session.google : undefined, onLink: linkFromGame,
    onLanguage: languageFromGame,
    onTokenError(error) { if (FINAL.has(error.kind)) leave(error.kind); }
  });
  frame.src = game + "/";
}
const FINAL = new Set(["lost", "expired", "changed", "banned", "closed"]);
const reason = (error) => FINAL.has(error.kind) ? error.kind : "limited";

function openDocument(name) {
  const link = $("document").querySelector("a");
  link.href = documentAddress(name, language);
  link.textContent = phrase(name === "terms" ? "documentTerms" : "documentPrivacy");
  if (!$("document").open) $("document").showModal();
}

/** 묻는 창. checks의 상자를 모두 체크해야 누를 수 있다. 확인을 누르면 true. */
function ask({ title, body, yes, no = "cancel", checks = [], danger = false }) {
  const dialog = $("ask");
  $("ask-title").textContent = phrase(title);
  $("ask-body").textContent = phrase(body).replace("{address}", pageAddress());
  $("ask-checks").replaceChildren(...checks);
  $("ask-yes").textContent = phrase(yes);
  $("ask-no").textContent = phrase(no);
  $("ask-yes").className = danger ? "btn n red" : "btn n";
  const boxes = [...$("ask-checks").querySelectorAll("input")];
  const update = () => { $("ask-yes").disabled = boxes.some((box) => !box.checked); };
  for (const box of boxes) box.onchange = update;
  update();
  dialog.returnValue = "";
  $("ask-yes").onclick = () => dialog.close("yes");
  $("ask-no").onclick = () => dialog.close();
  dialog.showModal();
  return new Promise((done) => { dialog.onclose = () => done(dialog.returnValue === "yes"); });
}
const pageAddress = () => new URL(".", location.href).href;

/** 게스트를 두고 구글 계정으로 들어가기 전에. 다른 사람일 수 있으므로 약관과 나이도 새로 받는다. */
function askLoss(taken) {
  const loss = document.createElement("label"), box = document.createElement("input"), words = document.createElement("span");
  box.type = "checkbox";
  words.textContent = phrase("lossCheck");
  loss.append(box, words);
  const terms = [...$("consent").querySelectorAll("label")].map((label) => {
    const copy = label.cloneNode(true), input = copy.querySelector("input");
    for (const part of copy.querySelectorAll("[id]")) part.removeAttribute("id");
    input.checked = false;
    return copy;
  });
  return ask({ checks: [loss, ...terms], danger: true, ...taken
    ? { title: "takenTitle", body: "takenBody", yes: "takenYes", no: "keep" }
    : { title: "replaceTitle", body: "replaceBody", yes: "replace" } });
}

async function askBrowser() {
  const android = /Android/i.test(navigator.userAgent), kakao = /KAKAOTALK/.test(navigator.userAgent);
  if (!await ask({ title: "inAppTitle", body: "inAppBody", yes: android || kakao ? "inAppOpen" : "inAppCopy", no: "close" })) return;
  const address = pageAddress();
  if (kakao) location.href = "kakaotalk://web/openExternal?url=" + encodeURIComponent(address);
  else if (android) location.href = address.replace(/^https?/, "intent") + "#Intent;scheme=" + location.protocol.slice(0, -1) + ";end";
  else try { await navigator.clipboard.writeText(address); if (play.hidden) say("copied"); } catch { /* 주소는 창에 보였다 */ }
}

const freshConsent = () => ({ version: config.terms_version, at: new Date().toISOString() });

/** 구글 화면으로 떠난다. 돌아와서 확인이 끝날 때까지 저장한 계정은 그대로 둔다. */
async function goGoogle(mode, agreed, inGame = false) {
  if (leaving) return;
  leaving = setTimeout(() => { leaving = 0; render(); }, 20_000);   // 이동이 취소되면 버튼을 다시 켠다
  if (!inGame) say("opening");
  try { location.assign(await guest.googleUrl(mode, { consent: agreed, play: inGame, back: pageAddress() })); }
  catch (error) {
    clearTimeout(leaving);
    leaving = 0;
    const key = googleReason(error);
    if (inGame) leave(key); else say(key);
  }
}
const googleReason = (error) => known(error.kind) ? error.kind : "limited";

async function pressGoogle(replacing) {
  if (isInApp(navigator.userAgent)) return askBrowser();
  const saved = guest.current();
  if (saved?.google) return render();
  if (!saved) return goGoogle("sign", freshConsent());
  if (!replacing) return goGoogle("link", hasConsent(saved) ? saved.consent : freshConsent());
  if (await askLoss(false)) goGoogle("sign", freshConsent());
}

/** 게임 설정의 「구글 연동」. 게임은 대전 중과 매칭 중에는 이 단추를 막는다. */
async function linkFromGame() {
  const saved = guest.current();
  if (!googleOn() || leaving || $("ask").open || !saved || saved.google) return;
  if (isInApp(navigator.userAgent)) return askBrowser();
  if (await ask({ title: "linkTitle", body: "linkBody", yes: "move" })) goGoogle("link", saved.consent, true);
  else frame?.focus();
}

/** 구글에서 돌아왔을 때 */
async function comeBack() {
  let done;
  try { done = await guest.finishGoogle(returned); }
  catch (error) {
    if (error.kind !== "taken") return say(googleReason(error));
    render();
    if (await askLoss(true)) return goGoogle("sign", freshConsent(), error.play);
    if (error.play) resumeGame();
    return;
  }
  if (!done) return;
  consent = null;
  if (done.play) resumeGame();
  else say(done.mode === "link" ? "linked" : "signedIn");
}
function resumeGame() {
  if (!hasConsent(guest.current())) return;
  history.replaceState({ play: true }, "");
  enter();
}

async function logout() {
  await guest.logout();
  forget();
  say("loggedOut");
}
function forget() {
  accountRun++;
  consent = account = null;
  agree.checked = age.checked = false;
}

async function deleteAccount(owner) {
  $("confirm").close();
  deleting = true;
  say(null);
  let result = "notDeleted";
  try {
    const { access } = await guest.token(false, owner);
    note(await service.addresses());
    const done = api && await service.deleteAccount(api, access);
    if (done === true) {
      guest.clear();
      forget();
      result = "deleted";
    } else if (done === "busy") result = "busy";
  } catch (error) { if (FINAL.has(error.kind)) result = error.kind; }
  deleting = false;
  say(result);
}

/** 키보드나 주소창이 화면을 줄여도 게임이 보이는 영역에 맞는다. 잠금 직후의 0 크기는 쓰지 않는다. */
function fit() {
  const v = window.visualViewport;
  if (v?.width > 0 && v.height > 0) Object.assign(play.style, { width: v.width + "px", height: v.height + "px",
    left: v.offsetLeft + "px", top: v.offsetTop + "px", right: "auto", bottom: "auto" });
}

/** 잠금 해제나 회전 뒤에는 새 크기가 늦게 정해지는 기기가 있어 몇 번 더 맞춘다. */
function refit() {
  fit();
  for (const ms of [100, 300, 800]) setTimeout(fit, ms);
}

/** 게임에서 바꾼 언어를 첫 화면도 쓴다. 게임은 다시 켜지 않는다. */
function languageFromGame(value) {
  const next = acceptLanguage?.(value) ?? null;   // 캐시에 남은 예전 pick.js에는 없다
  if (!next) return null;
  saveLanguage(next);
  if (next !== language) showLanguage(next);
  return next;
}
async function showLanguage(value) {
  language = value;
  await loadText(value);
  if (language !== value) return;
  applyText(value);
  arrangeConsent();
  showNews();
  render();
}
/** 동의 문장은 언어마다 어순이 달라서 약관과 방침 링크를 문장 속 {terms}, {privacy} 자리에 넣는다. */
function arrangeConsent() {
  const line = $("agree-text"), sentence = text(language, "page.agree");
  if (!sentence) return;
  const link = (name) => line.querySelector(`[data-document=${name}]`);
  const links = { "{terms}": link("terms"), "{privacy}": link("privacy") };
  line.replaceChildren(...sentence.split(/(\{terms\}|\{privacy\})/).map((part) => links[part] ?? part));
}

async function boot() {
  let blocked = false;
  try {
    localStorage.setItem("honmadang.check", "1");
    localStorage.removeItem("honmadang.check");
  } catch { blocked = true; }
  $("language").onchange = (event) => { saveLanguage(event.target.value); showLanguage(event.target.value); };
  const picks = document.querySelectorAll("[data-pick]");
  for (const pick of picks) pick.onclick = () => {
    for (const other of picks) other.setAttribute("aria-pressed", String(other === pick));
    for (const panel of document.querySelectorAll("[data-panel]")) panel.hidden = panel.dataset.panel !== pick.dataset.pick;
  };
  for (const button of document.querySelectorAll("[data-close]"))
    button.onclick = () => button.closest("dialog").close();
  agree.onchange = age.onchange = render;
  await showLanguage(language);
  showPage();
  if (blocked) return say("storage");
  try {
    const response = await fetch("wrap-config.json", { cache: "no-cache" });
    if (!response.ok) throw new Error();
    const loaded = await response.json();
    guest = createGuest({ url: loaded.supabase_url, key: loaded.supabase_publishable_key, env: loaded.env });
    service = createService(loaded);
    config = loaded;
  } catch { return say("limited"); }
  finally { document.documentElement.classList.remove("back"); }

  $("entry").onsubmit = (event) => {
    event.preventDefault();
    if ($("start").disabled) return;
    if (!hasConsent(guest.current())) consent = freshConsent();
    history.pushState({ play: true }, "");
    screenMode.enter();
    enter();
  };
  $("google").onclick = $("link").onclick = () => pressGoogle(false);
  $("other").onclick = () => pressGoogle(true);
  $("logout").onclick = logout;
  $("delete").onclick = () => {
    const owner = guest.current()?.user;
    $("erase").onclick = () => deleteAccount(owner);
    render();
    $("confirm").showModal();
  };
  $("reload").onclick = () => loadAccount(true);
  $("retry").onclick = enter;
  $("continue").onclick = $("full").onclick = async () => {
    await screenMode.enter();
    refit();
    frame?.focus();
  };
  again.onclick = enter;
  if (screenMode.android) document.addEventListener("visibilitychange", () => {
    if (document.hidden || play.hidden || !frame) return;
    back = true;
    render();
    refit();
  });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && closed && play.hidden) openHome(); });
  document.addEventListener("fullscreenchange", refit);
  window.addEventListener("resize", refit);
  $("leave").onclick = () => leave(null);
  window.addEventListener("popstate", () => {
    if (history.state?.play && hasConsent(guest.current())) enter();
    else if (!play.hidden) showHome();   // 첫 화면 안의 자리 이동(#cards)은 그대로 둔다
  });
  // 다른 탭에서 바뀐 계정을 보인다. 토큰만 새로 받은 것이면 서버에 다시 묻지 않는다.
  window.addEventListener("storage", () => (guest.current()?.user ?? null) === (account?.user ?? null) || !play.hidden ? render() : loadAccount());
  window.addEventListener("pageshow", (event) => { if (event.persisted && leaving) location.reload(); });
  window.visualViewport?.addEventListener("resize", fit);
  window.visualViewport?.addEventListener("scroll", fit);
  fit();
  render();
  if (googleOn() || returned) await comeBack();
  // 게임 중에 새로 고치면 바로 게임으로 돌아간다.
  if (history.state?.play && play.hidden && !leaving) hasConsent(guest.current()) ? enter() : leave(null);
  if (play.hidden && !leaving) openHome();
}
/** 점검이면 시작을 누르기 전에 알린다. 읽지 못하면 시작을 누른 뒤에 알린다. */
async function openHome() {
  const mine = run, saved = guest.current();
  if (saved && config.account_info === "on") account = { user: saved.user, status: "loading" };
  render();
  const found = await service.addresses();
  if (mine !== run) return;
  note(found);
  loadAccount();
}
boot();
