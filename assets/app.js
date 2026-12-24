import { createGuest, isInApp, takeReturn } from "./guest.js?v=20261224d";
import { coversConsent, createService } from "./service.js?v=20261224d";
import { connectGame } from "./bridge.js?v=20261224d";
import { createScreen } from "./screen.js?v=20261224d";

const returned = takeReturn();   // 다른 일을 하기 전에 주소부터 지운다
const RETRY_MS = 30_000;
const WAITING = new Set(["moving", "maintenance"]);
const TEXT = {
  ko: {
    loading: "게임을 준비하고 있습니다.",
    maintenance: "점검 중입니다. 잠시 뒤 다시 와 주세요.",
    moving: "주소를 바꾸는 중입니다. 잠시 기다려 주세요.",
    limited: "잠시 뒤 다시 시도해 주세요.",
    closed: "지금은 시작할 수 없습니다. 아래 문의 메일로 알려 주세요.",
    lost: "저장된 계정을 찾을 수 없어 첫 화면으로 돌아왔습니다. 새로 시작할 수 있습니다.",
    banned: "이용이 정지된 계정입니다. 문의: {email}",
    dropped: "게임 연결이 끊겼습니다.",
    deleted: "계정을 지웠습니다.",
    busy: "대전 중에는 지울 수 없습니다. 판이 끝난 뒤 다시 해 주세요.",
    notDeleted: "계정을 지우지 못했습니다. 잠시 뒤 다시 시도해 주세요.",
    storage: "브라우저 저장소가 막혀 있어 시작할 수 없습니다. 저장소를 허용한 뒤 새로 고쳐 주세요.",
    unrecorded: "동의 기록을 저장하지 못했습니다. 다시 시도해 주세요.",
    signedIn: "구글 계정으로 로그인했습니다.",
    linked: "구글 계정에 연결했습니다. 카드, 전적, 재화는 그대로입니다.",
    opening: "구글 화면으로 이동합니다.",
    cancelled: "구글 로그인을 취소했습니다. 바뀐 것은 없습니다.",
    google: "구글 로그인을 마치지 못했습니다. 다시 시도해 주세요.",
    again: "구글 로그인 시간이 지났거나 다른 창에서 돌아왔습니다. 이 화면에서 다시 시도해 주세요.",
    changed: "다른 탭에서 계정이 바뀌어 멈췄습니다. 지금 계정을 확인하고 다시 해 주세요.",
    expired: "로그인이 끝났습니다. 같은 구글 계정으로 다시 로그인하면 이어 할 수 있습니다.",
    loggedOut: "로그아웃했습니다. 같은 구글 계정으로 다시 로그인하면 이어 할 수 있습니다.",
    copied: "주소를 복사했습니다. 다른 브라우저의 주소창에 붙여 넣어 주세요.",
    signGoogle: "Google 계정으로 계속하기", linkGoogle: "Google 계정에 연결하기", otherGoogle: "게스트 대신 Google 계정으로 시작",
    cancel: "취소", close: "닫기", move: "구글 화면으로 이동", keep: "게스트로 계속하기", replace: "게스트를 두고 시작",
    linkTitle: "구글 계정에 연결할까요?",
    linkBody: "게임을 닫고 구글 화면으로 이동합니다. 연결한 뒤 게임으로 돌아옵니다.\n카드, 전적, 재화는 그대로입니다.",
    replaceTitle: "게스트 기록을 잃게 됩니다",
    replaceBody: "구글로 로그인하면 이 브라우저의 게스트 계정은 사라지고, 그 카드, 전적, 재화는 되찾을 수 없습니다. 두 계정의 기록은 합쳐지지 않습니다.\n기록을 지키려면 취소하고 「Google 계정에 연결하기」를 눌러 주세요.",
    takenTitle: "이미 다른 혼마당 계정에 연결된 구글 계정입니다",
    takenBody: "지금 게스트에는 연결할 수 없습니다. 어느 계정으로 할지 골라 주세요. 다른 구글 계정에는 연결할 수 있습니다.\n그 구글 계정으로 들어가면 이 브라우저의 게스트 계정은 사라지고, 그 카드, 전적, 재화는 되찾을 수 없습니다. 두 계정의 기록은 합쳐지지 않습니다.",
    takenYes: "그 구글 계정으로 들어가기",
    lossCheck: "게스트 기록을 되찾을 수 없다는 것을 확인했습니다",
    inAppTitle: "다른 브라우저에서 열어 주세요",
    inAppBody: "구글은 앱 안에서 열린 화면의 로그인을 막습니다. Chrome이나 Safari에서 아래 주소를 열어 주세요.\n{address}\n이 앱에서 하던 게스트 기록은 다른 브라우저로 옮겨지지 않습니다.",
    inAppOpen: "다른 브라우저로 열기", inAppCopy: "주소 복사",
    retry: "다시 시도", start: "시작", resume: "이어하기", terms: "이용약관 열기", privacy: "개인정보처리방침 열기"
  },
  en: {
    loading: "Getting the game ready.",
    maintenance: "Under maintenance. Please come back soon.",
    moving: "Updating the server address. Please wait.",
    limited: "Please try again in a moment.",
    closed: "The game cannot be started right now. Please contact us at the email below.",
    lost: "We could not find your saved account, so you are back on the home screen. You can start again.",
    banned: "This account has been suspended. Contact: {email}",
    dropped: "The connection to the game was lost.",
    deleted: "Your account has been deleted.",
    busy: "You cannot delete your account during a match. Please try again after it ends.",
    notDeleted: "Your account was not deleted. Please try again in a moment.",
    storage: "Browser storage is blocked, so the game cannot start. Allow storage and reload the page.",
    unrecorded: "We could not save your consent. Please try again.",
    signedIn: "You are signed in with Google.",
    linked: "Your Google account is linked. Your cards, records and currency are unchanged.",
    opening: "Taking you to Google.",
    cancelled: "Google sign-in was canceled. Nothing has changed.",
    google: "Google sign-in was not completed. Please try again.",
    again: "Google sign-in timed out or returned to a different window. Please try again from this page.",
    changed: "The account was changed in another tab, so we stopped. Check the current account and try again.",
    expired: "Your sign-in has ended. Sign in with the same Google account to continue.",
    loggedOut: "You are logged out. Sign in with the same Google account to continue.",
    copied: "Address copied. Paste it into another browser.",
    signGoogle: "Continue with Google", linkGoogle: "Link Google account", otherGoogle: "Use a Google account instead of this guest",
    cancel: "Cancel", close: "Close", move: "Go to Google", keep: "Keep playing as guest", replace: "Leave guest and continue",
    linkTitle: "Link a Google account?",
    linkBody: "The game will close and Google will open. You will return to the game after linking.\nYour cards, records and currency stay the same.",
    replaceTitle: "You will lose your guest progress",
    replaceBody: "If you sign in with Google, the guest account in this browser will be gone, and its cards, records and currency cannot be recovered. The two accounts are not merged.\nTo keep your progress, cancel and choose “Link Google account”.",
    takenTitle: "This Google account is already linked to another Honmadang account",
    takenBody: "It cannot be linked to this guest. Choose which account to use. You can still link a different Google account.\nIf you switch to that Google account, the guest account in this browser will be gone, and its cards, records and currency cannot be recovered. The two accounts are not merged.",
    takenYes: "Switch to that Google account",
    lossCheck: "I understand that my guest progress cannot be recovered",
    inAppTitle: "Open this page in another browser",
    inAppBody: "Google blocks sign-in inside other apps. Open the address below in Chrome or Safari.\n{address}\nGuest progress from this app does not move to another browser.",
    inAppOpen: "Open in another browser", inAppCopy: "Copy address",
    retry: "Try again", start: "Start", resume: "Continue", terms: "Open the Terms of Service", privacy: "Open the Privacy Policy"
  }
};
// 캐시에 남은 예전 HTML에는 새 칸이 없을 수 있다. 그때는 보이지 않는 빈 칸으로 대신해 게스트 시작은 되게 한다.
const $ = (id) => document.getElementById(id) ?? spare();
const spare = () => { const part = document.createElement("dialog"); part.append(document.createElement("span")); return part; };
const home = $("home"), play = $("play"), notice = $("notice"), agree = $("agree"), age = $("age");
let language = "ko", config, guest, service, consent = null;
let messageKey = null, noticeKey = null;
const screenMode = createScreen({ onChange: render });
// 휴대폰을 잠갔다 풀면 게임이 빈 화면으로 죽어 있을 수 있는데 여기서는 알 길이 없다. 그래서 돌아온 뒤에는
// 구석에 다시 연결 버튼을 두고, 게임이 비었을 때만 비쳐 보이는 안내를 게임 뒤에 둔다. 캐시에 남은 예전 HTML에는 둘 다 없다.
const again = $("again") ?? document.createElement("button"), blank = $("blank") ?? document.createElement("p");
let back = false;
let run = 0, timer = 0, disconnect = null, frame = null, deleting = false, leaving = 0;

