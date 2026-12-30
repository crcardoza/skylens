const $ = (id) => document.getElementById(id);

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
    "Eastern time · City coordinates are sent to Open-Meteo.",
    "Hora del este · Se envían las coordenadas de la ciudad a Open-Meteo.",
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
const cities = [
  ["Cary", 35.79, -78.78],
  ["Asheville", 35.59, -82.55],
  ["Charlotte", 35.22, -80.84],
  ["Wilmington", 34.23, -77.94],
  ["Raleigh", 35.78, -78.64],
  ["Durham", 35.99, -78.9],
  ["Chapel Hill", 35.91, -79.06],
  ["Kenly", 35.6, -78.12],
];
let index = 0,
  celsius = false,
  data = null,
  version = 0;
const temp = (n) =>
  Math.round(celsius ? n : n * 1.8 + 32) + (celsius ? "°C" : "°F");
const hour = (time) =>
  new Date(time + "Z").toLocaleTimeString(t("en-US", "es-ES"), {
    timeZone: "UTC",
    hour: "numeric",
    minute: "2-digit",
  });
const conditions = [
  [0, "Clear", "Despejado", "sun"],
  [2, "Partly cloudy", "Parcialmente nublado", "cloud"],
  [3, "Overcast", "Cubierto", "cloud"],
  [48, "Fog", "Niebla", "cloud"],
  [57, "Drizzle", "Llovizna", "rain"],
  [67, "Rain", "Lluvia", "rain"],
  [77, "Snow", "Nieve", "snow"],
  [82, "Showers", "Chubascos", "rain"],
  [86, "Snow showers", "Nevadas", "snow"],
  [99, "Thunderstorms", "Tormentas", "storm"],
];
function weather(code) {
  const row = conditions.find((r) => code <= r[0]) || [
    0,
    "Unknown",
    "Sin datos",
    "cloud",
  ];
  return [t(row[1], row[2]), row[3]];
}
function landscape(kind, night) {
  const wet = ["rain", "storm"].includes(kind);
  const cloud =
    '<path fill="white" opacity=".68" d="M0 0a35 35 0 0 1 39-40 51 51 0 0 1 99 4 30 30 0 0 1 24 58H26A28 28 0 0 1 0 0"/>';
  const sky = night
    ? ["#161b49", "#856390"]
    : wet
      ? ["#496480", "#b5c7d5"]
      : ["#2477bf", "#8fdceb"];
  const stars = Array.from(
    { length: 40 },
    (_, i) =>
      `<circle cx="${455 + ((i * 173) % 530)}" cy="${(i * i * 17 + i * 3) % 172}" r="${1 + (i % 2)}" fill="#fff"/>`,
  ).join("");
  const rain = Array.from(
    { length: 50 },
    (_, i) =>
      `<path d="M${430 + ((i * 119) % 560)} ${(i * 37) % 256}l-5 11" stroke="#fff" stroke-width="2" opacity=".48"/>`,
  ).join("");
  return `<svg class="vista" aria-hidden="true" viewBox="0 0 1000 340" preserveAspectRatio="xMaxYMid slice">
 <defs><linearGradient id="air" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>
 <path fill="url(#air)" d="M0 0H1000V340H0Z"/>
 ${night ? stars : ""}
 <circle cx="780" cy="115" r="98" fill="#fff" opacity=".1"/><circle cx="780" cy="115" r="77" fill="#fff" opacity=".15"/>
 <circle cx="780" cy="115" r="58" fill="${night ? "#fffbd9" : "#ffdc85"}"/>
 ${kind === "sun" ? "" : `<g transform="translate(730 149)">${cloud}</g><g transform="translate(541 104) scale(.54)">${cloud}</g>`}
 ${wet ? rain : ""}${kind === "snow" ? stars : ""}
 <path fill="#477e9a" d="M0 260L485 183 583 225 706 161 818 217 950 146 1000 177V340H0"/>
 <path fill="#215670" d="M0 290L377 227 530 287 704 222 828 270 1000 211V340H0"/>
 <path fill="#103950" d="M0 341V272Q400 210 642 300T1000 249V341"/>
 <g fill="#092c41">${Array.from({ length: 25 }, (_, i) => `<path transform="translate(${420 + 25 * i} ${349 - (85 * Math.max(0, i - 15)) / 9}) scale(${0.4 + ((i * 7) % 13) / 14})" d="M0 0v-16h-17l10-18h-6l10-18h-4l10-25 11 25h-5l10 18h-6l10 18H6V0Z"/>`).join("")}</g></svg>`;
}
function forecast(json) {
  const h = json.hourly;
  if (
    !h?.time?.length ||
    !json.current ||
    ![
      "temperature_2m",
      "relative_humidity_2m",
      "wind_speed_10m",
      "weather_code",
      "is_day",
    ].every((k) => Number.isFinite(json.current[k])) ||
    !/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(json.current.time)
  )
    throw Error();
  const hours = h.time.map((time, i) => ({
    time,
    temp: h.temperature_2m[i],
    rain: h.precipitation_probability[i],
    code: h.weather_code[i],
  }));
  if (
    hours.some(
      (v) =>
        !Number.isFinite(v.temp) ||
        !Number.isFinite(v.rain) ||
        !/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v.time),
    )
  )
    throw Error();
  return { now: json.current, hours };
}
async function refresh() {
  const seq = ++version,
    [, lat, lon] = cities[index];
  data = null;
  renderForecast();
  try {
    const r = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m,is_day&hourly=temperature_2m,precipitation_probability,weather_code&timezone=America%2FNew_York&forecast_hours=12`,
      { signal: AbortSignal.timeout(9000) },
    );
    if (!r.ok) throw Error();
    const next = forecast(await r.json());
    if (seq === version) data = next;
  } catch {
    if (seq === version) data = false;
  }
  if (seq === version) renderForecast();
}
function hero() {
  const v = data?.now;
  const [label, kind] = weather(v?.weather_code);
  const title = `<h2>${cities[index][0]} · NC</h2>`;
  if (!v)
    return (
      landscape("sun", false) +
      `<div>${title}<p role="status">${data === null ? t("Loading…", "Cargando…") : t("Weather unavailable. Check your connection and retry.", "No hay datos. Revisa tu conexión y vuelve a intentarlo.")}</p></div>`
    );
  const wind =
    Math.round(v.wind_speed_10m * (celsius ? 1 : 0.621371)) +
    (celsius ? " km/h" : " mph");
  return (
    landscape(kind, !v.is_day) +
    `<div>${title}<p>${hour(v.time)} ET · ${label}</p>
 <strong class="reading">${temp(v.temperature_2m)}</strong>
 <dl>${[
   [t("Humidity", "Humedad"), v.relative_humidity_2m + "%"],
   [t("Wind", "Viento"), wind],
   [t("Rain chance", "Prob. de lluvia"), data.hours[0].rain + "%"],
 ]
   .map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`)
   .join("")}</dl></div>`
  );
}
function outlook(hours) {
  const peak = hours.reduce((a, b) => (b.rain > a.rain ? b : a));
  const message =
    peak.rain === 0
      ? t("No rain expected.", "No se espera lluvia.")
      : t("Highest chance of rain", "Mayor probabilidad de lluvia") +
        " · " +
        peak.rain +
        "% · " +
        hour(peak.time);
  return `<section class="outlook"><h2>${t("Hourly forecast", "Pronóstico por hora")}</h2><p>${message}</p>
 <ol>${hours
   .map(
     (h) => `<li><time>${hour(h.time)}</time><strong>${temp(h.temp)}</strong>
 <div class="bar"><i style="width:${h.rain}%"></i></div><span>${h.rain}% ${t("rain", "lluvia")}</span><small>${weather(h.code)[0]}</small></li>`,
   )
   .join("")}</ol></section>`;
}
// A response can arrive while the city list is open. Only update the forecast.
function renderForecast() {
  const panel = $("forecast");
  panel.innerHTML = hero();
  $("stage").querySelector(".outlook")?.remove();
  if (data) panel.insertAdjacentHTML("afterend", outlook(data.hours));
}
function render() {
  const focus = document.activeElement?.dataset.action,
    cityFocus = document.activeElement?.id === "city";
  $("stage").innerHTML =
    `<div class="tools"><label for="city">${t("City", "Ciudad")}</label><select id="city">${cities.map(([name], i) => `<option value="${i}">${name}</option>`).join("")}</select>${btn("unit", celsius ? "°F" : "°C")}${btn("refresh", t("Update", "Actualizar"), "", true)}</div>
 <section id="forecast" aria-live="polite"></section><a href="https://open-meteo.com/">${t("Weather data by Open-Meteo", "Datos de Open-Meteo")} ↗</a>`;
  renderForecast();
  $("city").value = index;
  $("city").onchange = (e) => {
    index = +e.target.value;
    refresh();
    $("city").focus();
  };
  if (cityFocus) $("city").focus({ preventScroll: true });
  if (focus)
    document
      .querySelector('[data-action="' + focus + '"]')
      ?.focus({ preventScroll: true });
}
function action(a) {
  if (a === "unit") {
    celsius = !celsius;
    render();
  } else return refresh();
}
show();
refresh();

/* Bilingual form controls */
;(() => {
'use strict';
const tr=(en,es)=>document.documentElement.lang.startsWith('es')?es:en;
function node(tag,cls='',text=''){
  const result=document.createElement(tag);
  result.className=cls;
  result.textContent=text;
  return result;
}
function commit(field,value){
  if(field.value===value)return;
  field.value=value;
  for(const type of ['input','change'])field.dispatchEvent(new Event(type,{bubbles:true}));
}
// Keep form values on the original control. A top-layer list also works inside the recipe dialog.
if (HTMLElement.prototype.showPopover) {
  const suggestions=document.querySelector('input[list="targets"]');
  const targets=suggestions?.list;
  if(targets){
    suggestions.removeAttribute('list');
    suggestions.setAttribute('role','combobox');
    suggestions.setAttribute('aria-autocomplete','list');
    suggestions.setAttribute('aria-expanded','false');
    suggestions.autocomplete='off';
  }
  const menu=node('div','cc-options');
  menu.id='cc-options';
  menu.popover='manual';
  menu.setAttribute('role','listbox');
  let field,active=-1,letters='',reset;
  const isField=el=>el.matches('select:not([multiple]):enabled')||el===suggestions;
  function dismiss(){
    if(!field)return;
    menu.hidePopover();menu.remove();
    field.setAttribute('aria-expanded','false');
    field.removeAttribute('aria-controls');
    field.removeAttribute('aria-activedescendant');
    field=null;active=-1;letters='';
    clearTimeout(reset);
  }
  function highlight(index){
    const items=menu.children;
    if(index<0||index>=items.length)return;
    items[active]?.classList.remove('cc-active');
    active=index;
    const item=items[index];
    item.classList.add('cc-active');
    if(item.offsetTop<menu.scrollTop)menu.scrollTop=item.offsetTop;
    if(item.offsetTop+item.offsetHeight>menu.scrollTop+menu.clientHeight)
      menu.scrollTop=item.offsetTop+item.offsetHeight-menu.clientHeight;
    field.setAttribute('aria-activedescendant',item.id);
  }
  function choose(item){
    const source=field;
    dismiss();
    source.focus({preventScroll:true});
    commit(source,item.dataset.value);
    if(!source.isConnected)document.getElementById(source.id)?.focus({preventScroll:true});
  }
  function place(){
    const r=field.getBoundingClientRect();
    const width=Math.min(innerWidth-24,Math.max(r.width,215));
    const above=r.top-16,below=innerHeight-r.bottom-16;
    const space=Math.max(above,below);
    menu.style.width=width+'px';
    menu.style.maxHeight=Math.min(380,Math.max(120,space))+'px';
    menu.style.left=Math.max(12,Math.min(innerWidth-width-12,r.left))+'px';
    const h=menu.offsetHeight;
    const y=h<=below||below>=above?r.bottom+6:r.top-6-h;
    menu.style.top=Math.max(8,Math.min(innerHeight-h-8,y))+'px';
  }
  function options(el,filter=false){
    const data=el===suggestions?targets:el;
    const list=Array.from(data.options).filter(o=>!o.disabled&&!o.hidden&&(!filter||o.value.toLowerCase().includes(el.value.toLowerCase())));
    if(!list.length){dismiss();return}
    if(field!==el){
      dismiss();field=el;
      (el.closest('dialog')||document.body).append(menu);
    }
    menu.setAttribute('aria-label',el.getAttribute('aria-label')||el.labels?.[0]?.firstChild?.textContent?.trim()||tr('Options','Opciones'));
    menu.replaceChildren();
    active=-1;
    list.forEach((o,i)=>{
      const item=node('div','cc-option',o.label||o.value);
      item.id='cc-option-'+i;
      item.dataset.value=o.value;
      item.setAttribute('role','option');
      item.setAttribute('aria-selected',o.value===el.value);
      item.onclick=()=>choose(item);
      menu.append(item);
    });
    el.setAttribute('aria-expanded','true');
    el.setAttribute('aria-controls',menu.id);
    if(!menu.matches(':popover-open'))menu.showPopover();
    place();
    highlight(Math.max(0,list.findIndex(o=>o.value===el.value)));
  }
  function keyboard(e) {
    const el=e.target;
    if(!isField(el))return;
    if(field!==el){
      if(['ArrowDown','ArrowUp','F4'].includes(e.key)||(el!==suggestions&&['Enter',' '].includes(e.key))){
        e.preventDefault();options(el);
      }
      return;
    }
    if(e.key==='Tab'){dismiss();return}
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dismiss();return}
    if(e.key==='Enter'||(e.key===' '&&el!==suggestions)){
      e.preventDefault();choose(menu.children[active]);return;
    }
    const last=menu.children.length-1;
    const moves={ArrowDown:Math.min(last,active+1),ArrowUp:Math.max(0,active-1),Home:0,End:last};
    if(Object.hasOwn(moves,e.key)&&(el!==suggestions||e.key.startsWith('Arrow'))){
      e.preventDefault();highlight(moves[e.key]);return;
    }
    if(el===suggestions||e.key.length!==1||e.ctrlKey||e.metaKey||e.altKey)return;
    e.preventDefault();
    letters+=e.key.toLocaleLowerCase();
    clearTimeout(reset);reset=setTimeout(()=>letters='',700);
    highlight(Array.from(menu.children).findIndex(item=>item.textContent.toLocaleLowerCase().startsWith(letters)));
  }
  document.addEventListener('pointerdown',e=>{
    if(field&&field!==e.target&&!menu.contains(e.target))dismiss();
  },true);
  document.addEventListener('mousedown',e=>{
    if(menu.contains(e.target)){e.preventDefault();return}
    if(e.target.matches('select:enabled:not([multiple])')){
      e.preventDefault();e.target.focus({preventScroll:true});
    }
  },true);
  document.addEventListener('click',e=>{
    const el=e.target;
    if(!isField(el))return;
    if(el!==suggestions)e.preventDefault();
    if(field===el)dismiss();else options(el);
  },true);
  document.addEventListener('keydown',keyboard,true);
  document.addEventListener('focusin',e=>{if(field&&e.target!==field)dismiss()});
  suggestions?.addEventListener('input',e=>{if(e.isTrusted)options(suggestions,true)});
  document.addEventListener('scroll',e=>{
    if(!field||menu.contains(e.target))return;
    const r=field.getBoundingClientRect();
    if(!field.isConnected||r.bottom<=0||r.top>=innerHeight)dismiss();
    else place();
  },true);
  window.addEventListener('resize',dismiss);
  document.documentElement.classList.add('cc-menus');
}

})();
