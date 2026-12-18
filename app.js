const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

const FILMS = [
  {
    id: "classic-chrome",
    name: "Classic Chrome",
    code: "CC-400",
    tag: "FUJI DOCUMENTARY",
    desc: "Muted midtones, restrained blues and editorial contrast.",
    swatch: "linear-gradient(135deg,#4f6270,#9ba296 52%,#c98a5b)",
    filter: "saturate(.76) contrast(1.12) sepia(.12)",
    curve: { sat: 0.74, contrast: 1.14, lift: 0.03, gamma: 1.03, gain: 0.98, shadowTint: [-6, -2, 8], highlightTint: [8, 2, -6], halation: 0.14 }
  },
  {
    id: "classic-neg",
    name: "Classic Neg",
    code: "CN-400",
    tag: "FUJI SNAPSHOT",
    desc: "Deep shadows, copper-amber highlights and nostalgic color.",
    swatch: "linear-gradient(135deg,#314954,#b87d56 54%,#d7be98)",
    filter: "saturate(.96) contrast(1.18) sepia(.16) hue-rotate(-4deg)",
    curve: { sat: 0.92, contrast: 1.2, lift: 0.045, gamma: 0.97, gain: 1.02, shadowTint: [-8, 3, 7], highlightTint: [14, 3, -10], halation: 0.22 }
  },
  {
    id: "nostalgic-neg",
    name: "Nostalgic Neg",
    code: "NN-400",
    tag: "AMBER & SOFT",
    desc: "Warm amber highlights with cool, refined shadow separation.",
    swatch: "linear-gradient(135deg,#66737c,#d8a468 55%,#efe0be)",
    filter: "saturate(.92) contrast(1.03) sepia(.22)",
    curve: { sat: 0.9, contrast: 1.02, lift: 0.055, gamma: 1.02, gain: 1.04, shadowTint: [-5, 0, 9], highlightTint: [18, 8, -12], halation: 0.28 }
  },
  {
    id: "provia",
    name: "Provia 100",
    code: "RDP-100",
    tag: "FUJI STANDARD",
    desc: "Balanced slide-film tones with clean whites and natural color.",
    swatch: "linear-gradient(135deg,#3b6b8c,#87a89e 50%,#d9c79e)",
    filter: "saturate(1.08) contrast(1.08)",
    curve: { sat: 1.08, contrast: 1.09, lift: 0.01, gamma: 1.0, gain: 1.0, shadowTint: [0, 1, 3], highlightTint: [3, 2, 0], halation: 0.08 }
  },
  {
    id: "eterna",
    name: "Eterna Cinema",
    code: "E-400",
    tag: "CINEMA LOG",
    desc: "Soft highlight roll-off, lifted blacks and calm cinema color.",
    swatch: "linear-gradient(135deg,#42545d,#7f918d 52%,#b5afa0)",
    filter: "saturate(.68) contrast(.9) brightness(1.02)",
    curve: { sat: 0.66, contrast: 0.88, lift: 0.085, gamma: 1.06, gain: 0.94, shadowTint: [2, 6, 8], highlightTint: [2, 4, 2], halation: 0.16 }
  },
  {
    id: "velvia",
    name: "Velvia 50",
    code: "RVP-50",
    tag: "VIVID SLIDE",
    desc: "Rich slide-film color, lush greens, deep blues and punchy contrast.",
    swatch: "linear-gradient(135deg,#286b46,#4d9c83 45%,#d6a64c)",
    filter: "saturate(1.52) contrast(1.22) hue-rotate(-3deg)",
    curve: { sat: 1.48, contrast: 1.24, lift: -0.01, gamma: 0.96, gain: 1.03, shadowTint: [-4, 5, 10], highlightTint: [8, 4, -5], halation: 0.1 }
  },
  {
    id: "acros",
    name: "Acros 100",
    code: "AC-100",
    tag: "FUJI MONO",
    desc: "Smooth gradation, deep blacks and luminous highlights.",
    swatch: "linear-gradient(135deg,#111310,#77786f 50%,#e0ddcf)",
    filter: "grayscale(1) contrast(1.24)",
    curve: { mono: true, sat: 0, contrast: 1.26, lift: 0.02, gamma: 1.02, gain: 1.04, shadowTint: [0, 0, 0], highlightTint: [0, 0, 0], halation: 0.12 }
  },
  {
    id: "gold",
    name: "Gold 200",
    code: "GB-200",
    tag: "WARM & NOSTALGIC",
    desc: "Sunlit afternoons, warm reds and golden memories.",
    swatch: "linear-gradient(135deg,#b77c42,#e2c58b 50%,#71805b)",
    filter: "sepia(.17) saturate(1.22) contrast(1.04)",
    curve: { sat: 1.18, contrast: 1.06, lift: 0.035, gamma: 1.0, gain: 1.03, shadowTint: [4, 2, -3], highlightTint: [15, 9, -8], halation: 0.2 }
  },
  {
    id: "portra",
    name: "Portra 400",
    code: "NC-400",
    tag: "SOFT & NATURAL",
    desc: "Gentle contrast, calm colors and lovely skin tones.",
    swatch: "linear-gradient(135deg,#c78f77,#e4c8a7 52%,#82927d)",
    filter: "saturate(.86) contrast(.94) sepia(.09)",
    curve: { sat: 0.86, contrast: 0.95, lift: 0.05, gamma: 1.03, gain: 1.02, shadowTint: [2, 3, 4], highlightTint: [10, 6, -2], halation: 0.18 }
  },
  {
    id: "superia",
    name: "Superia 400",
    code: "SP-400",
    tag: "COOL & VIBRANT",
    desc: "Fresh greens, cool shadows and lively everyday color.",
    swatch: "linear-gradient(135deg,#5d8b70,#91a98c 50%,#6a8da0)",
    filter: "saturate(1.18) hue-rotate(-7deg) contrast(1.08)",
    curve: { sat: 1.16, contrast: 1.1, lift: 0.025, gamma: 1.0, gain: 1.0, shadowTint: [-6, 6, 8], highlightTint: [4, 5, 2], halation: 0.12 }
  },
  {
    id: "ektar",
    name: "Ektar 100",
    code: "EK-100",
    tag: "RICH & SATURATED",
    desc: "Bold reds, vivid blues and crisp daylight color.",
    swatch: "linear-gradient(135deg,#c94e37,#e2b35c 48%,#427b91)",
    filter: "saturate(1.42) contrast(1.16)",
    curve: { sat: 1.38, contrast: 1.18, lift: -0.005, gamma: 0.98, gain: 1.02, shadowTint: [-3, 0, 9], highlightTint: [12, 3, -6], halation: 0.09 }
  },
  {
    id: "tri",
    name: "Tri-X 400",
    code: "TX-400",
    tag: "TIMELESS MONO",
    desc: "Expressive monochrome with a documentary mood.",
    swatch: "linear-gradient(135deg,#242522,#88877b 50%,#d3d0bf)",
    filter: "grayscale(1) contrast(1.2)",
    curve: { mono: true, sat: 0, contrast: 1.22, lift: 0.03, gamma: 0.98, gain: 1.03, shadowTint: [0, 0, 0], highlightTint: [0, 0, 0], halation: 0.16 }
  },
  {
    id: "hp5",
    name: "HP5 400",
    code: "HP5-400",
    tag: "GRAINY MONO",
    desc: "Flexible black and white with a softer tonal range.",
    swatch: "linear-gradient(135deg,#34342f,#77766c 50%,#c4c0b0)",
    filter: "grayscale(1) contrast(1.04)",
    curve: { mono: true, sat: 0, contrast: 1.05, lift: 0.055, gamma: 1.04, gain: 1.0, shadowTint: [0, 0, 0], highlightTint: [0, 0, 0], halation: 0.15 }
  }
];

