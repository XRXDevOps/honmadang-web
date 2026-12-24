import { createGuest } from "./guest.js";
import { createService } from "./service.js";
import { connectGame } from "./bridge.js";
import { createScreen } from "./screen.js?v=20261224c";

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
    retry: "Try again", start: "Start", resume: "Continue", terms: "Open the Terms of Service", privacy: "Open the Privacy Policy"
  }
};
const $ = (id) => document.getElementById(id);
const home = $("home"), play = $("play"), notice = $("notice"), agree = $("agree"), age = $("age");
let language = "ko", config, guest, service, consent = null;
let messageKey = null, noticeKey = null;
const screenMode = createScreen({ onChange: render });
// 휴대폰을 잠갔다 풀면 게임이 빈 화면으로 죽어 있을 수 있는데 여기서는 알 길이 없다. 그래서 돌아온 뒤에는
// 구석에 다시 연결 버튼을 두고, 게임이 비었을 때만 비쳐 보이는 안내를 게임 뒤에 둔다. 캐시에 남은 예전 HTML에는 둘 다 없다.
const again = $("again") ?? document.createElement("button"), blank = $("blank") ?? document.createElement("p");
let back = false;
let run = 0, timer = 0, disconnect = null, frame = null, deleting = false;

function render() {
  const text = TEXT[language], saved = guest?.current(), agreed = hasConsent(saved);
  document.documentElement.lang = language;
  for (const button of document.querySelectorAll("[data-language]"))
    button.setAttribute("aria-pressed", String(button.dataset.language === language));
  $("consent").hidden = agreed;
  $("delete").hidden = !saved;
  $("delete").disabled = deleting;
  $("start").textContent = messageKey === "unrecorded" ? text.retry : agreed ? text.resume : text.start;
  $("start").disabled = !config || deleting || !agreed && !(agree.checked && age.checked);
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
const hasConsent = (session) => !!session && session.consent?.version === config.terms_version;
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
  const recorded = await service.recordConsent(api, session.access, config.terms_version);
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
    getToken: guest.token,
    onReady() { clearTimeout(timer); tell(null); frame.focus(); },
    onSilent: () => wait("moving"),
    onLost: () => tell("dropped"),
    onDocument: openDocument,
    onTokenError(error) { if (FINAL.has(error.kind)) leave(error.kind); }
  });
  frame.src = game + "/";
}
const FINAL = new Set(["lost", "banned", "closed"]);
const reason = (error) => FINAL.has(error.kind) ? error.kind : "limited";

function openDocument(name) {
  const link = $("document").querySelector("a");
  link.href = name + (language === "en" ? "-en" : "");
  link.textContent = TEXT[language][name];
  if (!$("document").open) $("document").showModal();
}

async function deleteAccount() {
  $("confirm").close();
  deleting = true;
  say(null);
  let result = "notDeleted";
  try {
    const { access } = await guest.token();
    const { api } = await service.addresses();
    const done = api && await service.deleteAccount(api, access);
    if (done === true) {
      guest.clear();
      consent = null;
      agree.checked = age.checked = false;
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
    if (!hasConsent(guest.current())) consent = { version: config.terms_version, at: new Date().toISOString() };
    history.pushState({ play: true }, "");
    screenMode.enter();
    enter();
  };
  $("delete").onclick = () => $("confirm").showModal();
  $("erase").onclick = deleteAccount;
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
  window.visualViewport?.addEventListener("resize", fit);
  window.visualViewport?.addEventListener("scroll", fit);
  fit();
  render();
  // 게임 중에 새로 고치면 바로 게임으로 돌아간다.
  if (history.state?.play) hasConsent(guest.current()) ? enter() : leave(null);
}
boot();