function render() {
  const text = TEXT[language], saved = guest?.current(), agreed = hasConsent(saved);
  document.documentElement.lang = language;
  for (const button of document.querySelectorAll("[data-language]"))
    button.setAttribute("aria-pressed", String(button.dataset.language === language));
  $("consent").hidden = agreed;
  $("delete").hidden = !saved;
  $("delete").disabled = $("logout").disabled = deleting || !!leaving;
  const kind = !saved ? "none" : saved.google ? "google" : "guest", ready = agreed || agree.checked && age.checked;
  for (const part of document.querySelectorAll("[data-account]")) part.hidden = !part.dataset.account.split(" ").includes(kind);
  $("google").hidden = !googleOn() || kind === "google";
  $("google").lastElementChild.textContent = text[kind === "guest" ? "linkGoogle" : "signGoogle"];
  $("other").hidden = !googleOn() || kind !== "guest";
  $("other").textContent = text.otherGoogle;
  $("google").disabled = $("other").disabled = deleting || !!leaving || !ready;
  $("start").textContent = messageKey === "unrecorded" ? text.retry : agreed ? text.resume : text.start;
  $("start").disabled = !config || deleting || !!leaving || !ready;
  $("message").hidden = !messageKey;
  $("message").textContent = messageKey ? text[messageKey].replace("{email}", config?.support_email ?? "") : "";
  notice.hidden = !noticeKey;
  notice.firstElementChild.textContent = noticeKey ? text[noticeKey] : "";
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
  link.href = name + (language === "en" ? "-en" : "");
  link.textContent = TEXT[language][name];
  if (!$("document").open) $("document").showModal();
}

