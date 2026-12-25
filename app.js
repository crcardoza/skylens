const $ = (id) => document.getElementById(id);
const key = "skylens";
const host = /(^|\.)carlosrcardoza\.uk$/.test(location.hostname);
function preference() {
  return host
    ? document.cookie.split("; ").includes("cc_lang=es")
    : localStorage.getItem("cc_lang") === "es";
}
let es = preference();
const t = (en, sp) => (es ? sp : en);
const esc = (x) =>
  String(x)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const money = (n) =>
  new Intl.NumberFormat(es ? "es-US" : "en-US", {
    style: "currency",
    currency: "USD",
  }).format(n / 100);
const btn = (action, label, value = "", alt = false) =>
  `<button type="button" data-action="${action}" data-id="${esc(value)}" class="${alt ? "alt" : ""}">${label}</button>`;
const notice = (text) => ($("notice").textContent = text);
function show() {
  document.documentElement.lang = es ? "es" : "en";
  $("lang").textContent = t("Español", "English");
  $("tag").textContent = t("Weather", "Clima");
  $("intro").textContent = t(
    "Compare hourly forecasts across North Carolina.",
    "Compara pronósticos por hora en Carolina del Norte.",
  );
  $("note").textContent = t(
    "Portfolio demo · Use fictional data only.",
    "Demo del portafolio · Usa solo datos ficticios.",
  );
  notice("");
  const drafts = [...document.querySelectorAll("input,select")]
    .filter((e) => e.id && e.type !== "file")
    .map((e) => [e.id, e.value]);
  render();
  for (const [id, value] of drafts) if ($(id)) $(id).value = value;
}
$("lang").onclick = () => {
  es = !es;
  const lang = t("en", "es");
  if (host)
    document.cookie =
      "cc_lang=" +
      lang +
      "; Domain=carlosrcardoza.uk; Path=/; Max-Age=31536000; Secure; SameSite=Lax";
  else localStorage.setItem("cc_lang", lang);
  show();
};
window.addEventListener("focus", () => {
  if (es !== preference()) {
    es = preference();
    show();
  }
});
function failure() {
  notice(
    t(
      "Could not complete this action. Check inputs or try again later.",
      "No se pudo completar la acción. Revisa los datos o vuelve a intentarlo.",
    ),
  );
}
$("stage").addEventListener("click", async (e) => {
  const b = e.target.closest("[data-action]");
  if (!b) return;
  notice("");
  try {
    await action(b.dataset.action, b.dataset.id);
  } catch {
    failure();
  }
});
$("stage").addEventListener("submit", async (e) => {
  e.preventDefault();
  notice("");
  const b = e.target.querySelector("button:not([type=button])");
  if (b) b.disabled = true;
  try {
    await action(e.target.dataset.form, new FormData(e.target));
  } catch {
    failure();
  } finally {
    if (b) b.disabled = false;
  }
});
const cities = [
  ["Raleigh", 35.78, -78.64],
  ["Asheville", 35.59, -82.55],
  ["Charlotte", 35.22, -80.84],
  ["Wilmington", 34.23, -77.94],
];
let index = 0,
  celsius = false,
  data = null,
  version = 0;
function temp(n) {
  return Math.round(celsius ? n : n * 1.8 + 32) + (celsius ? "°C" : "°F");
}
async function refresh() {
  const seq = ++version,
    [, lat, lon] = cities[index];
  data = null;
  render();
  try {
    const r = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,precipitation_probability&timezone=America%2FNew_York&forecast_hours=12`,
      { signal: AbortSignal.timeout(6500) },
    );
    const json = await r.json();
    if (!json.hourly?.time.length) throw Error();
    if (seq === version) data = json.hourly;
  } catch {
    if (seq === version) data = false;
  }
  if (seq === version) render();
}
function render() {
  $("stage").innerHTML =
    `<div class="tools"><select id="city" aria-label="${t("City", "Ciudad")}">${cities.map(([name], i) => `<option value="${i}">${name}</option>`).join("")}</select>${btn("unit", celsius ? "°F" : "°C")}${btn("refresh", t("Update", "Actualizar"), "", true)}</div>
 <section id="forecast"><h2>${cities[index][0]} · NC</h2>${data === null ? t("Loading…", "Cargando…") : data === false ? t("Forecast unavailable. Try again.", "Pronóstico no disponible. Intenta de nuevo.") : `<div class="big">${temp(data.temperature_2m[0])}</div><small>${t("Eastern time · Chance of rain", "Hora del este · Probabilidad de lluvia")}</small>${data.time.map((time, i) => `<div class="line row"><time>${esc(time.replace("T", " "))}</time><strong>${temp(data.temperature_2m[i])}</strong><span>${Number(data.precipitation_probability[i])}%</span></div>`).join("")}`}<p><a href="https://open-meteo.com/">${t("Weather data by Open-Meteo", "Datos de Open-Meteo")} ↗</a></p></section>`;
  $("city").value = index;
  $("city").onchange = (e) => {
    index = +e.target.value;
    refresh();
  };
}
function action(a) {
  if (a === "unit") {
    celsius = !celsius;
    render();
  } else refresh();
}
show();
refresh().catch(failure);
