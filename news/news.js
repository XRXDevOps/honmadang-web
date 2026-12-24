let requested = "";
try { requested = localStorage.getItem("honmadang.lang"); } catch { /* storage blocked: use the browser language */ }
const language = ["ko", "en"].includes(requested) ? requested : /^en(-|$)/i.test(navigator.language) ? "en" : "ko";
document.documentElement.lang = language;
if (language === "en") document.title = "Honmadang · News";
function focusArticle(){
  const target = document.getElementById(location.hash.slice(1));
  if (target && target.tagName === "ARTICLE") requestAnimationFrame(() => target.scrollIntoView());
}
addEventListener("DOMContentLoaded", () => {
  const nav = document.querySelector("nav");
  for (const article of document.querySelectorAll("article")) {
    const link = document.createElement("a");
    link.href = "#" + article.id;
    link.textContent = article.dataset[language];
    nav.append(link);
  }
  nav.hidden = !nav.childElementCount;
  document.getElementById("empty").hidden = !nav.hidden;
});
addEventListener("load", focusArticle);
addEventListener("hashchange", focusArticle);