/** 묻는 창. checks의 상자를 모두 체크해야 누를 수 있다. 확인을 누르면 true. */
function ask({ title, body, yes, no = "cancel", checks = [], danger = false }) {
  const text = TEXT[language], dialog = $("ask");
  $("ask-title").textContent = text[title];
  $("ask-body").textContent = text[body].replace("{address}", pageAddress());
  $("ask-checks").replaceChildren(...checks);
  $("ask-yes").textContent = text[yes];
  $("ask-no").textContent = text[no];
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
  words.textContent = TEXT[language].lossCheck;
  loss.append(box, words);
  const terms = [...$("consent").querySelectorAll("label")].map((label) => {
    const copy = label.cloneNode(true), input = copy.querySelector("input");
    input.removeAttribute("id");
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
const googleReason = (error) => TEXT.ko[error.kind] ? error.kind : "limited";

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

function chooseLanguage(value) {
  language = value;
  try { localStorage.setItem("honmadang.lang", value); } catch { /* 이 화면에서만 유지한다 */ }
  render();
}

async function boot() {
  let saved = null, blocked = false;
  try {
    saved = localStorage.getItem("honmadang.lang");
    localStorage.setItem("honmadang.check", "1");
    localStorage.removeItem("honmadang.check");
  } catch { blocked = true; }
  language = saved in TEXT ? saved : /^ko\b/i.test(navigator.language) ? "ko" : "en";
  for (const button of document.querySelectorAll("[data-language]"))
    button.onclick = () => chooseLanguage(button.dataset.language);
  for (const button of document.querySelectorAll("[data-close]"))
    button.onclick = () => button.closest("dialog").close();
  agree.onchange = age.onchange = render;
  render();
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
