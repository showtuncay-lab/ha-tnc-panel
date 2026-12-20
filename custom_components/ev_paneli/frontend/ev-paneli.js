/*
 * Ev Paneli – Home Assistant için kendini kuran gösterge paneli.
 * Alanları, cihazları, otomasyonları ve sistem durumunu otomatik bulur.
 * Bağımlılık yok: tek dosya, saf Web Components.
 */
const VERSION = "0.1.2";

const STR = {
  tr: {
    home: "Ana Sayfa", media: "Medya", automations: "Otomasyonlar", system: "Sistem", other: "Diğer",
    morning: "Günaydın", day: "İyi günler", evening: "İyi akşamlar", night: "İyi geceler",
    lights_on: "ışık açık", playing: "oynatılıyor", openings: "kapı/pencere açık", cleaning: "süpürge çalışıyor",
    unavailable_n: "cihaz erişilemiyor", updates_n: "güncelleme var", all_good: "Her şey yolunda",
    lights: "Işıklar", climate: "İklim", covers: "Perde ve panjur", vacuums: "Süpürgeler", cameras: "Kameralar",
    switches: "Anahtarlar ve prizler", scenes: "Sahneler ve betikler", sensors: "Sensörler", security: "Güvenlik",
    fans: "Fanlar", rooms: "Odalar", favorites: "Favoriler", active_media: "Şu an oynatılan", quick: "Hızlı eylemler",
    see_all: "Tümü", all_off: "Hepsini kapat", all_on: "Hepsini aç", sure: "Emin misiniz?",
    edit: "Düzenle", done: "Bitti", search: "Ara…", run: "Çalıştır", never: "hiç çalışmadı",
    f_all: "Tümü", f_on: "Açık", f_off: "Kapalı", f_broken: "Hatalı", scripts: "Betikler",
    nothing: "Burada gösterilecek bir şey yok.", devices_on: "açık",
    install: "Kurulum", version: "Sürüm", docker: "Docker konteyneri", failed_integrations: "Sorunlu entegrasyonlar",
    not_loaded: "Yüklenmemiş entegrasyonlar", repairs: "Onarımlar", unavailable_entities: "Erişilemeyen varlıklar",
    orphaned: "sahipsiz (entegrasyonu yok)", pending_updates: "Bekleyen güncellemeler",
    custom_integrations: "Özel entegrasyonlar", containers: "Docker konteynerleri", healthy: "Sorun bulunamadı.",
    discovered: "Otomatik bulunanlar", entities: "varlık", areas: "alan", open_repairs: "Onarımları aç",
    settings: "Ayarlar", weather: "Hava durumu", auto: "Otomatik", hide_unavailable: "Erişilemeyen cihazları gizle",
    reset_hidden: "Gizlenenleri geri getir", rescan: "Yeniden tara", saved_server: "Ayarlar sunucuda saklanıyor (tüm cihazlarda aynı).",
    saved_local: "Ayarlar yalnızca bu tarayıcıda saklanıyor.", edit_hint: "Kartlardaki ★ ile favorilere ekleyin, 👁 ile gizleyin. Odaları da ana sayfadan gizleyebilirsiniz.",
    failed: "İşlem başarısız", python: "Python", os: "İşletim sistemi", arch: "Mimari", tz: "Saat dilimi",
    integrations: "entegrasyon", automations_lc: "otomasyon", offline_here: "Şu an erişilemeyen cihazlar", offline_n: "erişilemiyor", run_ok: "Çalıştırıldı", humidity: "nem",
  },
  en: {
    home: "Home", media: "Media", automations: "Automations", system: "System", other: "Other",
    morning: "Good morning", day: "Good afternoon", evening: "Good evening", night: "Good night",
    lights_on: "lights on", playing: "playing", openings: "doors/windows open", cleaning: "vacuum running",
    unavailable_n: "devices unavailable", updates_n: "updates available", all_good: "All good",
    lights: "Lights", climate: "Climate", covers: "Covers", vacuums: "Vacuums", cameras: "Cameras",
    switches: "Switches and plugs", scenes: "Scenes and scripts", sensors: "Sensors", security: "Security",
    fans: "Fans", rooms: "Rooms", favorites: "Favorites", active_media: "Now playing", quick: "Quick actions",
    see_all: "All", all_off: "Turn all off", all_on: "Turn all on", sure: "Are you sure?",
    edit: "Edit", done: "Done", search: "Search…", run: "Run", never: "never ran",
    f_all: "All", f_on: "On", f_off: "Off", f_broken: "Broken", scripts: "Scripts",
    nothing: "Nothing to show here.", devices_on: "on",
    install: "Installation", version: "Version", docker: "Docker container", failed_integrations: "Failing integrations",
    not_loaded: "Integrations not loaded", repairs: "Repairs", unavailable_entities: "Unavailable entities",
    orphaned: "orphaned (no integration)", pending_updates: "Pending updates",
    custom_integrations: "Custom integrations", containers: "Docker containers", healthy: "No problems found.",
    discovered: "Discovered", entities: "entities", areas: "areas", open_repairs: "Open repairs",
    settings: "Settings", weather: "Weather", auto: "Automatic", hide_unavailable: "Hide unavailable devices",
    reset_hidden: "Restore hidden items", rescan: "Rescan", saved_server: "Settings are stored on the server (same on every device).",
    saved_local: "Settings are stored in this browser only.", edit_hint: "Use ★ to add favorites and 👁 to hide. Rooms can be hidden from the home tab too.",
    failed: "Action failed", python: "Python", os: "Operating system", arch: "Architecture", tz: "Time zone",
    integrations: "integrations", automations_lc: "automations", offline_here: "Currently unavailable devices", offline_n: "unavailable", run_ok: "Started", humidity: "humidity",
  },
};

const UNAV = new Set(["unavailable", "unknown"]);
const BIN_CLASSES = new Set(["door", "window", "garage_door", "opening", "motion", "occupancy", "presence",
  "moisture", "smoke", "gas", "carbon_monoxide", "safety", "tamper", "lock", "vibration", "sound"]);
const OPENING_CLASSES = new Set(["door", "window", "garage_door", "opening"]);
const SENSOR_CLASSES = new Set(["temperature", "humidity", "power", "carbon_dioxide", "pm25", "pm10",
  "illuminance", "aqi", "volatile_organic_compounds", "volatile_organic_compounds_parts"]);
const DOCKER_PLATFORMS = new Set(["monitor_docker", "portainer", "docker", "dockermon", "docker_monitor"]);

const GROUPS = [
  ["lights", "mdi:lightbulb-group"], ["climate", "mdi:thermostat"], ["media", "mdi:play-box-multiple"],
  ["covers", "mdi:blinds"], ["fans", "mdi:fan"], ["vacuums", "mdi:robot-vacuum"],
  ["switches", "mdi:power-socket-eu"], ["security", "mdi:shield-home"], ["cameras", "mdi:cctv"],
  ["scenes", "mdi:script-text-play"], ["sensors", "mdi:gauge"],
];

const DOMAIN_ICONS = {
  light: "mdi:lightbulb", switch: "mdi:toggle-switch-variant", fan: "mdi:fan", climate: "mdi:thermostat",
  water_heater: "mdi:water-boiler", humidifier: "mdi:air-humidifier", media_player: "mdi:cast",
  cover: "mdi:window-shutter", valve: "mdi:valve", vacuum: "mdi:robot-vacuum", lawn_mower: "mdi:robot-mower",
  input_boolean: "mdi:toggle-switch-outline", siren: "mdi:bullhorn", lock: "mdi:lock",
  alarm_control_panel: "mdi:shield-home", binary_sensor: "mdi:radiobox-marked", camera: "mdi:cctv",
  scene: "mdi:palette", script: "mdi:script-text-play", button: "mdi:gesture-tap-button",
  input_button: "mdi:gesture-tap-button", sensor: "mdi:eye", automation: "mdi:robot", update: "mdi:package-up",
};

const WX_ICONS = {
  "clear-night": "mdi:weather-night", cloudy: "mdi:weather-cloudy", exceptional: "mdi:alert-circle-outline",
  fog: "mdi:weather-fog", hail: "mdi:weather-hail", lightning: "mdi:weather-lightning",
  "lightning-rainy": "mdi:weather-lightning-rainy", partlycloudy: "mdi:weather-partly-cloudy",
  pouring: "mdi:weather-pouring", rainy: "mdi:weather-rainy", snowy: "mdi:weather-snowy",
  "snowy-rainy": "mdi:weather-snowy-rainy", sunny: "mdi:weather-sunny", windy: "mdi:weather-windy",
  "windy-variant": "mdi:weather-windy-variant",
};

const TOGGLE_DOMAINS = new Set(["light", "switch", "fan", "input_boolean", "siren", "humidifier"]);

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const icon = (name) => `<ha-icon icon="${esc(name)}"></ha-icon>`;
const domainOf = (id) => id.slice(0, id.indexOf("."));
const mk = (tag, cls, html) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
};
const setText = (node, v) => { if (node && node.textContent !== v) node.textContent = v; };
const cssUrl = (u) => `url("${String(u).replace(/["\\\n]/g, encodeURIComponent)}")`;

function groupOf(domain, st) {
  switch (domain) {
    case "light": return "lights";
    case "climate": case "water_heater": case "humidifier": return "climate";
    case "media_player": return "media";
    case "cover": case "valve": return "covers";
    case "fan": return "fans";
    case "vacuum": case "lawn_mower": return "vacuums";
    case "switch": case "input_boolean": case "siren": return "switches";
    case "lock": case "alarm_control_panel": return "security";
    case "binary_sensor": return BIN_CLASSES.has(st.attributes.device_class) ? "security" : null;
    case "camera": return "cameras";
    case "scene": case "script": case "button": case "input_button": return "scenes";
    case "sensor": return SENSOR_CLASSES.has(st.attributes.device_class) ? "sensors" : null;
    default: return null;
  }
}