const state = { mode: "roll", film: "classic-chrome", facing: "environment", stream: null, flash: false, photos: [], rolls: [], activePhoto: null, deferredInstall: null, rollLength: 24 };
const DB_NAME = "grainroom-db", DB_VERSION = 1;
let db;

function openDB() { return new Promise((resolve, reject) => { const req = indexedDB.open(DB_NAME, DB_VERSION); req.onupgradeneeded = () => { const d = req.result; if (!d.objectStoreNames.contains("photos")) { const s = d.createObjectStore("photos", { keyPath: "id" }); s.createIndex("rollId", "rollId", { unique: false }); } if (!d.objectStoreNames.contains("rolls")) d.createObjectStore("rolls", { keyPath: "id" }); }; req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error); }); }
function store(name, mode = "readonly") { return db.transaction(name, mode).objectStore(name); }
function getAll(name) { return new Promise((res, rej) => { const r = store(name).getAll(); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
function put(name, value) { return new Promise((res, rej) => { const r = store(name, "readwrite").put(value); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
function getOne(name, key) { return new Promise((res, rej) => { const r = store(name).get(key); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
function currentFilm() { return FILMS.find(f => f.id === state.film) || FILMS[0]; }
function activeRoll() { return state.rolls.filter(r => !r.closed).sort((a, b) => b.created - a.created)[0] || null; }
function makeId() { return crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2); }
function dateText(ts = Date.now()) { return new Date(ts).toLocaleDateString(undefined, { year: "2-digit", month: "2-digit", day: "2-digit" }); }
function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

async function refreshData() { state.photos = await getAll("photos"); state.rolls = await getAll("rolls"); state.photos.sort((a, b) => b.created - a.created); state.rolls.sort((a, b) => b.created - a.created); renderRollInfo(); renderLibrary(); }
function renderRollInfo() { const roll = activeRoll(), count = roll ? state.photos.filter(p => p.rollId === roll.id).length : 0; $("#filmBadge").textContent = currentFilm().name.toUpperCase(); $("#currentFilmName").textContent = currentFilm().name.toUpperCase(); $("#modeCaption").textContent = state.mode === "roll" ? "FILM ROLL" : "FREE SHOOT"; $("#shotCounter").textContent = state.mode === "free" ? "∞ / ∞" : `${String(count).padStart(2, "0")} / ${roll?.limit || state.rollLength}`; $("#rollName").textContent = state.mode === "free" ? "FREE SHOOT · OPEN GALLERY" : roll ? `${filmById(roll.film).name.toUpperCase()} · ROLL ${String(roll.number).padStart(3, "0")}` : "NO ACTIVE ROLL"; $("#rollSubline").textContent = state.mode === "free" ? `${state.photos.filter(p => p.mode === "free").length} photos in free shoot` : roll ? `${roll.limit} exposures · ${count} photos taken` : "Load a roll to start shooting"; $("#effectCaption").textContent = enabledEffects().join(" · ") || "CLEAN LOOK"; $("#photoTotal").textContent = String(state.photos.length).padStart(2, "0"); $("#navPhotoDot").style.display = state.photos.length ? "block" : "none"; }
function filmById(id) { return FILMS.find(f => f.id === id) || FILMS[0]; }
function enabledEffects() { const labels = []; if ($("#grainToggle").checked) labels.push("GRAIN"); if ($("#dateToggle").checked) labels.push("DATE"); if ($("#leakToggle").checked) labels.push("LEAK"); return labels; }
function renderFilms() { $("#filmGrid").innerHTML = FILMS.map(f => `<button class="film-card ${state.film === f.id ? "selected" : ""}" data-film="${f.id}"><div class="film-swatch" style="background:${f.swatch}"><span>${f.name.split(" ")[0]}</span></div><div class="film-info"><strong>${f.name}</strong><small>${f.desc}</small><em>${state.film === f.id ? "✓ CURRENT FILM" : f.tag}</em></div></button>`).join(""); $$("[data-film]").forEach(b => b.addEventListener("click", () => selectFilm(b.dataset.film))); }
function renderLibrary() { const groups = []; for (const roll of state.rolls) { const photos = state.photos.filter(p => p.rollId === roll.id); if (photos.length) groups.push({ title: `${filmById(roll.film).name} · ROLL ${String(roll.number).padStart(3, "0")}`, sub: `${photos.length} / ${roll.limit} frames`, photos }); } const free = state.photos.filter(p => p.mode === "free"); if (free.length) groups.push({ title: "FREE SHOOT", sub: `${free.length} photographs`, photos: free }); $("#librarySummary").textContent = state.photos.length ? `${state.photos.length} photographs · ${groups.length} collections` : "No photos yet"; $("#downloadAllBtn").disabled = !state.photos.length; $("#emptyLibrary").style.display = state.photos.length ? "none" : "block"; $("#rollsList").innerHTML = groups.map(g => `<section class="roll-group"><div class="roll-group-head"><strong>${escapeHtml(g.title)}</strong><small>${escapeHtml(g.sub)}</small></div><div class="photo-grid">${g.photos.map(p => `<button class="photo-thumb" data-photo="${p.id}" aria-label="Open photo"><img src="${URL.createObjectURL(p.blob)}" loading="lazy" alt=""></button>`).join("")}</div></section>`).join(""); $$("[data-photo]").forEach(b => b.addEventListener("click", () => openPhoto(b.dataset.photo))); }

async function selectFilm(id) {
  if (state.mode === "roll") {
    const roll = activeRoll();
    if (roll) {
      const count = state.photos.filter(p => p.rollId === roll.id).length;
      if (count > 0 && roll.film !== id) {
        alert("This roll already has photos. Load a new roll to change film stock.");
        showScreen("cameraScreen");
        return;
      }
      roll.film = id;
      await put("rolls", roll);
    }
  } else {
    localStorage.setItem("grainroom-free-film", id);
  }
  state.film = id; renderFilms(); renderRollInfo(); updateLiveFilter(); showScreen("cameraScreen");
}
function showScreen(id) { $$(".screen").forEach(s => s.classList.toggle("active", s.id === id)); $$(".nav-item").forEach(b => b.classList.toggle("active", b.dataset.screen === id)); if (id === "filmsScreen") renderFilms(); if (id === "rollsScreen") renderLibrary(); window.scrollTo({ top: 0, behavior: "smooth" }); }
function setMode(mode) { state.mode = mode; $$(".mode-option").forEach(b => b.classList.toggle("selected", b.dataset.mode === mode)); if (mode === "free") { state.film = localStorage.getItem("grainroom-free-film") || state.film; } else { const r = activeRoll(); if (r) state.film = r.film; } renderRollInfo(); renderFilms(); updateLiveFilter(); }
function updateLiveFilter() { const f = currentFilm(); $("#cameraVideo").style.filter = f.filter; updatePreviewRatio(); }
function updatePreviewRatio() { const ratio = $("#aspectRatio")?.value || "3:2"; const [w, h] = ratio.split(":"); const viewfinder = $(".viewfinder"); if (viewfinder) viewfinder.style.aspectRatio = `${w} / ${h}`; }
async function startCamera() { try { if (state.stream) state.stream.getTracks().forEach(t => t.stop()); const constraints = { audio: false, video: { facingMode: { ideal: state.facing }, width: { ideal: 1920 }, height: { ideal: 1440 } } }; state.stream = await navigator.mediaDevices.getUserMedia(constraints); const video = $("#cameraVideo"); video.srcObject = state.stream; await video.play(); $("#cameraPlaceholder").style.display = "none"; $("#shutterBtn").disabled = false; updateLiveFilter(); } catch (err) { $("#cameraPlaceholder").innerHTML = `<div class="placeholder-icon">◉</div><p>Camera unavailable.</p><small>${escapeHtml(err.message || "Allow camera access and try again.")}</small><button id="retryCameraBtn" class="primary-button">TRY AGAIN</button>`; $("#retryCameraBtn").addEventListener("click", startCamera); } }
async function flipCamera() { state.facing = state.facing === "environment" ? "user" : "environment"; if (state.stream) await startCamera(); }
async function toggleFlash() { if (!state.stream) return; const track = state.stream.getVideoTracks()[0]; const caps = track.getCapabilities?.(); if (!caps?.torch) { alert("Torch flash is not supported by this browser or camera. You can still take photos."); return; } try { state.flash = !state.flash; await track.applyConstraints({ advanced: [{ torch: state.flash }] }); $("#flashLabel").textContent = state.flash ? "FLASH ON" : "FLASH OFF"; $("#flashIndicator").classList.toggle("on", state.flash); } catch (e) { state.flash = false; alert("Couldn't enable the camera torch."); } }
function setting(id) { return $("#" + id).checked; }
function clampByte(v) { return v < 0 ? 0 : v > 255 ? 255 : v; }

function applyFilmSimulation(ctx, w, h, film, grainEnabled, vignetteEnabled) {
  const c = film.curve || {};
  const sat = c.sat ?? 1;
  const contrast = c.contrast ?? 1;
  const lift = c.lift ?? 0;
  const gamma = c.gamma ?? 1;
  const gain = c.gain ?? 1;
  const sTint = c.shadowTint || [0, 0, 0];
  const hTint = c.highlightTint || [0, 0, 0];
  const halation = c.halation ?? 0;

  // Optional soft highlight bloom (halation) before pixel grading
  if (halation > 0) {
    const bloom = document.createElement("canvas");
    bloom.width = Math.max(1, Math.round(w * 0.25));
    bloom.height = Math.max(1, Math.round(h * 0.25));
    const bctx = bloom.getContext("2d");
    bctx.filter = "blur(8px) brightness(1.35) contrast(1.4)";
    bctx.drawImage(ctx.canvas, 0, 0, bloom.width, bloom.height);
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = Math.min(0.26, halation * 0.55);
    ctx.fillStyle = "rgba(255, 118, 66, 0.55)";
    ctx.drawImage(bloom, 0, 0, w, h);
    ctx.restore();
  }

  const image = ctx.getImageData(0, 0, w, h);
  const d = image.data;
  const grainAmp = grainEnabled ? (film.code?.includes("400") || film.code?.includes("800") ? 14 : 9) : 0;

  for (let y = 0; y < h; y++) {
    const ny = (y - h * 0.5) / (h * 0.5);
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      let r = d[i] / 255;
      let g = d[i + 1] / 255;
      let b = d[i + 2] / 255;

      if (c.mono) {
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        r = g = b = lum;
      }

      // Film-like toe/shoulder S-curve + lift/gamma/gain
      const applyTone = (v) => {
        const lifted = v * (1 - Math.max(0, lift)) + Math.max(0, lift);
        const curved = Math.pow(Math.max(0, lifted), 1 / gamma);
        const centered = (curved - 0.5) * contrast + 0.5;
        // Soft highlight roll-off
        const rolled = centered > 0.78 ? 0.78 + (centered - 0.78) * 0.55 : centered;
        return rolled * gain;
      };

      r = applyTone(r);
      g = applyTone(g);
      b = applyTone(b);

      // Split toning by luminance
      const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const shadowW = Math.pow(Math.max(0, 1 - luma), 1.6);
      const highW = Math.pow(Math.max(0, luma), 1.6);

      r += (sTint[0] * shadowW + hTint[0] * highW) / 255;
      g += (sTint[1] * shadowW + hTint[1] * highW) / 255;
      b += (sTint[2] * shadowW + hTint[2] * highW) / 255;

      // Saturation
      if (!c.mono && sat !== 1) {
        const gray = 0.299 * r + 0.587 * g + 0.114 * b;
        r = gray + (r - gray) * sat;
        g = gray + (g - gray) * sat;
        b = gray + (b - gray) * sat;
      }

      // Subtle vignette
      let vig = 1;
      if (vignetteEnabled) {
        const nx = (x - w * 0.5) / (w * 0.5);
        const dist2 = nx * nx + ny * ny;
        vig = 1 - 0.22 * Math.min(1, dist2);
      }

      // Luminance-weighted organic grain (less in heavy blacks/whites)
      let n = 0;
      if (grainAmp) {
        const mask = 1 - Math.abs(luma - 0.5) * 1.15;
        n = ((Math.random() - 0.5) * grainAmp * Math.max(0.25, mask)) / 255;
      }

      d[i] = clampByte((r * vig + n) * 255);
      d[i + 1] = clampByte((g * vig + n) * 255);
      d[i + 2] = clampByte((b * vig + n) * 255);
    }
  }
  ctx.putImageData(image, 0, 0);
}

function drawDigitalDate(ctx, w, h) {
  const stamp = new Date();
  const value = `${String(stamp.getFullYear()).slice(-2)}.${String(stamp.getMonth() + 1).padStart(2, "0")}.${String(stamp.getDate()).padStart(2, "0")}`;
  const unit = Math.max(2, Math.round(w * 0.0032)), digitW = unit * 5, digitH = unit * 8, gap = unit * 1.45;
  const total = value.length * (digitW + gap) - gap;
  const x0 = w - total - Math.max(22, w * 0.045), y0 = h - digitH - Math.max(48, h * 0.13);
  const segments = { "0": [1, 1, 1, 1, 1, 1, 0], "1": [0, 1, 1, 0, 0, 0, 0], "2": [1, 1, 0, 1, 1, 0, 1], "3": [1, 1, 1, 1, 0, 0, 1], "4": [0, 1, 1, 0, 0, 1, 1], "5": [1, 0, 1, 1, 0, 1, 1], "6": [1, 0, 1, 1, 1, 1, 1], "7": [1, 1, 1, 0, 0, 0, 0], "8": [1, 1, 1, 1, 1, 1, 1], "9": [1, 1, 1, 1, 0, 1, 1] };
  ctx.save(); ctx.globalAlpha = 0.88; ctx.fillStyle = "#ff6a32"; ctx.shadowColor = "rgba(255,72,28,.7)"; ctx.shadowBlur = unit * 1.25;
  let x = x0;
  for (const ch of value) {
    if (ch === ".") { ctx.fillRect(x + unit, y0 + digitH - unit * 1.5, unit, unit); x += unit * 1.8; continue; }
    const t = unit, mid = y0 + digitH / 2;
    const rects = [[x + t, y0, digitW - 2 * t, t], [x + digitW - t, y0 + t, t, digitH / 2 - 1.5 * t], [x + digitW - t, mid + t / 2, t, digitH / 2 - 1.5 * t], [x + t, y0 + digitH - t, digitW - 2 * t, t], [x, mid + t / 2, t, digitH / 2 - 1.5 * t], [x, y0 + t, t, digitH / 2 - 1.5 * t], [x + t, mid - t / 2, digitW - 2 * t, t]];
    segments[ch].forEach((on, i) => { if (on) ctx.fillRect(...rects[i]); }); x += digitW + gap;
  }
  ctx.restore();
}

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function addSprocketBorder(sourceCanvas, film = currentFilm(), frameNumber = 36) {
  // Top and bottom horizontal sprocket strips INSIDE the photo
  // (tiny rounded black rectangles, no white border around the image).
  const w = sourceCanvas.width;
  const h = sourceCanvas.height;

  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;

  const c = out.getContext("2d");
  c.drawImage(sourceCanvas, 0, 0, w, h);

  const stripH = Math.max(24, Math.round(h * 0.088));
  const holeW = Math.max(18, Math.round(w * 0.036));
  const holeH = Math.max(12, Math.round(stripH * 0.56));
  const radius = Math.max(3, Math.round(holeH * 0.28));

  const pitch = Math.max(holeW * 2.15, Math.round(w / 14));
  const count = Math.ceil(w / pitch) + 2;
  const startX = -((count * pitch - w) * 0.5);

  for (const edge of ["top", "bottom"]) {
    const y0 = edge === "top" ? 0 : h - stripH;

    // Subtle film-rebate tint inside the strip (no white border)
    const grad = c.createLinearGradient(0, y0, 0, y0 + stripH);
    if (edge === "top") {
      grad.addColorStop(0, "rgba(18, 15, 13, 0.72)");
      grad.addColorStop(0.78, "rgba(148, 126, 102, 0.34)");
      grad.addColorStop(1, "rgba(18, 15, 13, 0.0)");
    } else {
      grad.addColorStop(0, "rgba(18, 15, 13, 0.0)");
      grad.addColorStop(0.22, "rgba(148, 126, 102, 0.34)");
      grad.addColorStop(1, "rgba(18, 15, 13, 0.72)");
    }
    c.fillStyle = grad;
    c.fillRect(0, y0, w, stripH);

    // Tiny black sprocket rectangles
    const hy = y0 + (stripH - holeH) * 0.5;
    for (let i = 0; i < count; i++) {
      const hx = startX + i * pitch;
      roundedRect(c, hx, hy, holeW, holeH, radius);
      c.fillStyle = "#050605";
      c.fill();
      c.strokeStyle = "rgba(0, 0, 0, 0.65)";
      c.lineWidth = Math.max(1, w * 0.0007);
      c.stroke();
    }
  }

  // Subtle 35mm rebate markings along the bottom edge
  const fontSize = Math.max(11, Math.round(stripH * 0.34));
  c.save();
  c.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  c.fillStyle = "rgba(242, 186, 92, 0.78)";
  c.textBaseline = "middle";
  const textY = h - stripH * 0.14;
  c.fillText(`${frameNumber}`, Math.round(w * 0.04), textY);
  c.fillText(film.code || film.name.toUpperCase(), Math.round(w * 0.45), textY);
  c.textAlign = "right";
  c.fillText(`→ ${frameNumber}A`, Math.round(w * 0.96), textY);
  c.restore();

  return out;
}

function addLightLeak(ctx, w, h) {
  const edge = Math.floor(Math.random() * 4), strength = 0.08 + Math.random() * 0.07;
  ctx.save(); ctx.globalCompositeOperation = "screen";
  if (edge === 0 || edge === 1) {
    const fromLeft = edge === 0, g = ctx.createLinearGradient(fromLeft ? 0 : w, 0, fromLeft ? w * 0.28 : w * 0.72, 0);
    g.addColorStop(0, `rgba(255,105,35,${strength})`); g.addColorStop(0.35, `rgba(255,155,75,${strength * 0.48})`); g.addColorStop(1, "rgba(255,150,70,0)");
    ctx.fillStyle = g; ctx.fillRect(fromLeft ? 0 : w * 0.72, 0, w * 0.28, h);
  } else {
    const fromTop = edge === 2, g = ctx.createLinearGradient(0, fromTop ? 0 : h, 0, fromTop ? h * 0.3 : h * 0.7);
    g.addColorStop(0, `rgba(255,105,35,${strength})`); g.addColorStop(0.4, `rgba(255,155,75,${strength * 0.45})`); g.addColorStop(1, "rgba(255,150,70,0)");
    ctx.fillStyle = g; ctx.fillRect(0, fromTop ? 0 : h * 0.7, w, h * 0.3);
  }
  ctx.restore();
}

function processImage(video) {
  const canvas = $("#processingCanvas"), ctx = canvas.getContext("2d", { willReadFrequently: true });
  const vw = video.videoWidth, vh = video.videoHeight; if (!vw || !vh) throw new Error("Camera is not ready yet.");
  const ratio = $("#aspectRatio").value || "3:2", [rw, rh] = ratio.split(":").map(Number), target = rw / rh;
  let cropW = vw, cropH = vh;
  if (vw / vh > target) cropW = vh * target; else cropH = vw / target;
  const sx = (vw - cropW) / 2, sy = (vh - cropH) / 2;
  const max = 2400, scale = Math.min(1, max / Math.max(cropW, cropH));
  const w = Math.round(cropW * scale), h = Math.round(cropH * scale);
  const film = currentFilm();

  canvas.width = w; canvas.height = h; ctx.save();
  if (state.facing === "user") { ctx.translate(w, 0); ctx.scale(-1, 1); }
  ctx.drawImage(video, sx, sy, cropW, cropH, 0, 0, w, h); ctx.restore();

  applyFilmSimulation(ctx, w, h, film, setting("grainToggle"), setting("vignetteToggle"));
  if (setting("leakToggle")) addLightLeak(ctx, w, h);
  if (setting("dateToggle")) drawDigitalDate(ctx, w, h);

  let output = canvas;
  if (setting("borderToggle")) {
    const roll = activeRoll();
    const frameNum = roll ? Math.max(1, state.photos.filter(p => p.rollId === roll.id).length + 1) : 36;
    output = addSprocketBorder(canvas, film, frameNum);
  }
  return new Promise((resolve, reject) => output.toBlob(b => b ? resolve(b) : reject(new Error("Could not create photo.")), "image/jpeg", 0.94));
}

async function capture() { if (!state.stream) { await startCamera(); return; } const roll = state.mode === "roll" ? activeRoll() : null; if (state.mode === "roll" && !roll) { $("#rollDialog").showModal(); return; } const count = roll ? state.photos.filter(p => p.rollId === roll.id).length : 0; if (roll && count >= roll.limit) { alert("This roll is full. Start a new roll to keep shooting."); return; } const button = $("#shutterBtn"); button.disabled = true; try { const blob = await processImage($("#cameraVideo")); const photo = { id: makeId(), blob, film: state.film, aspectRatio: $("#aspectRatio").value || "3:2", rollId: roll?.id || null, mode: state.mode, created: Date.now(), effects: { border: setting("borderToggle"), date: setting("dateToggle"), leak: setting("leakToggle"), grain: setting("grainToggle"), vignette: setting("vignetteToggle") } }; await put("photos", photo); await refreshData(); button.classList.add("captured"); setTimeout(() => button.classList.remove("captured"), 180); } catch (e) { alert(e.message || "Couldn't take photo."); } finally { button.disabled = false; } }
async function createRoll(film, length) { const existing = state.rolls; const number = Math.max(0, ...existing.map(r => r.number || 0)) + 1; const roll = { id: makeId(), film, limit: Number(length), number, created: Date.now(), closed: false }; const old = activeRoll(); if (old) { old.closed = true; await put("rolls", old); } await put("rolls", roll); state.film = film; state.rollLength = Number(length); state.mode = "roll"; $$(".mode-option").forEach(b => b.classList.toggle("selected", b.dataset.mode === "roll")); await refreshData(); renderFilms(); updateLiveFilter(); }
function openRollDialog() { $("#rollFilmSelect").innerHTML = FILMS.map(f => `<option value="${f.id}" ${f.id === state.film ? "selected" : ""}>${f.name}</option>`).join(""); $("#rollLengthSelect").value = $("#rollLength").value || "24"; $("#rollDialog").showModal(); }
async function openPhoto(id) { const p = await getOne("photos", id); if (!p) return; state.activePhoto = p; $("#largePhoto").src = URL.createObjectURL(p.blob); $("#photoFilmMeta").textContent = `${filmById(p.film).name.toUpperCase()} · ${p.mode === "free" ? "FREE SHOOT" : "FILM ROLL"}`; $("#photoDateMeta").textContent = new Date(p.created).toLocaleString(); $("#photoDialog").showModal(); }
function downloadBlob(blob, name) { const url = URL.createObjectURL(blob), a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 3000); }
function downloadCurrentPhoto() { if (state.activePhoto) downloadBlob(state.activePhoto.blob, `grainroom-${filmById(state.activePhoto.film).id}-${dateText(state.activePhoto.created).replaceAll("/", "-")}.jpg`); }
function crc32(bytes) { let crc = 0xffffffff; for (const b of bytes) { crc ^= b; for (let k = 0; k < 8; k++)crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0); } return (crc ^ 0xffffffff) >>> 0; }
async function makeZip(entries) { const enc = new TextEncoder(), local = [], central = []; let offset = 0; const u16 = (v) => new Uint8Array([v & 255, (v >>> 8) & 255]); const u32 = (v) => new Uint8Array([v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]); const join = (parts) => { const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } return out; }; for (const entry of entries) { const name = enc.encode(entry.name), data = new Uint8Array(await entry.blob.arrayBuffer()), crc = crc32(data); const header = join([u32(0x04034b50), u16(20), u16(0), u16(0), u16(0), u16(0), u32(crc), u32(data.length), u32(data.length), u16(name.length), u16(0), name]); local.push(header, data); const dir = join([u32(0x02014b50), u16(20), u16(20), u16(0), u16(0), u16(0), u16(0), u32(crc), u32(data.length), u32(data.length), u16(name.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(offset), name]); central.push(dir); offset += header.length + data.length; } const centralBytes = join(central), end = join([u32(0x06054b50), u16(0), u16(0), u16(entries.length), u16(entries.length), u32(centralBytes.length), u32(offset), u16(0)]); return new Blob([...local, centralBytes, end], { type: "application/zip" }); }
async function downloadAll() { if (!state.photos.length) return; const entries = state.photos.map((p, i) => ({ name: `grainroom/${filmById(p.film).id}-${String(i + 1).padStart(3, "0")}.jpg`, blob: p.blob })); const blob = await makeZip(entries); downloadBlob(blob, "grainroom-photos.zip"); }

function bind() { $$(".nav-item").forEach(b => b.addEventListener("click", () => showScreen(b.dataset.screen))); $$("[data-go]").forEach(b => b.addEventListener("click", () => showScreen("cameraScreen"))); $$(".mode-option").forEach(b => b.addEventListener("click", () => setMode(b.dataset.mode))); $("#settingsBtn").addEventListener("click", () => $("#settingsDialog").showModal()); $("#startCameraBtn").addEventListener("click", startCamera); $("#shutterBtn").addEventListener("click", capture); $("#flipCameraBtn").addEventListener("click", flipCamera); $("#flashBtn").addEventListener("click", toggleFlash); $("#filmQuickBtn").addEventListener("click", () => showScreen("filmsScreen")); $("#effectsQuickBtn").addEventListener("click", () => $("#settingsDialog").showModal()); $("#newRollBtn").addEventListener("click", openRollDialog); $("#rollForm").addEventListener("submit", async e => { e.preventDefault(); await createRoll($("#rollFilmSelect").value, $("#rollLengthSelect").value); $("#rollDialog").close(); }); $$("[data-close]").forEach(b => b.addEventListener("click", () => $("#" + b.dataset.close).close())); $("#closePhotoBtn").addEventListener("click", () => $("#photoDialog").close()); $("#downloadPhotoBtn").addEventListener("click", downloadCurrentPhoto); $("#downloadAllBtn").addEventListener("click", downloadAll); $("#rollLength").addEventListener("change", e => state.rollLength = Number(e.target.value)); ["borderToggle", "dateToggle", "leakToggle", "grainToggle", "vignetteToggle"].forEach(id => $("#" + id).addEventListener("change", renderRollInfo)); $("#installBtn").addEventListener("click", async () => { if (state.deferredInstall) { state.deferredInstall.prompt(); await state.deferredInstall.userChoice; state.deferredInstall = null; $("#installBtn").hidden = true; } }); }
function initDefaults() { const saved = JSON.parse(localStorage.getItem("grainroom-effects") || "{}"); for (const [key, value] of Object.entries(saved)) { const el = $("#" + key); if (el) el.checked = value; } $("#aspectRatio").value = localStorage.getItem("grainroom-aspect-ratio") || "3:2"; $("#aspectRatio").addEventListener("change", e => { localStorage.setItem("grainroom-aspect-ratio", e.target.value); updatePreviewRatio(); }); ["borderToggle", "dateToggle", "leakToggle", "grainToggle", "vignetteToggle"].forEach(id => { $("#" + id).addEventListener("change", () => { const data = {}; ["borderToggle", "dateToggle", "leakToggle", "grainToggle", "vignetteToggle"].forEach(k => data[k] = $("#" + k).checked); localStorage.setItem("grainroom-effects", JSON.stringify(data)); }); }); }
async function init() { bind(); initDefaults(); db = await openDB(); await refreshData(); const roll = activeRoll(); if (roll) { state.film = roll.film; state.rollLength = roll.limit; } else if (!state.rolls.length) { await createRoll("classic-chrome", 24); } renderFilms(); renderRollInfo(); updateLiveFilter(); $("#shutterBtn").disabled = true; if (!navigator.mediaDevices?.getUserMedia) { $("#cameraPlaceholder").innerHTML = "<div class='placeholder-icon'>◉</div><p>Camera API unavailable.</p><small>Open this site over HTTPS in a supported browser.</small>"; } if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(console.warn); }
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); state.deferredInstall = e; $("#installBtn").hidden = false; });
window.addEventListener("pagehide", () => { if (state.stream) state.stream.getTracks().forEach(t => t.stop()); });
init().catch(err => { console.error(err); alert("Grainroom couldn't start. Please reload the page."); });
