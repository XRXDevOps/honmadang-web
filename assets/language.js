// 첫 화면의 언어 선택과 문구. 게임(boot.js, Loc.cs), 소식(news.js)과 같은 규칙으로 언어를 정한다.
export const LANGUAGES = ["ko", "en", "ja", "zh-Hans", "zh-Hant"];
const SAVED = "honmadang.lang";
// 이 파일의 버전을 문구 파일에도 붙여, 문구만 예전 것이 섞이지 않게 한다.
const base = new URL("text/", import.meta.url), version = new URL(import.meta.url).search;
const tables = {};

export function normalizeLanguage(value) {
  const parts = String(value || "").trim().toLowerCase().replace(/_/g, "-").split("-");
  if (["ko", "en", "ja"].includes(parts[0])) return parts[0];
  if (parts[0] !== "zh") return null;
  if (parts.indexOf("hans") > 0) return "zh-Hans";
  return parts.some((part) => ["hant", "tw", "hk", "mo"].includes(part)) ? "zh-Hant" : "zh-Hans";
}

export function chosenLanguage() {
  let saved = null;
  try { saved = localStorage.getItem(SAVED); } catch { /* 저장소가 막히면 브라우저 언어를 쓴다 */ }
  return normalizeLanguage(saved) ?? normalizeLanguage(navigator.language) ?? "en";
}
export function saveLanguage(value) {
  try { localStorage.setItem(SAVED, value); } catch { /* 이 화면에서만 유지한다 */ }
}

async function load(language) {
  if (tables[language]) return;
  try {
    const response = await fetch(new URL(language + ".json" + version, base));
    if (response.ok) tables[language] = await response.json();
  } catch { /* 받지 못한 언어는 영어로 보인다 */ }
}
/** 고른 언어와, 빠진 문구를 채울 영어를 받는다. */
export const loadText = (language) => Promise.all([load(language), load("en")]);

/** key는 "page.start"처럼 묶음과 이름. 고른 언어에 없으면 영어, 둘 다 없으면 null. */
export function text(language, key) {
  const [group, name] = key.split(".");
  return tables[language]?.[group]?.[name] || tables.en?.[group]?.[name] || null;
}

/** data-text가 있는 자리의 글자와 data-label이 있는 자리의 이름을 바꾼다. */
export function applyText(language) {
  document.documentElement.lang = language;
  for (const element of document.querySelectorAll("[data-text]"))
    element.textContent = text(language, element.dataset.text) ?? element.textContent;
  for (const element of document.querySelectorAll("[data-label]"))
    element.setAttribute("aria-label", text(language, element.dataset.label) ?? element.getAttribute("aria-label"));
  // 약관, 방침, 확률, 계정 삭제 안내는 한국어와 영어 문서만 있다.
  for (const link of document.querySelectorAll("[data-document]"))
    link.href = documentAddress(link.dataset.document, language);
}
export const documentAddress = (name, language) => name + (language === "ko" ? "" : "-en");
/** 문구가 정해지기 전에 다른 언어가 비치지 않게 가려 둔 화면을 보인다. */
export const showPage = () => document.documentElement.classList.add("ready");
