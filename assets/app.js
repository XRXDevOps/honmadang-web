import { createGuest, isInApp, takeReturn } from "./guest.js?v=20261224e";
import { coversConsent, createService } from "./service.js?v=20261224e";
import { connectGame } from "./bridge.js?v=20261224e";
import { createScreen } from "./screen.js?v=20261224e";
import { applyText, chosenLanguage, documentAddress, loadText, saveLanguage, showPage, text } from "./language.js?v=20261224e";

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

// 문구 파일을 하나도 받지 못했을 때만 보인다.
const RELOAD = "페이지를 새로 고쳐 주세요. / Please reload this page.";
const known = (key) => text(language, "status." + key) ?? text(language, "google." + key);
const phrase = (key, fallback = RELOAD) => known(key) ?? fallback;
function render() {
  const saved = guest?.current(), agreed = hasConsent(saved);
  for (const button of document.querySelectorAll("[data-language]"))
    button.setAttribute("aria-pressed", String(button.dataset.language === language));
  $("consent").hidden = agreed;
  $("delete").hidden = !saved;
  $("delete").disabled = $("logout").disabled = deleting || !!leaving;
  const kind = !saved ? "none" : saved.google ? "google" : "guest", ready = agreed || agree.checked && age.checked;
  for (const part of document.querySelectorAll("[data-account]")) part.hidden = !part.dataset.account.split(" ").includes(kind);
  $("google").hidden = !googleOn() || kind === "google";
  $("google").lastElementChild.textContent = phrase(kind === "guest" ? "linkGoogle" : "signGoogle", "Google");
  $("other").hidden = !googleOn() || kind !== "guest";
  $("other").textContent = phrase("otherGoogle", "Google");
  $("google").disabled = $("other").disabled = deleting || !!leaving || !ready;
  $("start").textContent = phrase(messageKey === "unrecorded" ? "retry" : agreed ? "resume" : "start", "시작 / Start");
  $("start").disabled = !config || deleting || !!leaving || !ready;
  $("message").hidden = !messageKey;
  $("message").textContent = messageKey ? phrase(messageKey).replace("{email}", config?.support_email ?? "") : "";
  notice.hidden = !noticeKey;
  notice.firstElementChild.textContent = noticeKey ? phrase(noticeKey) : "";
  $("retry").hidden = noticeKey !== "dropped";
  const turning = screenMode.turning();
  $("cover").hidden = play.hidden || !(turning || screenMode.lost());
  $("continue").hidden = turning;
  $("full").hidden = play.hidden || !screenMode.offered();
  again.hidden = blank.hidden = !back || !$("cover").hidden || !!noticeKey;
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
  screenMode.exit();
  noticeKey = null;
  say(key);
}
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
  messageKey = null;
  if (!WAITING.has(noticeKey)) tell("loading");
  const wait = (key) => { tell(key); timer = setTimeout(enter, RETRY_MS); };

  const { game, api, wait: closed } = await service.addresses();
  if (stale()) return;
  if (closed) return wait(closed);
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
  frame.setAttribute("sandbox", "allow-scripts allow-same-origin");
  play.append(frame);
  disconnect = connectGame({
    frame, origin: game, language, earlyMs: guest.earlyMs,
    device: matchMedia("(pointer: coarse)").matches ? "mobile" : "desktop",
    getToken: (force) => guest.token(force, session.user),
    onReady() { clearTimeout(timer); tell(null); frame.focus(); },
    onSilent: () => wait("moving"),
    onLost: () => tell("dropped"),
    onDocument: openDocument,
    accountLink: googleOn() && !session.google, onLink: linkFromGame,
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
  $("ask-yes").className = danger ? "danger" : "primary";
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
  consent = null;
  agree.checked = age.checked = false;
}

async function deleteAccount(owner) {
  $("confirm").close();
  deleting = true;
  say(null);
  let result = "notDeleted";
  try {
    const { access } = await guest.token(false, owner);
    const { api } = await service.addresses();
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

async function showLanguage(value) {
  language = value;
  await loadText(value);
  if (language !== value) return;
  applyText(value);
  document.title = text(value, "page.title") ?? document.title;
  const description = document.querySelector("meta[name=description]");
  description.content = text(value, "page.description") ?? description.content;
  arrangeConsent();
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
  for (const button of document.querySelectorAll("[data-language]"))
    button.onclick = () => { saveLanguage(button.dataset.language); showLanguage(button.dataset.language); };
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

  $("entry").onsubmit = (event) => {
    event.preventDefault();
    if ($("start").disabled) return;
    if (!hasConsent(guest.current())) consent = freshConsent();
    history.pushState({ play: true }, "");
    screenMode.enter();
    enter();
  };
  $("google").onclick = () => pressGoogle(false);
  $("other").onclick = () => pressGoogle(true);
  $("logout").onclick = logout;
  $("delete").onclick = () => {
    const owner = guest.current()?.user;
    $("erase").onclick = () => deleteAccount(owner);
    render();
    $("confirm").showModal();
  };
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
  document.addEventListener("fullscreenchange", refit);
  window.addEventListener("resize", refit);
  $("leave").onclick = () => leave(null);
  window.addEventListener("popstate", () => history.state?.play && hasConsent(guest.current()) ? enter() : showHome());
  window.addEventListener("storage", render);   // 다른 탭에서 바뀐 계정을 보인다
  window.addEventListener("pageshow", (event) => { if (event.persisted && leaving) location.reload(); });
  window.visualViewport?.addEventListener("resize", fit);
  window.visualViewport?.addEventListener("scroll", fit);
  fit();
  render();
  if (googleOn() || returned) await comeBack();
  // 게임 중에 새로 고치면 바로 게임으로 돌아간다.
  if (history.state?.play && play.hidden && !leaving) hasConsent(guest.current()) ? enter() : leave(null);
}
boot();