function isActive(st) {
  if (!st) return false;
  const s = st.state;
  switch (domainOf(st.entity_id)) {
    case "media_player": return ["playing", "paused", "on", "buffering"].includes(s);
    case "climate": return s !== "off" && !UNAV.has(s);
    case "water_heater": return s !== "off" && !UNAV.has(s);
    case "cover": case "valve": return ["open", "opening", "closing"].includes(s);
    case "vacuum": case "lawn_mower": return ["cleaning", "returning", "mowing"].includes(s);
    case "lock": return ["unlocked", "open", "opening", "unlocking", "jammed"].includes(s);
    case "alarm_control_panel": return s === "triggered";
    case "camera": return false;
    default: return s === "on";
  }
}

function relTime(iso, lang) {
  const d = new Date(iso);
  if (isNaN(d)) return "";
  const s = (d.getTime() - Date.now()) / 1000;
  const a = Math.abs(s);
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: "auto" });
  if (a < 60) return rtf.format(Math.round(s), "second");
  if (a < 3600) return rtf.format(Math.round(s / 60), "minute");
  if (a < 86400) return rtf.format(Math.round(s / 3600), "hour");
  if (a < 86400 * 30) return rtf.format(Math.round(s / 86400), "day");
  return d.toLocaleDateString(lang);
}

const CSS = `
:host{display:block;height:100%;background:var(--primary-background-color);color:var(--primary-text-color);
 font-family:var(--ha-font-family-body,Roboto,system-ui,sans-serif);
 --ep-card:var(--ha-card-background,var(--card-background-color,#1c1c1e));--ep-r:18px;--ep-gap:12px;
 --ep-line:var(--divider-color,rgba(127,127,127,.18));--ep-muted:var(--secondary-text-color);}
*{box-sizing:border-box}
[hidden]{display:none!important}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0}
ha-icon{--mdc-icon-size:22px;display:inline-flex}
.wrap{height:100%;display:flex;flex-direction:column}
.top{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:6px;padding:8px 12px;
 background:color-mix(in srgb,var(--primary-background-color) 82%,transparent);backdrop-filter:blur(14px);
 -webkit-backdrop-filter:blur(14px);border-bottom:1px solid var(--ep-line)}
.menu{display:none;width:40px;height:40px;border-radius:50%;place-items:center}
.narrow .menu{display:grid}
.title{font-size:18px;font-weight:600;padding:0 8px 0 4px;white-space:nowrap}
.narrow .title{display:none}
.tabs{display:flex;gap:4px;overflow-x:auto;flex:1;scrollbar-width:none}
.tabs::-webkit-scrollbar{display:none}
.tab{display:flex;align-items:center;gap:6px;padding:8px 14px;border-radius:999px;white-space:nowrap;
 color:var(--ep-muted);font-size:14px;transition:.15s}
.tab ha-icon{--mdc-icon-size:18px}
.tab:hover{background:var(--ep-line)}
.tab.sel{background:var(--primary-color);color:var(--text-primary-color,#fff)}
.iconbtn{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;flex:none}
.iconbtn:hover{background:var(--ep-line)}
.iconbtn.sel{background:var(--primary-color);color:var(--text-primary-color,#fff)}
main{flex:1;overflow:auto;padding:16px 16px 48px;max-width:1600px;width:100%;margin:0 auto}
.narrow main{padding:12px 10px 48px}
.settings{max-width:1600px;width:100%;margin:12px auto 0;padding:0 16px}
.setcard{background:var(--ep-card);border:1px solid var(--ep-line);border-radius:var(--ep-r);padding:14px 16px;
 display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;font-size:14px}
.setcard select{font:inherit;padding:6px 8px;border-radius:10px;background:var(--primary-background-color);
 color:inherit;border:1px solid var(--ep-line);max-width:260px}
.setcard .hint{flex-basis:100%;color:var(--ep-muted);font-size:13px}
.sec{margin:22px 0 8px}
.sechd{display:flex;align-items:center;gap:8px;margin:0 2px 10px;color:var(--ep-muted)}
.sechd h2{font-size:15px;font-weight:600;margin:0;color:var(--primary-text-color)}
.sechd .cnt{font-size:12px;padding:1px 8px;border-radius:999px;background:var(--ep-line)}
.sp{flex:1}
.pill{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;font-size:13px;
 background:var(--ep-line);transition:.15s;white-space:nowrap}
.pill ha-icon{--mdc-icon-size:18px}
.pill:hover{filter:brightness(1.15)}
.pill.armed{background:var(--error-color,#db4437);color:#fff}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(176px,1fr));gap:var(--ep-gap)}
.narrow .grid{grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:10px}
.tile{--tc:var(--primary-color);position:relative;overflow:hidden;background:var(--ep-card);border-radius:var(--ep-r);
 padding:12px;min-height:96px;display:flex;flex-direction:column;justify-content:space-between;gap:8px;cursor:pointer;
 user-select:none;-webkit-user-select:none;border:1px solid var(--ep-line);transition:transform .12s,box-shadow .25s,background .25s;
 -webkit-tap-highlight-color:transparent;outline:none}
.tile:active{transform:scale(.97)}
.tile:focus-visible{box-shadow:0 0 0 2px var(--primary-color)}
.tile.light{--tc:#ffb300}.tile.switch,.tile.input_boolean{--tc:#42a5f5}.tile.fan{--tc:#26c6da}
.tile.climate,.tile.water_heater,.tile.humidifier{--tc:#ff7043}.tile.media_player{--tc:#ab47bc}
.tile.cover,.tile.valve{--tc:#26a69a}.tile.vacuum,.tile.lawn_mower{--tc:#66bb6a}
.tile.lock,.tile.alarm_control_panel,.tile.binary_sensor,.tile.siren{--tc:#ef5350}
.tile.scene,.tile.script,.tile.button,.tile.input_button{--tc:#7e57c2}.tile.sensor{--tc:#78909c}
.tile .row{display:flex;align-items:center;gap:10px;min-width:0;position:relative;z-index:1}
.tile .ic{width:42px;height:42px;flex:none;border-radius:50%;display:grid;place-items:center;
 background:rgba(127,127,127,.14);color:var(--ep-muted);transition:.25s}
.tile.on .ic{background:color-mix(in srgb,var(--tc) 24%,transparent);color:var(--tc)}
.tile.on{background:color-mix(in srgb,var(--tc) 9%,var(--ep-card));border-color:color-mix(in srgb,var(--tc) 40%,transparent);
 box-shadow:0 10px 26px -18px var(--tc)}
.tile .txt{min-width:0;flex:1}
.tile .nm{font-size:14px;font-weight:600;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.tile .st{font-size:12.5px;color:var(--ep-muted);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tile.unav{opacity:.5}
.tile.unav .act{display:none}
.tile .act{display:flex;gap:6px;position:relative;z-index:1}
.tile .act:empty{display:none}
.tile .act button{flex:1;height:34px;border-radius:12px;background:rgba(127,127,127,.14);display:grid;place-items:center}
.tile .act button:hover{background:rgba(127,127,127,.26)}
.tile .act .val{flex:1.3;display:grid;place-items:center;font-weight:600;font-size:15px}
.tile .lvl{position:absolute;left:0;bottom:0;height:4px;width:0;background:var(--tc);transition:width .3s;border-radius:0 4px 4px 0}
.tile.wide{grid-column:span 2}
.narrow .tile.wide{grid-column:1/-1}
.tile .bg{position:absolute;inset:0;background-size:cover;background-position:center;opacity:0;transition:opacity .4s}
.tile.art .bg{opacity:1}
.tile.art .bg::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.82),rgba(0,0,0,.45))}
.tile.art,.tile.art .st{color:#fff}
.tile.art .ic{background:rgba(255,255,255,.18);color:#fff}
.tile.art .act button{background:rgba(255,255,255,.16)}
.tile img.cam{width:calc(100% + 24px);margin:-12px -12px 0;aspect-ratio:16/9;object-fit:cover;background:#000;display:block}
.tile.camera{padding-top:12px}
.tile.pulse{animation:pulse .5s}
@keyframes pulse{50%{transform:scale(.95)}}
.tile.ishidden{opacity:.35}
.editbox{position:absolute;top:6px;right:6px;display:flex;gap:4px;z-index:3}
.editbox button{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--primary-background-color);
 border:1px solid var(--ep-line)}
.editbox button ha-icon{--mdc-icon-size:17px}
.editbox button.sel{background:var(--primary-color);color:var(--text-primary-color,#fff)}
.hero{display:grid;grid-template-columns:minmax(220px,1.2fr) minmax(220px,1fr);gap:var(--ep-gap);margin-bottom:6px}
.narrow .hero{grid-template-columns:1fr}
.greet,.weather{background:var(--ep-card);border:1px solid var(--ep-line);border-radius:22px;padding:18px 20px;position:relative;overflow:hidden}
.greet{background:linear-gradient(135deg,color-mix(in srgb,var(--primary-color) 26%,var(--ep-card)),var(--ep-card))}
.hello{font-size:15px;color:var(--ep-muted)}
.clock{font-size:56px;font-weight:300;line-height:1.05;letter-spacing:-1px;margin:4px 0}
.narrow .clock{font-size:44px}
.date{font-size:15px;color:var(--ep-muted);text-transform:capitalize}
.people{display:flex;gap:10px;margin-top:14px;flex-wrap:wrap}
.person{display:flex;align-items:center;gap:8px;padding:4px 12px 4px 4px;border-radius:999px;background:rgba(127,127,127,.14);
 font-size:13px;cursor:pointer}
.person .av{width:28px;height:28px;border-radius:50%;background:var(--primary-color) center/cover;display:grid;place-items:center;
 color:#fff;font-weight:600;font-size:13px;box-shadow:0 0 0 2px #4caf50}
.person.away .av{box-shadow:0 0 0 2px rgba(127,127,127,.5);filter:grayscale(.7)}
.weather{display:flex;align-items:center;gap:16px;cursor:pointer}
.weather .wic{--mdc-icon-size:64px;color:#ffca28}
.weather .wt{font-size:42px;font-weight:300;line-height:1}
.weather .wc{font-size:15px;margin-top:4px}
.weather .wd{font-size:13px;color:var(--ep-muted);margin-top:4px}
.weather .wn{position:absolute;top:10px;right:14px;font-size:12px;color:var(--ep-muted)}
.chips{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0 4px}
.chip{display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;background:var(--ep-card);
 border:1px solid var(--ep-line);font-size:14px;cursor:pointer}
.chip ha-icon{--mdc-icon-size:19px;color:var(--cc,var(--primary-color))}
.chip b{font-weight:700}
.chip .pill{margin:-4px -8px -4px 4px;padding:4px 10px}
.rooms{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:var(--ep-gap)}
.narrow .rooms{grid-template-columns:repeat(2,1fr);gap:10px}
.room{position:relative;height:138px;border-radius:20px;overflow:hidden;cursor:pointer;color:#fff;
 background:var(--rbg) center/cover,var(--rg);border:1px solid var(--ep-line);transition:transform .12s}
.room:active{transform:scale(.98)}
.room::before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.05),rgba(0,0,0,.72))}
.room>*{position:relative}
.room .rtop{position:absolute;left:14px;top:12px;display:flex;align-items:center;gap:8px;font-size:12.5px;opacity:.95}
.room .rname{position:absolute;left:14px;bottom:30px;font-size:18px;font-weight:600;right:56px;
 white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.room .rinfo{position:absolute;left:14px;bottom:10px;font-size:12.5px;opacity:.9;right:56px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.room .rbtn{position:absolute;right:10px;bottom:10px;width:40px;height:40px;border-radius:50%;
 background:rgba(255,255,255,.18);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:grid;place-items:center}
.room .rbtn.on{background:#ffb300;color:#000}
.room.ishidden{opacity:.35}
.room>.editbox{position:absolute}
.banner{position:relative;border-radius:22px;overflow:hidden;min-height:120px;padding:18px 20px;color:#fff;
 display:flex;flex-direction:column;justify-content:flex-end;background:var(--rbg) center/cover,var(--rg);margin-bottom:6px}
.banner::before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.05),rgba(0,0,0,.7))}
.banner>*{position:relative}
.banner h1{margin:0;font-size:26px;font-weight:600}
.banner .bchips{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
.banner .bchip{display:inline-flex;align-items:center;gap:6px;font-size:13px;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.18)}
.banner .bchip ha-icon{--mdc-icon-size:16px}
.empty{color:var(--ep-muted);padding:30px;text-align:center}
.toolbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px}
.toolbar input{flex:1;min-width:180px;font:inherit;padding:10px 14px;border-radius:999px;border:1px solid var(--ep-line);
 background:var(--ep-card);color:inherit;outline:none}
.toolbar .pill.sel{background:var(--primary-color);color:var(--text-primary-color,#fff)}
.list{background:var(--ep-card);border:1px solid var(--ep-line);border-radius:var(--ep-r);overflow:hidden}
.arow{display:flex;align-items:center;gap:12px;padding:10px 14px;border-top:1px solid var(--ep-line)}
.arow:first-child{border-top:0}
.arow .aic{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:rgba(127,127,127,.14);color:var(--ep-muted);flex:none}
.arow.on .aic{background:color-mix(in srgb,var(--primary-color) 22%,transparent);color:var(--primary-color)}
.arow.bad .aic{background:color-mix(in srgb,var(--error-color,#db4437) 22%,transparent);color:var(--error-color,#db4437)}
.arow .atxt{flex:1;min-width:0;cursor:pointer}
.arow .nm{font-size:14px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.arow .st{font-size:12.5px;color:var(--ep-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.arow .tag{font-size:11px;padding:2px 8px;border-radius:999px;background:var(--ep-line);color:var(--ep-muted);white-space:nowrap}
.sw{position:relative;width:44px;height:26px;flex:none}
.sw input{opacity:0;width:0;height:0;position:absolute}
.sw span{position:absolute;inset:0;border-radius:999px;background:rgba(127,127,127,.35);transition:.2s;cursor:pointer}
.sw span::after{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:.2s}
.sw input:checked+span{background:var(--primary-color)}
.sw input:checked+span::after{transform:translateX(18px)}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:var(--ep-gap)}
.narrow .cards{grid-template-columns:1fr}
.card{background:var(--ep-card);border:1px solid var(--ep-line);border-radius:var(--ep-r);padding:16px}
.card h3{margin:0 0 10px;font-size:15px;display:flex;align-items:center;gap:8px}
.card h3 .cnt{font-size:12px;font-weight:500;padding:1px 8px;border-radius:999px;background:var(--ep-line)}
.card h3.bad{color:var(--error-color,#db4437)}
.card h3.ok{color:var(--success-color,#43a047)}
.kv{display:grid;grid-template-columns:auto 1fr;gap:6px 16px;font-size:14px}
.kv div:nth-child(odd){color:var(--ep-muted)}
.badge{display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:999px;font-size:12.5px;
 background:color-mix(in srgb,#2496ed 22%,transparent);color:#2496ed;font-weight:600}
.li{display:flex;align-items:center;gap:10px;padding:7px 0;border-top:1px solid var(--ep-line);font-size:13.5px;cursor:pointer}
.li:first-of-type{border-top:0}
.li .grow{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.li .mut{color:var(--ep-muted);font-size:12px;white-space:nowrap}
details{border-top:1px solid var(--ep-line)}
details:first-of-type{border-top:0}
summary{padding:8px 0;cursor:pointer;font-size:14px;list-style:none;display:flex;gap:8px;align-items:center}
summary::-webkit-details-marker{display:none}
summary .cnt{margin-left:auto;font-size:12px;padding:1px 8px;border-radius:999px;background:var(--ep-line)}
details .li{padding-left:12px}
.toast{position:fixed;left:50%;bottom:24px;transform:translate(-50%,80px);background:var(--primary-text-color);
 color:var(--primary-background-color);padding:10px 18px;border-radius:12px;font-size:14px;transition:transform .25s;z-index:10;pointer-events:none}
.toast.show{transform:translate(-50%,0)}
details.offline{border:0;margin:22px 0 8px}
details.offline>summary.sechd{padding:0;cursor:pointer}
details.offline .grid{margin-top:4px}
.ver{color:var(--ep-muted);font-size:12px;text-align:center;margin-top:30px}
`;

class EvPaneliPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._tab = sessionStorage.getItem("ev_paneli_tab") || "home";
    this._edit = false;
    this._tiles = [];
    this._updaters = [];
    this._autoFilter = "all";
    this._autoSearch = "";
    this._sys = null;
    this._issues = null;
  }

  /* ---------- Home Assistant'ın verdiği özellikler ---------- */
  set hass(h) {
    const old = this._hass;
    this._hass = h;
    if (!this._booted) { this._booted = true; this._boot(); return; }
    if (!this._settings) return;
    if (!old || old.entities !== h.entities || old.devices !== h.devices || old.areas !== h.areas
        || old.language !== h.language || Object.keys(old.states).length !== Object.keys(h.states).length) {
      this._scheduleRebuild();
    } else {
      this._refresh();
    }
  }
  get hass() { return this._hass; }
  set narrow(n) { this._narrow = !!n; this._wrap?.classList.toggle("narrow", this._narrow); }
  set panel(p) { this._panel = p; if (this._titleEl) setText(this._titleEl, p?.title || "Ev Paneli"); }
  set route(_r) {}

  connectedCallback() {
    this._clock = setInterval(() => this._tick(), 10000);
    this._camTimer = setInterval(() => this._refreshCameras(), 10000);
  }
  disconnectedCallback() {
    clearInterval(this._clock);
    clearInterval(this._camTimer);
  }

  _t(k) {
    const lang = (this._hass?.language || "tr").startsWith("tr") ? "tr" : "en";
    return STR[lang][k] ?? STR.tr[k] ?? k;
  }
  get _lang() { return this._hass?.language || "tr"; }

  /* ---------- açılış ---------- */
  async _boot() {
    const sr = this.shadowRoot;
    sr.innerHTML = `<style>${CSS}</style>
      <div class="wrap">
        <div class="top">
          <button class="menu" title="Menu">${icon("mdi:menu")}</button>
          <div class="title"></div>
          <nav class="tabs"></nav>
          <button class="iconbtn edit" title="">${icon("mdi:pencil")}</button>
        </div>
        <div class="settings" hidden></div>
        <main></main>
        <div class="toast"></div>
      </div>`;
    this._wrap = sr.querySelector(".wrap");
    this._wrap.classList.toggle("narrow", !!this._narrow);
    this._titleEl = sr.querySelector(".title");
    setText(this._titleEl, this._panel?.title || "Ev Paneli");
    this._tabsEl = sr.querySelector(".tabs");
    this._main = sr.querySelector("main");
    this._setBox = sr.querySelector(".settings");
    this._toastEl = sr.querySelector(".toast");
    sr.querySelector(".menu").addEventListener("click", () =>
      this.dispatchEvent(new CustomEvent("hass-toggle-menu", { bubbles: true, composed: true })));
    const editBtn = sr.querySelector(".edit");
    editBtn.title = this._t("edit");
    editBtn.addEventListener("click", () => {
      this._edit = !this._edit;
      editBtn.classList.toggle("sel", this._edit);
      editBtn.innerHTML = icon(this._edit ? "mdi:check" : "mdi:pencil");
      editBtn.title = this._t(this._edit ? "done" : "edit");
      this._rebuild();
    });
    this._settings = await this._loadSettings();
    this._rebuild();
    if (this._hass.user?.is_admin) this._loadSystem();
  }

  async _loadSettings() {
    const def = { hidden: [], favorites: [], hidden_areas: [], weather: null, hide_unavailable: true };
    try {
      const r = await this._hass.callWS({ type: "ev_paneli/settings/get" });
      this._backend = true;
      return { ...def, ...(r.settings || {}) };
    } catch (_e) {
      this._backend = false;
      try { return { ...def, ...JSON.parse(localStorage.getItem("ev_paneli_settings") || "{}") }; } catch (_) { return def; }
    }
  }

  async _saveSettings() {
    if (this._backend && this._hass.user?.is_admin) {
      try { await this._hass.callWS({ type: "ev_paneli/settings/set", settings: this._settings }); return; }
      catch (e) { console.warn("ev-paneli: ayarlar sunucuya kaydedilemedi", e); }
    }
    localStorage.setItem("ev_paneli_settings", JSON.stringify(this._settings));
  }

  async _loadSystem() {
    const h = this._hass;
    try { this._sys = await h.callWS({ type: "ev_paneli/system" }); } catch (_e) { this._sys = null; }
    try { this._issues = (await h.callWS({ type: "repairs/list_issues" })).issues.filter((i) => !i.ignored); }
    catch (_e) { this._issues = null; }
    if (this._tab === "system") this._render();
  }

  _scheduleRebuild() {
    if (this._rebuildTimer) return;
    this._rebuildTimer = setTimeout(() => { this._rebuildTimer = null; this._rebuild(); }, 400);
  }

  /* ---------- otomatik keşif ---------- */
  _discover() {
    const h = this._hass;
    const reg = h.entities || {}, devs = h.devices || {}, floors = h.floors || {};
    const areas = Object.values(h.areas || {}).sort((a, b) => {
      const fa = floors[a.floor_id]?.level ?? 999, fb = floors[b.floor_id]?.level ?? 999;
      return fa - fb || a.name.localeCompare(b.name, this._lang);
    });
    const mkRoom = (a) => ({
      id: a.area_id, name: a.name, icon: a.icon || "mdi:texture-box", picture: a.picture || null,
      groups: {}, ids: [], tempId: a.temperature_entity_id || null, humId: a.humidity_entity_id || null,
    });
    const rooms = new Map(areas.map((a) => [a.area_id, mkRoom(a)]));
    const other = mkRoom({ area_id: "_other", name: this._t("other"), icon: "mdi:dots-horizontal-circle-outline" });
    const m = { rooms: [], other, groups: {}, automations: [], scripts: [], updates: [], weather: [], persons: [],
      unavailable: [], containers: [], total: 0, areaOf: {} };

    for (const id of Object.keys(h.states)) {
      const st = h.states[id], e = reg[id], d = domainOf(id);
      if (st.state === "unavailable") m.unavailable.push(id);
      if (d === "automation") { m.automations.push(id); continue; }
      if (d === "update") { m.updates.push(id); continue; }
      if (d === "weather") { m.weather.push(id); continue; }
      if (d === "person") { m.persons.push(id); continue; }
      if (d === "script") m.scripts.push(id);
      if (e && DOCKER_PLATFORMS.has(e.platform)) m.containers.push(id);
      if (e && (e.hidden || e.entity_category)) continue;
      const g = groupOf(d, st);
      if (!g) continue;
      const areaId = e?.area_id || (e?.device_id ? devs[e.device_id]?.area_id : null);
      const room = (areaId && rooms.get(areaId)) || other;
      (room.groups[g] ||= []).push(id);
      room.ids.push(id);
      (m.groups[g] ||= []).push(id);
      m.areaOf[id] = room;
      m.total++;
      if (g === "sensors") {
        const dc = st.attributes.device_class;
        if (dc === "temperature" && !room.tempId) room.tempId = id;
        if (dc === "humidity" && !room.humId) room.humId = id;
      }
    }
    const byName = (a, b) => this._name(a).localeCompare(this._name(b), this._lang);
    for (const r of [...rooms.values(), other]) for (const g of Object.keys(r.groups)) r.groups[g].sort(byName);
    for (const g of Object.keys(m.groups)) m.groups[g].sort(byName);
    m.automations.sort(byName);
    m.scripts.sort(byName);
    m.rooms = [...rooms.values()].filter((r) => r.ids.length);
    m.areaCount = areas.length;
    return m;
  }

  _name(id) { return this._hass.states[id]?.attributes.friendly_name || id; }

  _shortName(id, areaName) {
    let n = this._name(id);
    if (areaName) {
      const a = areaName.toLocaleLowerCase(this._lang), l = n.toLocaleLowerCase(this._lang);
      if (l.startsWith(a + " ") && n.length > a.length + 2) {
        n = n.slice(a.length + 1);
        n = n.charAt(0).toLocaleUpperCase(this._lang) + n.slice(1);
      }
    }
    return n;
  }

  _vis(ids) {
    const s = this._settings, h = this._hass;
    if (this._edit) return ids;
    return ids.filter((id) => !s.hidden.includes(id) && !(s.hide_unavailable && h.states[id]?.state === "unavailable"));
  }

  _visRooms() {
    return this._model.rooms.filter((r) => this._edit || !this._settings.hidden_areas.includes(r.id));
  }

  /* ---------- çizim ---------- */
  _rebuild() {
    if (!this._settings || !this._main) return;
    this._model = this._discover();
    this._renderTabs();
    this._renderSettings();
    this._render();
  }

  _tabList() {
    const m = this._model, tabs = [{ key: "home", label: this._t("home"), icon: "mdi:home" }];
    for (const r of this._visRooms()) tabs.push({ key: "area:" + r.id, label: r.name, icon: r.icon });
    if (m.other.ids.length) tabs.push({ key: "area:_other", label: m.other.name, icon: m.other.icon });
    if ((m.groups.media || []).length || (m.groups.cameras || []).length)
      tabs.push({ key: "media", label: this._t("media"), icon: "mdi:play-box-multiple" });
    tabs.push({ key: "automations", label: this._t("automations"), icon: "mdi:robot" });
    if (this._hass.user?.is_admin) tabs.push({ key: "system", label: this._t("system"), icon: "mdi:heart-pulse" });
    return tabs;
  }

  _renderTabs() {
    const tabs = this._tabList();
    if (!tabs.some((t) => t.key === this._tab)) this._tab = "home";
    this._tabsEl.innerHTML = "";
    for (const t of tabs) {
      const b = mk("button", "tab" + (t.key === this._tab ? " sel" : ""), `${icon(t.icon)}<span></span>`);
      b.querySelector("span").textContent = t.label;
      b.addEventListener("click", () => this._go(t.key));
      this._tabsEl.appendChild(b);
    }
  }

  _go(key) {
    this._tab = key;
    sessionStorage.setItem("ev_paneli_tab", key);
    for (const b of this._tabsEl.children) b.classList.remove("sel");
    const idx = this._tabList().findIndex((t) => t.key === key);
    const btn = this._tabsEl.children[idx];
    if (btn) { btn.classList.add("sel"); btn.scrollIntoView({ block: "nearest", inline: "nearest" }); }
    this._render();
    this._main.scrollTop = 0;
  }

  _render() {
    this._tiles = [];
    this._updaters = [];
    const main = this._main;
    main.innerHTML = "";
    const tab = this._tab;
    if (tab === "home") this._renderHome(main);
    else if (tab.startsWith("area:")) {
      const id = tab.slice(5);
      const room = id === "_other" ? this._model.other : this._model.rooms.find((r) => r.id === id);
      if (room) this._renderRoom(main, room); else this._renderHome(main);
    } else if (tab === "media") this._renderMedia(main);
    else if (tab === "automations") this._renderAutomations(main);
    else if (tab === "system") this._renderSystem(main);
    main.appendChild(mk("div", "ver", `Ev Paneli ${VERSION}`));
    this._refresh(true);
  }

  _refresh(force) {
    for (const u of this._tiles) u(force);
    for (const u of this._updaters) u(force);
  }

  _toast(msg) {
    setText(this._toastEl, msg);
    this._toastEl.classList.add("show");
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => this._toastEl.classList.remove("show"), 2500);
  }

  _moreInfo(entityId) {
    this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
  }

  _navigate(path) {
    history.pushState(null, "", path);
    window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
  }

  async _call(domain, service, data) {
    try { await this._hass.callService(domain, service, data); return true; }
    catch (e) { this._toast(`${this._t("failed")}: ${e.message || e.code || e}`); return false; }
  }

  /* ---------- ayarlar (düzenleme modu) ---------- */
  _renderSettings() {
    const box = this._setBox;
    box.hidden = !this._edit;
    if (!this._edit) { box.innerHTML = ""; return; }
    const s = this._settings, m = this._model;
    box.innerHTML = `<div class="setcard">
      <label>${esc(this._t("weather"))} <select class="wx"></select></label>
      <label><input type="checkbox" class="hu"> ${esc(this._t("hide_unavailable"))}</label>
      <button class="pill reset">${icon("mdi:eye-refresh")}<span>${esc(this._t("reset_hidden"))} (${s.hidden.length + s.hidden_areas.length})</span></button>
      <button class="pill rescan">${icon("mdi:radar")}<span>${esc(this._t("rescan"))}</span></button>
      <div class="hint"></div></div>`;
    const sel = box.querySelector(".wx");
    const opts = [["", this._t("auto")], ...m.weather.map((id) => [id, this._name(id)])];
    for (const [v, l] of opts) {
      const o = mk("option");
      o.value = v; o.textContent = l;
      if ((s.weather || "") === v) o.selected = true;
      sel.appendChild(o);
    }
    sel.addEventListener("change", () => { s.weather = sel.value || null; this._saveSettings(); this._render(); });
    const hu = box.querySelector(".hu");
    hu.checked = !!s.hide_unavailable;
    hu.addEventListener("change", () => { s.hide_unavailable = hu.checked; this._saveSettings(); this._rebuild(); });
    box.querySelector(".reset").addEventListener("click", () => {
      s.hidden = []; s.hidden_areas = []; this._saveSettings(); this._rebuild();
    });
    box.querySelector(".rescan").addEventListener("click", () => { this._rebuild(); this._loadSystem(); });
    setText(box.querySelector(".hint"),
      `${this._t("discovered")}: ${m.total} ${this._t("entities")}, ${m.rooms.length} ${this._t("areas")}, ` +
      `${m.automations.length} ${this._t("automations_lc")}. ` +
      `${this._t(this._backend && this._hass.user?.is_admin ? "saved_server" : "saved_local")} ${this._t("edit_hint")}`);
  }

  _addEditButtons(t, id) {
    const s = this._settings;
    const fav = s.favorites.includes(id), hid = s.hidden.includes(id);
    if (hid) t.classList.add("ishidden");
    const box = mk("div", "editbox",
      `<button class="fav${fav ? " sel" : ""}">${icon(fav ? "mdi:star" : "mdi:star-outline")}</button>` +
      `<button class="hid${hid ? " sel" : ""}">${icon(hid ? "mdi:eye-off" : "mdi:eye")}</button>`);
    box.addEventListener("pointerdown", (e) => e.stopPropagation());
    box.addEventListener("click", (e) => {
      e.stopPropagation();
      const b = e.target.closest("button");
      if (!b) return;
      const list = b.classList.contains("fav") ? s.favorites : s.hidden;
      const i = list.indexOf(id);
      if (i >= 0) list.splice(i, 1); else list.push(id);
      this._saveSettings();
      this._render();
      this._renderSettings();
    });
    t.appendChild(box);
  }

  /* ---------- kutucuk (tile) ---------- */
  _tile(id, ctx = {}) {
    const d = domainOf(id);
    const wide = d === "media_player" || d === "camera";
    const t = mk("div", `tile ${d}${wide ? " wide" : ""}`,
      `<div class="bg"></div><div class="row"><div class="ic"></div><div class="txt"><div class="nm"></div><div class="st"></div></div></div><div class="act"></div><div class="lvl"></div>`);
    t.tabIndex = 0;
    t.setAttribute("role", "button");
    const ic = t.querySelector(".ic"), nm = t.querySelector(".nm"), stEl = t.querySelector(".st");
    const act = t.querySelector(".act"), lvl = t.querySelector(".lvl"), bg = t.querySelector(".bg");
    const useState = !!customElements.get("ha-state-icon");
    const iconEl = document.createElement(useState ? "ha-state-icon" : "ha-icon");
    ic.appendChild(iconEl);
    let img = null;
    if (d === "camera") {
      img = mk("img", "cam");
      img.dataset.entity = id;
      img.alt = "";
      img.loading = "lazy";
      t.insertBefore(img, t.firstChild);
    }
    this._buildActions(d, id, act);
    if (this._edit) this._addEditButtons(t, id);
    this._bindTap(t, id, d);
    let last;
    const update = (force) => {
      const h = this._hass, st = h.states[id];
      if (!st) return;
      if (st === last && !force) return;
      last = st;
      const active = isActive(st);
      t.classList.toggle("on", active);
      t.classList.toggle("unav", UNAV.has(st.state) && d !== "scene" && d !== "button" && d !== "input_button");
      setText(nm, this._shortName(id, ctx.areaName));
      setText(stEl, this._stateText(st));
      if (useState) { iconEl.hass = h; iconEl.stateObj = st; }
      else iconEl.icon = st.attributes.icon || DOMAIN_ICONS[d] || "mdi:circle-outline";
      if (d === "light") {
        const rgb = st.attributes.rgb_color;
        t.style.setProperty("--tc", active && rgb ? `rgb(${rgb.join(",")})` : "");
        const b = st.attributes.brightness;
        lvl.style.width = active ? (b != null ? Math.round(b / 2.55) : 100) + "%" : "0";
      } else if (d === "cover" && st.attributes.current_position != null) {
        lvl.style.width = st.attributes.current_position + "%";
      }
      if (d === "media_player") {
        const pic = st.attributes.entity_picture;
        const show = !!(pic && active);
        bg.style.backgroundImage = show ? cssUrl(pic) : "";
        t.classList.toggle("art", show);
      }
      if (img && !img.src) this._camSrc(img, st);
      this._updateActions(d, st, act);
    };
    this._tiles.push(update);
    return t;
  }

  _camSrc(img, st) {
    const pic = st?.attributes.entity_picture;
    if (!pic || UNAV.has(st.state)) return;
    img.src = pic + (pic.includes("?") ? "&" : "?") + "_t=" + Date.now();
  }

  _refreshCameras() {
    if (!this.shadowRoot || document.hidden) return;
    for (const img of this.shadowRoot.querySelectorAll("img.cam")) this._camSrc(img, this._hass?.states[img.dataset.entity]);
  }

  _stateText(st) {
    const h = this._hass, d = domainOf(st.entity_id), a = st.attributes;
    const fmt = h.formatEntityState ? h.formatEntityState(st) : st.state;
    if (UNAV.has(st.state) && !["scene", "button", "input_button"].includes(d)) return fmt;
    switch (d) {
      case "light":
        return st.state === "on" && a.brightness != null ? `%${Math.round(a.brightness / 2.55)}` : fmt;
      case "climate": case "water_heater": {
        const p = [];
        if (a.current_temperature != null) p.push(`${a.current_temperature}°`);
        p.push(a.hvac_action && h.formatEntityAttributeValue ? h.formatEntityAttributeValue(st, "hvac_action") : fmt);
        return p.join(" · ");
      }
      case "media_player": {
        const title = [a.media_title, a.media_artist || a.media_series_title || a.app_name].filter(Boolean).join(" — ");
        return title || fmt;
      }
      case "vacuum": case "lawn_mower":
        return a.battery_level != null ? `${fmt} · %${a.battery_level}` : fmt;
      case "cover":
        return a.current_position != null && st.state === "open" ? `${fmt} · %${a.current_position}` : fmt;
      case "script":
        return a.last_triggered ? relTime(a.last_triggered, this._lang) : "";
      case "scene": case "button": case "input_button":
        return st.state && !isNaN(Date.parse(st.state)) ? relTime(st.state, this._lang) : "";
      default:
        return fmt;
    }
  }

  _buildActions(d, id, act) {
    const B = (ic, svc, extra = "") => `<button data-svc="${svc}" ${extra}>${icon(ic)}</button>`;
    switch (d) {
      case "climate": case "water_heater":
        act.innerHTML = B("mdi:minus", "temp", 'data-dir="-1"') + `<div class="val"></div>` + B("mdi:plus", "temp", 'data-dir="1"');
        break;
      case "media_player":
        act.innerHTML = B("mdi:skip-previous", "media_player.media_previous_track") +
          B("mdi:play-pause", "media_player.media_play_pause") + B("mdi:skip-next", "media_player.media_next_track") +
          B("mdi:volume-minus", "media_player.volume_down") + B("mdi:volume-plus", "media_player.volume_up");
        break;
      case "cover":
        act.innerHTML = B("mdi:arrow-up", "cover.open_cover") + B("mdi:stop", "cover.stop_cover") + B("mdi:arrow-down", "cover.close_cover");
        break;
      case "valve":
        act.innerHTML = B("mdi:valve-open", "valve.open_valve") + B("mdi:valve-closed", "valve.close_valve");
        break;
      case "vacuum":
        act.innerHTML = B("mdi:play", "vacuum.start") + B("mdi:pause", "vacuum.pause") + B("mdi:home-import-outline", "vacuum.return_to_base");
        break;
      case "lawn_mower":
        act.innerHTML = B("mdi:play", "lawn_mower.start_mowing") + B("mdi:pause", "lawn_mower.pause") + B("mdi:home-import-outline", "lawn_mower.dock");
        break;
      default:
        return;
    }
    act.addEventListener("pointerdown", (e) => e.stopPropagation());
    act.addEventListener("click", (e) => {
      e.stopPropagation();
      const b = e.target.closest("button");
      if (!b) return;
      const svc = b.dataset.svc;
      if (svc === "temp") {
        const st = this._hass.states[id], a = st.attributes;
        if (a.temperature == null) return this._moreInfo(id);
        const step = a.target_temp_step || (a.temperature_unit === "°F" ? 1 : 0.5);
        let v = Math.round((a.temperature + step * Number(b.dataset.dir)) / step) * step;
        v = Math.min(a.max_temp ?? 99, Math.max(a.min_temp ?? 0, Number(v.toFixed(1))));
        this._call(d, "set_temperature", { entity_id: id, temperature: v });
        return;
      }
      const [dom, srv] = svc.split(".");
      this._call(dom, srv, { entity_id: id });
    });
  }

  _updateActions(d, st, act) {
    if (d === "climate" || d === "water_heater") {
      const v = act.querySelector(".val");
      if (v) setText(v, st.attributes.temperature != null ? `${st.attributes.temperature}°` : "—");
    } else if (d === "media_player") {
      const b = act.querySelector('[data-svc="media_player.media_play_pause"] ha-icon');
      if (b) b.icon = st.state === "playing" ? "mdi:pause" : "mdi:play";
    }
  }

  _bindTap(t, id, d) {
    let timer = null, long = false, sx = 0, sy = 0;
    const cancel = () => clearTimeout(timer);
    t.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      long = false; sx = e.clientX; sy = e.clientY;
      timer = setTimeout(() => { long = true; this._moreInfo(id); }, 550);
    });
    t.addEventListener("pointermove", (e) => { if (Math.abs(e.clientX - sx) > 10 || Math.abs(e.clientY - sy) > 10) cancel(); });
    for (const ev of ["pointerup", "pointerleave", "pointercancel"]) t.addEventListener(ev, cancel);
    t.addEventListener("contextmenu", (e) => { e.preventDefault(); cancel(); this._moreInfo(id); });
    t.addEventListener("click", () => {
      if (long) { long = false; return; }
      if (this._edit) return;
      this._tap(t, id, d);
    });
    t.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this._tap(t, id, d); } });
  }

  async _tap(t, id, d) {
    const st = this._hass.states[id];
    if (!st) return;
    const pulse = () => { t.classList.remove("pulse"); void t.offsetWidth; t.classList.add("pulse"); };
    if (UNAV.has(st.state) && !["scene", "script", "button", "input_button"].includes(d)) return this._moreInfo(id);
    if (TOGGLE_DOMAINS.has(d)) { pulse(); return this._call(d, "toggle", { entity_id: id }); }
    if (d === "scene") { pulse(); if (await this._call("scene", "turn_on", { entity_id: id })) this._toast(`${this._name(id)} ✓`); return; }
    if (d === "script") { pulse(); if (await this._call("script", "turn_on", { entity_id: id })) this._toast(`${this._name(id)}: ${this._t("run_ok")}`); return; }
    if (d === "button" || d === "input_button") { pulse(); if (await this._call(d, "press", { entity_id: id })) this._toast(`${this._name(id)} ✓`); return; }
    this._moreInfo(id);
  }

  _confirmBtn(label, ic, fn) {
    const b = mk("button", "pill", `${icon(ic)}<span></span>`);
    const sp = b.querySelector("span");
    sp.textContent = label;
    b.addEventListener("pointerdown", (e) => e.stopPropagation());
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!b._armed) {
        b._armed = true; b.classList.add("armed"); sp.textContent = this._t("sure");
        clearTimeout(b._tm);
        b._tm = setTimeout(() => { b._armed = false; b.classList.remove("armed"); sp.textContent = b._label || label; }, 3500);
        return;
      }
      clearTimeout(b._tm);
      b._armed = false; b.classList.remove("armed"); sp.textContent = b._label || label;
      fn();
    });
    b._setLabel = (l) => { b._label = l; if (!b._armed) sp.textContent = l; };
    return b;
  }

  _section(parent, title, ic, ids, opts = {}) {
    if (!ids.length) return null;
    const sec = mk("section", "sec");
    const hd = mk("div", "sechd", `${icon(ic)}<h2></h2><span class="cnt">${ids.length}</span><span class="sp"></span>`);
    hd.querySelector("h2").textContent = title;
    if (opts.action) hd.appendChild(opts.action);
    const grid = mk("div", "grid");
    for (const id of ids) grid.appendChild(this._tile(id, { areaName: opts.areaName }));
    sec.append(hd, grid);
    parent.appendChild(sec);
    return sec;
  }

  _lightsAction(ids) {
    if (!ids.length) return null;
    const anyOn = () => ids.some((id) => this._hass.states[id]?.state === "on");
    const b = this._confirmBtn(this._t("all_off"), "mdi:lightbulb-group-off", () =>
      this._call("light", anyOn() ? "turn_off" : "turn_on", { entity_id: ids }));
    this._updaters.push(() => b._setLabel(this._t(anyOn() ? "all_off" : "all_on")));
    return b;
  }

  /* ---------- Ana sayfa ---------- */
  _weatherId() {
    const h = this._hass, w = this._model.weather, s = this._settings.weather;
    if (s && h.states[s]) return s;
    const ok = w.filter((id) => !UNAV.has(h.states[id].state));
    return ok.find((id) => /(^|_|\.)(home|ev|forecast_home)$/.test(id)) || ok.find((id) => !/hourly|saatlik/.test(id)) || ok[0] || null;
  }

  _tick() {
    const sr = this.shadowRoot;
    if (!sr || !this._hass) return;
    const now = new Date(), hr = now.getHours();
    setText(sr.querySelector(".hello"), this._t(hr < 5 ? "night" : hr < 12 ? "morning" : hr < 18 ? "day" : hr < 22 ? "evening" : "night") +
      (this._hass.user?.name ? `, ${this._hass.user.name.split(" ")[0]}` : ""));
    setText(sr.querySelector(".clock"), now.toLocaleTimeString(this._lang, { hour: "2-digit", minute: "2-digit" }));
    setText(sr.querySelector(".date"), now.toLocaleDateString(this._lang, { weekday: "long", day: "numeric", month: "long" }));
  }

  _renderHome(main) {
    const h = this._hass, m = this._model, s = this._settings;
    const hero = mk("section", "hero",
      `<div class="greet"><div class="hello"></div><div class="clock"></div><div class="date"></div><div class="people"></div></div>
       <div class="weather"></div>`);
    main.appendChild(hero);
    this._tick();

    // kişiler
    const people = hero.querySelector(".people");
    for (const pid of m.persons) {
      const p = mk("div", "person", `<div class="av"></div><span></span>`);
      const av = p.querySelector(".av");
      p.addEventListener("click", () => this._moreInfo(pid));
      people.appendChild(p);
      this._updaters.push(() => {
        const st = h.states[pid] && this._hass.states[pid];
        if (!st) return;
        const pic = st.attributes.entity_picture;
        av.style.backgroundImage = pic ? cssUrl(pic) : "";
        setText(av, pic ? "" : (st.attributes.friendly_name || "?").charAt(0));
        setText(p.querySelector("span"), `${(st.attributes.friendly_name || "").split(" ")[0]} · ${this._hass.formatEntityState ? this._hass.formatEntityState(st) : st.state}`);
        p.classList.toggle("away", st.state !== "home");
      });
    }

    // hava durumu
    const wbox = hero.querySelector(".weather");
    const wid = this._weatherId();
    if (!wid) wbox.remove();
    else {
      wbox.innerHTML = `<ha-icon class="wic"></ha-icon><div><div class="wt"></div><div class="wc"></div><div class="wd"></div></div><div class="wn"></div>`;
      wbox.addEventListener("click", () => this._moreInfo(wid));
      this._updaters.push(() => {
        const st = this._hass.states[wid];
        if (!st) return;
        const a = st.attributes;
        wbox.querySelector(".wic").icon = WX_ICONS[st.state] || "mdi:weather-partly-cloudy";
        setText(wbox.querySelector(".wt"), a.temperature != null ? `${Math.round(a.temperature)}${a.temperature_unit || "°"}` : "—");
        setText(wbox.querySelector(".wc"), this._hass.formatEntityState ? this._hass.formatEntityState(st) : st.state);
        const extra = [];
        if (a.humidity != null) extra.push(`${this._t("humidity")} %${Math.round(a.humidity)}`);
        if (a.wind_speed != null) extra.push(`${Math.round(a.wind_speed)} ${a.wind_speed_unit || ""}`.trim());
        setText(wbox.querySelector(".wd"), extra.join(" · "));
        setText(wbox.querySelector(".wn"), a.friendly_name || "");
      });
    }

    // durum çipleri
    const chips = mk("div", "chips");
    main.appendChild(chips);
    const lights = this._vis(m.groups.lights || []);
    const openings = (m.groups.security || []).filter((id) => OPENING_CLASSES.has(h.states[id]?.attributes.device_class));
    const medias = m.groups.media || [];
    const vacs = m.groups.vacuums || [];
    const chip = (ic, color, onClick) => {
      const c = mk("div", "chip", `${icon(ic)}<span><b></b> <span class="l"></span></span>`);
      c.style.setProperty("--cc", color);
      if (onClick) c.addEventListener("click", onClick);
      chips.appendChild(c);
      return c;
    };
    const cLights = chip("mdi:lightbulb-on", "#ffb300", () => this._go("home"));
    const offBtn = this._confirmBtn(this._t("all_off"), "mdi:power", () => {
      const on = lights.filter((id) => this._hass.states[id]?.state === "on");
      if (on.length) this._call("light", "turn_off", { entity_id: on });
    });
    cLights.appendChild(offBtn);
    const cOpen = chip("mdi:door-open", "#ef5350", null);
    const cMedia = chip("mdi:play-circle", "#ab47bc", () => this._go("media"));
    const cVac = chip("mdi:robot-vacuum", "#66bb6a", null);
    const admin = h.user?.is_admin;
    const cUnav = admin ? chip("mdi:lan-disconnect", "var(--warning-color,#ffa600)", () => this._go("system")) : null;
    const cUpd = admin ? chip("mdi:package-up", "#2196f3", () => this._go("system")) : null;
    const cOk = chip("mdi:check-circle", "var(--success-color,#43a047)", null);
    const setChip = (c, n, label) => {
      if (!c) return false;
      c.hidden = !n;
      setText(c.querySelector("b"), String(n));
      setText(c.querySelector(".l"), label);
      return !!n;
    };
    this._updaters.push(() => {
      const st = this._hass.states;
      let any = false;
      any = setChip(cLights, lights.filter((id) => st[id]?.state === "on").length, this._t("lights_on")) || any;
      any = setChip(cOpen, openings.filter((id) => st[id]?.state === "on").length, this._t("openings")) || any;
      any = setChip(cMedia, medias.filter((id) => st[id]?.state === "playing").length, this._t("playing")) || any;
      any = setChip(cVac, vacs.filter((id) => ["cleaning", "mowing"].includes(st[id]?.state)).length, this._t("cleaning")) || any;
      if (admin) {
        setChip(cUnav, m.unavailable.filter((id) => st[id]?.state === "unavailable").length, this._t("unavailable_n"));
        setChip(cUpd, m.updates.filter((id) => st[id]?.state === "on").length, this._t("updates_n"));
      }
      cOk.hidden = any;
      setText(cOk.querySelector(".l"), this._t("all_good"));
      setText(cOk.querySelector("b"), "");
    });

    // favoriler
    const favs = s.favorites.filter((id) => h.states[id]);
    this._section(main, this._t("favorites"), "mdi:star", favs);

    // odalar
    const rooms = this._visRooms();
    if (rooms.length) {
      const sec = mk("section", "sec", `<div class="sechd">${icon("mdi:floor-plan")}<h2></h2><span class="cnt">${rooms.length}</span></div>`);
      sec.querySelector("h2").textContent = this._t("rooms");
      const grid = mk("div", "rooms");
      for (const r of rooms) grid.appendChild(this._roomCard(r));
      sec.appendChild(grid);
      main.appendChild(sec);
    }

    // şu an oynatılan medya
    const playSec = mk("section", "sec");
    main.appendChild(playSec);
    let playKey = null;
    this._updaters.push(() => {
      const playing = this._vis(medias).filter((id) => this._hass.states[id]?.state === "playing");
      const key = playing.join(",");
      if (key === playKey) return;
      playKey = key;
      // eski kutucukların güncelleyicilerini bırak
      if (playSec._tiles) this._tiles = this._tiles.filter((u) => !playSec._tiles.includes(u));
      playSec.innerHTML = "";
      if (!playing.length) return;
      const before = this._tiles.length;
      const tmp = mk("div");
      this._section(tmp, this._t("active_media"), "mdi:play-circle", playing);
      playSec.append(...tmp.firstChild.childNodes);
      playSec._tiles = this._tiles.slice(before);
      for (const u of playSec._tiles) u(true);
    });

    // hızlı eylemler: alanı olmayan sahneler ve betikler
    const quick = this._vis((m.other.groups.scenes || []).filter((id) => /^(scene|script)\./.test(id) && !favs.includes(id)));
    if (quick.length) {
      const more = mk("button", "pill", `${icon("mdi:arrow-right")}<span></span>`);
      setText(more.querySelector("span"), `${this._t("see_all")} (${quick.length})`);
      more.addEventListener("click", () => this._go("automations"));
      this._section(main, this._t("quick"), "mdi:lightning-bolt", quick.slice(0, 12), { action: quick.length > 12 ? more : null });
    }
  }

  _roomBg(r) {
    let hsh = 0;
    for (const c of r.name) hsh = (hsh * 31 + c.charCodeAt(0)) % 360;
    return `linear-gradient(135deg,hsl(${hsh},45%,38%),hsl(${(hsh + 40) % 360},50%,22%))`;
  }

  _roomCard(r) {
    const c = mk("div", "room",
      `<div class="rtop">${icon(r.icon)}<span class="rclim"></span></div><div class="rname"></div><div class="rinfo"></div><button class="rbtn">${icon("mdi:lightbulb-outline")}</button>`);
    c.style.setProperty("--rg", this._roomBg(r));
    c.style.setProperty("--rbg", r.picture ? cssUrl(r.picture) : "none");
    setText(c.querySelector(".rname"), r.name);
    c.addEventListener("click", () => this._go("area:" + r.id));
    const lights = this._vis(r.groups.lights || []);
    const btn = c.querySelector(".rbtn");
    if (!lights.length) btn.remove();
    else btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const on = lights.some((id) => this._hass.states[id]?.state === "on");
      this._call("light", on ? "turn_off" : "turn_on", { entity_id: lights });
    });
    if (this._edit) {
      const hid = this._settings.hidden_areas.includes(r.id);
      if (hid) c.classList.add("ishidden");
      const box = mk("div", "editbox", `<button class="${hid ? "sel" : ""}">${icon(hid ? "mdi:eye-off" : "mdi:eye")}</button>`);
      box.addEventListener("click", (e) => {
        e.stopPropagation();
        const l = this._settings.hidden_areas, i = l.indexOf(r.id);
        if (i >= 0) l.splice(i, 1); else l.push(r.id);
        this._saveSettings();
        this._rebuild();
      });
      c.appendChild(box);
    }
    const offIds = r.ids.filter((id) => !this._settings.hidden.includes(id) && groupOf(domainOf(id), this._hass.states[id]) !== "sensors");
    const active = this._vis(r.ids).filter((id) => !["sensors", "security", "scenes", "cameras"].includes(groupOf(domainOf(id), this._hass.states[id])));
    this._updaters.push(() => {
      const st = this._hass.states;
      const clim = [];
      if (r.tempId && st[r.tempId] && !UNAV.has(st[r.tempId].state)) clim.push(`${Number(st[r.tempId].state).toFixed(1)}°`);
      if (r.humId && st[r.humId] && !UNAV.has(st[r.humId].state)) clim.push(`%${Math.round(Number(st[r.humId].state))}`);
      setText(c.querySelector(".rclim"), clim.join(" · "));
      const lon = lights.filter((id) => st[id]?.state === "on").length;
      const aon = active.filter((id) => isActive(st[id])).length;
      const parts = [];
      if (lon) parts.push(`${lon} ${this._t("lights_on")}`);
      if (aon - lon > 0) parts.push(`${aon - lon} ${this._t("devices_on")}`);
      const off = offIds.filter((id) => st[id]?.state === "unavailable").length;
      if (off) parts.push(`${off} ${this._t("offline_n")}`);
      setText(c.querySelector(".rinfo"), parts.join(" · ") || `${r.ids.length} ${this._t("entities")}`);
      if (btn.isConnected) {
        btn.classList.toggle("on", !!lon);
        btn.querySelector("ha-icon").icon = lon ? "mdi:lightbulb-on" : "mdi:lightbulb-outline";
      }
    });
    return c;
  }

  /* ---------- Oda sekmesi ---------- */
  _renderRoom(main, r) {
    const banner = mk("div", "banner", `<h1></h1><div class="bchips"></div>`);
    banner.style.setProperty("--rg", this._roomBg(r));
    banner.style.setProperty("--rbg", r.picture ? cssUrl(r.picture) : "none");
    setText(banner.querySelector("h1"), r.name);
    main.appendChild(banner);
    const bchips = banner.querySelector(".bchips");
    const sensorIds = (r.groups.sensors || []).filter((id) => ["temperature", "humidity"].includes(this._hass.states[id]?.attributes.device_class)).slice(0, 4);
    this._updaters.push(() => {
      bchips.innerHTML = "";
      for (const id of sensorIds) {
        const st = this._hass.states[id];
        if (!st || UNAV.has(st.state)) continue;
        const ch = mk("span", "bchip", `${icon(st.attributes.device_class === "humidity" ? "mdi:water-percent" : "mdi:thermometer")}<span></span>`);
        setText(ch.querySelector("span"), this._hass.formatEntityState ? this._hass.formatEntityState(st) : st.state);
        bchips.appendChild(ch);
      }
    });
    let shown = 0;
    const offline = [];
    const areaName = r.id === "_other" ? null : r.name;
    for (const [g, ic] of GROUPS) {
      const all = r.groups[g] || [];
      const ids = this._vis(all);
      if (!this._edit) {
        // erişilemeyenleri tamamen saklamak yerine odanın altında ayrıca göster
        for (const id of all) {
          if (!ids.includes(id) && !this._settings.hidden.includes(id) && g !== "sensors") offline.push(id);
        }
      }
      if (!ids.length) continue;
      shown++;
      this._section(main, this._t(g), ic, ids, { areaName, action: g === "lights" ? this._lightsAction(ids) : null });
    }
    if (offline.length) {
      shown++;
      const det = mk("details", "offline",
        `<summary class="sechd">${icon("mdi:lan-disconnect")}<h2></h2><span class="cnt">${offline.length}</span></summary>`);
      setText(det.querySelector("h2"), this._t("offline_here"));
      const grid = mk("div", "grid");
      for (const id of offline) grid.appendChild(this._tile(id, { areaName }));
      det.appendChild(grid);
      if (sessionStorage.getItem("ev_paneli_offline_open") === "1") det.open = true;
      det.addEventListener("toggle", () => sessionStorage.setItem("ev_paneli_offline_open", det.open ? "1" : "0"));
      main.appendChild(det);
    }
    if (!shown) main.appendChild(mk("div", "empty", esc(this._t("nothing"))));
  }

  /* ---------- Medya ---------- */
  _renderMedia(main) {
    const m = this._model, h = this._hass;
    const media = this._vis(m.groups.media || []).sort((a, b) => Number(isActive(h.states[b])) - Number(isActive(h.states[a])));
    this._section(main, this._t("media"), "mdi:play-box-multiple", media);
    this._section(main, this._t("cameras"), "mdi:cctv", this._vis(m.groups.cameras || []));
  }

  /* ---------- Otomasyonlar ---------- */
  _renderAutomations(main) {
    const tb = mk("div", "toolbar", `<input type="search">`);
    const inp = tb.querySelector("input");
    inp.placeholder = this._t("search");
    inp.value = this._autoSearch;
    for (const f of ["all", "on", "off", "broken"]) {
      const b = mk("button", "pill" + (this._autoFilter === f ? " sel" : ""), `<span></span>`);
      setText(b.querySelector("span"), this._t("f_" + f));
      b.addEventListener("click", () => {
        this._autoFilter = f;
        for (const x of tb.querySelectorAll(".pill")) x.classList.toggle("sel", x === b);
        draw();
      });
      tb.appendChild(b);
    }
    main.appendChild(tb);
    const autoBox = mk("div");
    main.appendChild(autoBox);
    let base = 0;
    const draw = () => {
      this._tiles.length = base;
      this._updaters.length = 0;
      autoBox.innerHTML = "";
      const q = this._autoSearch.toLocaleLowerCase(this._lang);
      const match = (id) => !q || this._name(id).toLocaleLowerCase(this._lang).includes(q);
      const st = this._hass.states;
      const autos = this._model.automations.filter(match).filter((id) => {
        const s = st[id]?.state;
        return this._autoFilter === "all" || (this._autoFilter === "on" && s === "on") ||
          (this._autoFilter === "off" && s === "off") || (this._autoFilter === "broken" && UNAV.has(s));
      });
      this._listSection(autoBox, this._t("automations"), "mdi:robot", autos, "automation");
      if (this._autoFilter === "all") {
        const scripts = this._model.scripts.filter(match).filter((id) => !this._settings.hidden.includes(id) || this._edit);
        this._listSection(autoBox, this._t("scripts"), "mdi:script-text-play", scripts, "script");
      }
      if (!autoBox.children.length) autoBox.appendChild(mk("div", "empty", esc(this._t("nothing"))));
      this._refresh(true);
    };
    inp.addEventListener("input", () => { this._autoSearch = inp.value; draw(); });
    base = this._tiles.length;
    draw();
  }

  _listSection(parent, title, ic, ids, kind) {
    if (!ids.length) return;
    const sec = mk("section", "sec", `<div class="sechd">${icon(ic)}<h2></h2><span class="cnt">${ids.length}</span></div>`);
    setText(sec.querySelector("h2"), title);
    const list = mk("div", "list");
    const reg = this._hass.entities || {}, areas = this._hass.areas || {};
    for (const id of ids) {
      const row = mk("div", "arow",
        `<div class="aic"></div><div class="atxt"><div class="nm"></div><div class="st"></div></div>` +
        `<span class="tag" hidden></span><button class="iconbtn run" title="">${icon("mdi:play")}</button>` +
        (kind === "automation" ? `<label class="sw"><input type="checkbox"><span></span></label>` : ""));
      const iconEl = document.createElement(customElements.get("ha-state-icon") ? "ha-state-icon" : "ha-icon");
      row.querySelector(".aic").appendChild(iconEl);
      const areaName = areas[reg[id]?.area_id]?.name;
      if (areaName) { const tag = row.querySelector(".tag"); tag.hidden = false; tag.textContent = areaName; }
      row.querySelector(".atxt").addEventListener("click", () => this._moreInfo(id));
      const run = row.querySelector(".run");
      run.title = this._t("run");
      run.addEventListener("click", async () => {
        const ok = kind === "automation"
          ? await this._call("automation", "trigger", { entity_id: id, skip_condition: true })
          : await this._call("script", "turn_on", { entity_id: id });
        if (ok) this._toast(`${this._name(id)}: ${this._t("run_ok")}`);
      });
      const cb = row.querySelector("input");
      if (cb) cb.addEventListener("change", () => this._call("automation", cb.checked ? "turn_on" : "turn_off", { entity_id: id }));
      list.appendChild(row);
      let last;
      this._tiles.push((force) => {
        const st = this._hass.states[id];
        if (!st || (st === last && !force)) return;
        last = st;
        const bad = UNAV.has(st.state);
        row.classList.toggle("on", st.state === "on");
        row.classList.toggle("bad", bad);
        setText(row.querySelector(".nm"), this._name(id));
        const lt = st.attributes.last_triggered;
        setText(row.querySelector(".st"), bad ? (this._hass.formatEntityState ? this._hass.formatEntityState(st) : st.state)
          : lt ? relTime(lt, this._lang) : this._t("never"));
        if (iconEl.localName === "ha-state-icon") { iconEl.hass = this._hass; iconEl.stateObj = st; }
        else iconEl.icon = st.attributes.icon || DOMAIN_ICONS[kind];
        if (cb) { cb.checked = st.state === "on"; cb.disabled = bad; }
        run.disabled = bad;
      });
    }
    sec.appendChild(list);
    parent.appendChild(sec);
  }

  /* ---------- Sistem ---------- */
  _renderSystem(main) {
    const h = this._hass, m = this._model, sys = this._sys;
    const cards = mk("div", "cards");
    main.appendChild(cards);
    const card = (title, ic, cnt, cls = "") => {
      const c = mk("div", "card", `<h3 class="${cls}">${icon(ic)}<span></span>${cnt != null ? `<span class="cnt">${cnt}</span>` : ""}</h3>`);
      setText(c.querySelector("h3 span"), title);
      cards.appendChild(c);
      return c;
    };
    const li = (parent, text, mut, onClick) => {
      const r = mk("div", "li", `<span class="grow"></span><span class="mut"></span>`);
      setText(r.querySelector(".grow"), text);
      setText(r.querySelector(".mut"), mut || "");
      if (onClick) r.addEventListener("click", onClick); else r.style.cursor = "default";
      parent.appendChild(r);
      return r;
    };

    // kurulum
    const ci = card(this._t("install"), "mdi:home-assistant");
    const s = sys?.system || {};
    const kv = mk("div", "kv");
    const rows = [
      [this._t("install"), s.installation_type || "—"],
      [this._t("version"), s.version || h.config?.version || "—"],
      [this._t("os"), [s.os_name, s.os_version].filter(Boolean).join(" ") || "—"],
      [this._t("arch"), s.arch || "—"],
      [this._t("python"), s.python_version || "—"],
      [this._t("tz"), s.timezone || h.config?.time_zone || "—"],
      [this._t("discovered"), `${m.total} ${this._t("entities")} · ${m.areaCount} ${this._t("areas")} · ${m.automations.length} ${this._t("automations_lc")}` +
        (sys ? ` · ${sys.entry_count} ${this._t("integrations")}` : "")],
    ];
    for (const [k, v] of rows) { kv.append(mk("div", null, esc(k)), mk("div", null, esc(v))); }
    ci.appendChild(kv);
    if (s.docker) {
      const b = mk("div", null, `<span class="badge">${icon("mdi:docker")}<span></span></span>`);
      b.style.marginTop = "12px";
      setText(b.querySelector(".badge span"), this._t("docker"));
      ci.appendChild(b);
    }

    // sorunlu entegrasyonlar
    if (sys) {
      const fe = sys.failed_entries || [];
      const cf = card(this._t("failed_integrations"), fe.length ? "mdi:alert-circle" : "mdi:check-circle", fe.length, fe.length ? "bad" : "ok");
      if (!fe.length) cf.appendChild(mk("div", "mut", esc(this._t("healthy"))));
      for (const e of fe) li(cf, `${e.title} (${e.domain})`, e.reason || e.state, () => this._navigate(`/config/integrations/integration/${e.domain}`));
      const nl = sys.not_loaded_entries || [];
      if (nl.length) {
        const cn = card(this._t("not_loaded"), "mdi:power-plug-off", nl.length);
        for (const e of nl) li(cn, `${e.title} (${e.domain})`, e.state, () => this._navigate(`/config/integrations/integration/${e.domain}`));
      }
    }

    // onarımlar
    if (this._issues) {
      const is = this._issues;
      const cr = card(this._t("repairs"), is.length ? "mdi:wrench" : "mdi:check-circle", is.length, is.length ? "bad" : "ok");
      if (!is.length) cr.appendChild(mk("div", "mut", esc(this._t("healthy"))));
      for (const i of is.slice(0, 15)) li(cr, `${i.domain}: ${String(i.translation_key || i.issue_id).replace(/_/g, " ")}`, i.severity, () => this._navigate("/config/repairs"));
    }

    // güncellemeler
    const upd = m.updates.filter((id) => h.states[id]?.state === "on");
    const cu = card(this._t("pending_updates"), "mdi:package-up", upd.length, upd.length ? "" : "ok");
    if (!upd.length) cu.appendChild(mk("div", "mut", esc(this._t("healthy"))));
    for (const id of upd) {
      const a = h.states[id].attributes;
      li(cu, a.title || this._name(id), `${a.installed_version || "?"} → ${a.latest_version || "?"}`, () => this._moreInfo(id));
    }

    // erişilemeyen varlıklar (entegrasyona göre)
    const reg = h.entities || {};
    const unav = m.unavailable.filter((id) => h.states[id]?.state === "unavailable");
    const cun = card(this._t("unavailable_entities"), unav.length ? "mdi:lan-disconnect" : "mdi:check-circle", unav.length, unav.length ? "bad" : "ok");
    if (!unav.length) cun.appendChild(mk("div", "mut", esc(this._t("healthy"))));
    const byPlat = {};
    for (const id of unav) {
      const st = h.states[id];
      const p = st.attributes.restored ? this._t("orphaned") : (reg[id]?.platform || domainOf(id));
      (byPlat[p] ||= []).push(id);
    }
    for (const p of Object.keys(byPlat).sort((a, b) => byPlat[b].length - byPlat[a].length)) {
      const det = mk("details", null, `<summary>${icon("mdi:puzzle")}<span></span><span class="cnt">${byPlat[p].length}</span></summary>`);
      setText(det.querySelector("summary span"), p);
      for (const id of byPlat[p]) li(det, this._name(id), id, () => this._moreInfo(id));
      cun.appendChild(det);
    }

    // Docker konteynerleri (monitor_docker / portainer vb. varsa)
    if (m.containers.length) {
      const cc = card(this._t("containers"), "mdi:docker", m.containers.length);
      for (const id of m.containers) {
        const st = h.states[id];
        li(cc, this._name(id), h.formatEntityState ? h.formatEntityState(st) : st.state, () => this._moreInfo(id));
      }
    }

    // özel entegrasyonlar
    if (sys?.custom_integrations?.length) {
      const cc = card(this._t("custom_integrations"), "mdi:puzzle-plus", sys.custom_integrations.length);
      for (const c of sys.custom_integrations) li(cc, c.name, c.version || "", () => this._navigate(`/config/integrations/integration/${c.domain}`));
    }
  }
}

if (!customElements.get("ev-paneli-panel")) customElements.define("ev-paneli-panel", EvPaneliPanel);
console.info(`%c EV PANELİ %c ${VERSION} `, "background:#03a9f4;color:#fff;border-radius:4px 0 0 4px;padding:2px 4px", "background:#333;color:#fff;border-radius:0 4px 4px 0;padding:2px 4px");
