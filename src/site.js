// Language, theme, share. Language order: ?lang= (never stored) → the stored choice → navigator.language (km) →
// the timezone as the last tiebreak. Theme: stored → system. Storage reads and writes in try/catch.
const root = document.documentElement;
const pressed = (sel, key, v) => document.querySelectorAll(sel).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset[key] === v)));
const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private mode: this page only */ } };

function setLang(l) {
  root.classList.toggle("km", l === "km");
  root.classList.toggle("en", l !== "km");
  root.lang = l === "km" ? "km" : "en";
  pressed("[data-lang]", "lang", l);
}
let lang = (location.search.match(/[?&]lang=(en|km)\b/) || [])[1] || get("f333-lang");
if (!lang && /^km\b/i.test(navigator.language || "")) lang = "km";
if (!lang) { try { lang = Intl.DateTimeFormat().resolvedOptions().timeZone === "Asia/Phnom_Penh" ? "km" : "en"; } catch (e) { lang = "en"; } }
setLang(lang);
document.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => { setLang(b.dataset.lang); put("f333-lang", b.dataset.lang); }));

function setTheme(m) {
  root.classList.remove("t-system", "t-light", "t-dark");
  root.classList.add("t-" + m);
  pressed("[data-theme]", "theme", m);
}
setTheme(get("f333-theme") || "system");
document.querySelectorAll("[data-theme]").forEach((b) => b.addEventListener("click", () => { setTheme(b.dataset.theme); put("f333-theme", b.dataset.theme); }));

const share = document.getElementById("share");
if (share) share.addEventListener("click", async () => {
  const url = location.href.split("?")[0].split("#")[0];
  try { if (navigator.share) { await navigator.share({ title: document.title, url }); return; } }
  catch (e) { if (e && e.name === "AbortError") return; }
  try {
    await navigator.clipboard.writeText(url);
    const t = document.getElementById("toast");
    t.hidden = false;
    setTimeout(() => { t.hidden = true; }, 2200);
  } catch (e) { window.prompt("", url); }
});
