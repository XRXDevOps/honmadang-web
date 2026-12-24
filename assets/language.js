// 첫 화면의 문구. 언어는 pick.js가 정한다.
import "./pick.js?v=20261226e";   // HTML이 먼저 읽었으면 아무 일도 하지 않는다
export const { accept: acceptLanguage, choose: chosenLanguage, save: saveLanguage } = globalThis.honmadangLanguage;
const TIMEOUT_MS = 8_000;
// 이 파일의 버전을 문구 파일에도 붙여, 문구만 예전 것이 섞이지 않게 한다.
const base = new URL("text/", import.meta.url), version = new URL(import.meta.url).search;
const tables = {};

async function load(language) {
  if (tables[language]) return;
  try {
    const response = await fetch(new URL(language + ".json" + version, base), { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (response.ok) tables[language] = await response.json();
  } catch { /* 받지 못한 언어는 영어로 보인다 */ }
}
/** 고른 언어와, 빠진 문구를 채울 영어를 받는다. */
export const loadText = (language) => Promise.all([load(language), load("en")]);

/** key는 "page.news"처럼 묶음과 이름. 이름에는 점이 더 있을 수 있다. 고른 언어에 없으면 영어, 둘 다 없으면 null. */
export function text(language, key) {
  const dot = key.indexOf("."), group = key.slice(0, dot), name = key.slice(dot + 1);
  return tables[language]?.[group]?.[name] || tables.en?.[group]?.[name] || null;
}

/** data-text 자리의 글자(data-n은 {n}에 들어갈 수), data-label 자리의 이름, data-alt 자리의 그림 설명을 바꾼다. */
export function applyText(language) {
  document.documentElement.lang = language;
  for (const element of document.querySelectorAll("[data-text]"))
    element.textContent = text(language, element.dataset.text)?.replace("{n}", element.dataset.n) ?? element.textContent;
  for (const element of document.querySelectorAll("[data-label]"))
    element.setAttribute("aria-label", text(language, element.dataset.label) ?? element.getAttribute("aria-label"));
  for (const image of document.querySelectorAll("[data-alt]"))
    image.alt = text(language, image.dataset.alt) ?? image.alt;
  // 약관, 방침, 확률, 계정 삭제 안내는 한국어와 영어 문서만 있다.
  for (const link of document.querySelectorAll("[data-document]"))
    link.href = documentAddress(link.dataset.document, language);
}
/** 이 페이지에서 사이트 맨 위로 가는 길. 시험 주소처럼 한 칸 아래에 있으면 "../"이다. */
export const root = document.documentElement.dataset.root ?? "";
export const documentAddress = (name, language) => root + name + (language === "ko" ? "" : "-en");
/** 문구가 정해지기 전에 다른 언어가 비치지 않게 가려 둔 화면을 보인다. */
export const showPage = () => document.documentElement.classList.remove("wait");
