import { sfx } from "./audio.js";
import { initCyberVault, initThreatGlobe } from "./scene3d.js";
import { initAesLab, initStegoLab, initSqliLab, initMatrixOverlay } from "./labs.js";
import { initI18n } from "./i18n.js";

const prefersReducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.documentElement;

/* =========================================================
   DEVTOOLS CONSOLE EASTER EGG (CTF STAGE 03)
   ========================================================= */
const CTF_FLAG_1 = "FLAG{vfs_hidden_dotfile_2026}";
const CTF_FLAG_2 = "FLAG{jwt_caesar_broken_2026}";
const CTF_FLAG_3 = "FLAG{devtools_root_master_2026}";
const CTF_FLAG_3_B64 = btoa(CTF_FLAG_3);
window.__NEXUS_VAULT_KEY__ = CTF_FLAG_3_B64;

console.log(
  "%c  ASADBEK // SEC — CYBERSEC LAB  ",
  "background:#c8ff00;color:#050507;font-weight:800;font-size:14px;padding:6px 10px;"
);
console.log(
  `%c[CTF STAGE 03] DevTools tekshirganingiz uchun rahmat!\nBase64 kodlangan 3-flag: ${CTF_FLAG_3_B64}\nUni CTF Codec (Base64 -> Dekodlash) orqali oching yoki atob(window.__NEXUS_VAULT_KEY__) ni chaqiring.`,
  "color:#c8ff00;font-family:monospace;font-size:12px;"
);

/* =========================================================
   1. TOAST, CLIPBOARD, LIVE CLOCK & SCROLL PROGRESS
   ========================================================= */
const toastEl = document.getElementById("toast");
const scrollBar = document.getElementById("scroll-progress");
const clockEl = document.getElementById("live-clock");
let toastTimer = null;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2400);
}

async function copyText(value, label = "NUSXALANDI") {
  if (!value || value === "—") return;
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    const tmp = document.createElement("textarea");
    tmp.value = value;
    document.body.appendChild(tmp);
    tmp.select();
    document.execCommand("copy");
    tmp.remove();
  }
  sfx.playTick();
  showToast(label);
}

function tickClock() {
  clockEl.textContent = new Date().toTimeString().slice(0, 8);
}
tickClock();
setInterval(tickClock, 1000);

window.addEventListener(
  "scroll",
  () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    scrollBar.style.width = `${max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0}%`;
  },
  { passive: true }
);

/* =========================================================
   2. WEB AUDIO SFX TOGGLE
   ========================================================= */
const sfxBtn = document.getElementById("sfx-toggle");
const sfxLabel = document.getElementById("sfx-label");
const statAudio = document.getElementById("stat-audio");

function syncSfxUI(enabled) {
  sfxBtn.setAttribute("aria-pressed", String(enabled));
  sfxLabel.textContent = enabled ? "SFX: ON" : "SFX: OFF";
  if (statAudio) statAudio.textContent = enabled ? "ACTIVE (SYNTH)" : "STANDBY";
}

sfxBtn.addEventListener("click", () => {
  const on = sfx.toggle();
  syncSfxUI(on);
  showToast(on ? "KIBER-TOVUSHLAR YOQILDI" : "TOVUSHLAR O'CHIRILDI");
});

/* =========================================================
   3. FPS SPARKLINE & THREE.JS 3D SCENES
   ========================================================= */
const fpsCanvas = document.getElementById("fps-canvas");
const fCtx = fpsCanvas ? fpsCanvas.getContext("2d") : null;
const hudFpsEl = document.getElementById("hud-fps");
const sparkFpsEl = document.getElementById("spark-fps");
const vaultBlockedEl = document.getElementById("vault-blocked");
const fpsHistory = new Array(50).fill(60);

function drawFpsSparkline() {
  if (!fpsCanvas || !fCtx) return;
  const rgb = getComputedStyle(root).getPropertyValue("--accent-rgb").trim() || "200, 255, 0";
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = fpsCanvas.clientWidth;
  const h = fpsCanvas.clientHeight;
  if (!w || !h) return;
  if (fpsCanvas.width !== Math.floor(w * dpr)) {
    fpsCanvas.width = Math.floor(w * dpr);
    fpsCanvas.height = Math.floor(h * dpr);
  }
  fCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  fCtx.clearRect(0, 0, w, h);

  fCtx.strokeStyle = "rgba(244,244,240,0.07)";
  fCtx.lineWidth = 1;
  for (let y = 18; y < h; y += 22) {
    fCtx.beginPath();
    fCtx.moveTo(0, y);
    fCtx.lineTo(w, y);
    fCtx.stroke();
  }

  fCtx.beginPath();
  fpsHistory.forEach((v, i) => {
    const x = (i / (fpsHistory.length - 1)) * w;
    const clamped = Math.max(10, Math.min(75, v));
    const y = h - ((clamped - 10) / 65) * (h - 14) - 6;
    if (i === 0) fCtx.moveTo(x, y);
    else fCtx.lineTo(x, y);
  });
  fCtx.strokeStyle = `rgb(${rgb})`;
  fCtx.lineWidth = 2;
  fCtx.stroke();

  fCtx.lineTo(w, h);
  fCtx.lineTo(0, h);
  fCtx.closePath();
  const grad = fCtx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, `rgba(${rgb}, 0.26)`);
  grad.addColorStop(1, `rgba(${rgb}, 0)`);
  fCtx.fillStyle = grad;
  fCtx.fill();
}

// Init Hero 3D Cyber Vault
const vault3d = initCyberVault({
  canvas: document.getElementById("vault-canvas"),
  sfx,
  onStats: ({ fps, blockedCount }) => {
    if (hudFpsEl) hudFpsEl.textContent = `${fps} FPS`;
    if (sparkFpsEl) sparkFpsEl.textContent = `${fps} FPS`;
    if (vaultBlockedEl) vaultBlockedEl.textContent = String(blockedCount);
    fpsHistory.push(fps);
    fpsHistory.shift();
    drawFpsSparkline();
  },
});

// Wire 3D Vault Controls
const btnAttack = document.getElementById("btn-attack");
const btnExplode = document.getElementById("btn-explode");
const btnFirewall = document.getElementById("btn-firewall");

function handleToggleAttack(force) {
  if (!vault3d) return;
  const active = vault3d.toggleAttack(force);
  btnAttack.classList.toggle("is-active", active);
  btnAttack.querySelector("span:last-child").textContent = active ? "STOP ATTACK" : "SIMULATE ATTACK";
  showToast(active ? "HUJUM SIMULYATSIYASI FAOL!" : "HUJUM TO'XTATILDI");
}

function handleToggleExplode(force) {
  if (!vault3d) return;
  const open = vault3d.toggleExplode(force);
  btnExplode.querySelector("span").textContent = open ? "SEAL VAULT" : "EXPLODE CORE";
  showToast(open ? "3D VAULT QATLAMLARI OCHILDI" : "3D VAULT YOPILDI");
}

btnAttack.addEventListener("click", () => handleToggleAttack());
btnExplode.addEventListener("click", () => handleToggleExplode());
btnFirewall.addEventListener("click", () => {
  if (!vault3d) return;
  const on = vault3d.toggleFirewall();
  sfx.playTick();
  btnFirewall.querySelector("span").textContent = on ? "FIREWALL: ON" : "FIREWALL: OFF";
  showToast(on ? "GLSL QALQON YOQILDI" : "GLSL QALQON O'CHIRILDI");
});

// Init 3D Global Cyber Threat Globe
const threatLogEl = document.getElementById("threat-log");
const threatTotalEl = document.getElementById("threat-total");
const threatCounts = { ddos: 0, ssh: 0, sqli: 0, zeroday: 0 };
let threatTotal = 0;

const threatGlobe = initThreatGlobe({
  canvas: document.getElementById("threat-canvas"),
  onThreatLog: (ev) => {
    threatTotal++;
    threatCounts[ev.id] = (threatCounts[ev.id] || 0) + 1;
    if (threatTotalEl) threatTotalEl.textContent = String(threatTotal);
    const cntEl = document.getElementById(`cnt-${ev.id}`);
    if (cntEl) cntEl.textContent = String(threatCounts[ev.id]);

    if (threatLogEl) {
      const row = document.createElement("div");
      row.className = "tf-row";
      row.style.borderLeftColor = ev.hex;
      const t = new Date().toTimeString().slice(0, 8);
      row.innerHTML = `
        <div class="tf-row-top">
          <strong style="color:${ev.hex}">${ev.type}</strong>
          <span class="tf-meta">${t} · ${ev.port}</span>
        </div>
        <div class="tf-route">${ev.src} → ${ev.dst}</div>
      `;
      threatLogEl.prepend(row);
      while (threatLogEl.children.length > 18) threatLogEl.lastElementChild.remove();
    }
  },
});

document.querySelectorAll("[data-threat-filter]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-threat-filter]").forEach((b) => b.classList.toggle("is-active", b === btn));
    if (threatGlobe) threatGlobe.setFilter(btn.dataset.threatFilter);
    sfx.playTick();
  });
});

document.getElementById("globe-pause").addEventListener("click", (e) => {
  if (!threatGlobe) return;
  const paused = threatGlobe.togglePause();
  e.currentTarget.textContent = paused ? "RESUME" : "PAUSE";
  sfx.playTick();
});

/* =========================================================
   4. THEME PALETTE SWITCHER (SYNCED WITH BOTH 3D SCENES)
   ========================================================= */
const palBtns = [...document.querySelectorAll("[data-set-theme]")];

function applyTheme(name, announce = false) {
  if (!["acid", "phosphor", "laser", "cobalt"].includes(name)) return;
  root.dataset.theme = name;
  try { localStorage.setItem("asadbek-v4-theme", name); } catch {}
  palBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.setTheme === name));
  if (vault3d) vault3d.setTheme(name);
  if (threatGlobe) threatGlobe.setTheme(name);
  drawFpsSparkline();
  if (announce) {
    sfx.playTick();
    showToast(`PALITRA: ${name.toUpperCase()}`);
  }
}

try {
  const saved = localStorage.getItem("asadbek-v4-theme");
  if (saved) applyTheme(saved);
} catch {}
palBtns.forEach((b) => b.addEventListener("click", () => applyTheme(b.dataset.setTheme, true)));

/* =========================================================
   5. CURSOR, MAGNETIC, 3D TILT, MOBILE NAV & REVEAL
   ========================================================= */
if (matchMedia("(pointer: fine)").matches && !prefersReducedMotion) {
  const dot = document.getElementById("cursor-dot");
  const ring = document.getElementById("cursor-ring");
  let tx = -100, ty = -100, rx = -100, ry = -100;

  window.addEventListener("pointermove", (e) => {
    document.body.classList.add("has-cursor");
    tx = e.clientX;
    ty = e.clientY;
    dot.style.left = `${tx}px`;
    dot.style.top = `${ty}px`;
  });

  (function loop() {
    rx += (tx - rx) * 0.16;
    ry += (ty - ry) * 0.16;
    ring.style.left = `${rx}px`;
    ring.style.top = `${ry}px`;
    requestAnimationFrame(loop);
  })();

  document.querySelectorAll("a, button, label, input, textarea").forEach((el) => {
    el.addEventListener("pointerenter", () => ring.classList.add("is-active"));
    el.addEventListener("pointerleave", () => ring.classList.remove("is-active"));
  });

  document.querySelectorAll(".magnetic").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.14}px, ${(e.clientY - r.top - r.height / 2) * 0.14}px)`;
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });

  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${px * 4}deg) rotateX(${-py * 4}deg)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  });
}

const menuToggle = document.getElementById("menu-toggle");
const navMenu = document.getElementById("nav-menu");
menuToggle.addEventListener("click", () => {
  const open = navMenu.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
navMenu.querySelectorAll("a").forEach((a) => {
  a.addEventListener("click", () => {
    navMenu.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

const revealEls = document.querySelectorAll(".reveal");
if (!prefersReducedMotion && "IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.08 }
  );
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-visible"));
}

/* =========================================================
   6. HERO SCRAMBLE DECODE
   ========================================================= */
function caesar(text, key) {
  const k = ((key % 26) + 26) % 26;
  return text.replace(/[a-z]/gi, (c) => {
    const base = c <= "Z" ? 65 : 97;
    return String.fromCharCode(((c.charCodeAt(0) - base + k) % 26) + base);
  });
}

const nameEls = [...document.querySelectorAll("[data-name]")];
const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%@";
let decodeTimer = null;

function runHeroDecode() {
  clearInterval(decodeTimer);
  if (prefersReducedMotion) {
    nameEls.forEach((el) => { el.textContent = el.dataset.name; });
    return;
  }
  let frame = 0;
  const maxFrames = 24;
  decodeTimer = setInterval(() => {
    frame++;
    nameEls.forEach((el) => {
      const target = el.dataset.name;
      const locked = Math.floor((frame / maxFrames) * target.length);
      let out = "";
      for (let i = 0; i < target.length; i++) {
        out += i < locked ? target[i] : SCRAMBLE_CHARS[(frame * 7 + i * 13) % SCRAMBLE_CHARS.length];
      }
      el.textContent = out;
    });
    if (frame >= maxFrames) {
      clearInterval(decodeTimer);
      nameEls.forEach((el) => { el.textContent = el.dataset.name; });
    }
  }, 34);
}
runHeroDecode();
document.getElementById("replay-decode").addEventListener("click", () => {
  sfx.playAvalanche();
  runHeroDecode();
});

/* =========================================================
   7. 3-STAGE "HACK THIS PORTFOLIO" MINI CTF ENGINE
   ========================================================= */
const CTF_FLAGS = {
  1: CTF_FLAG_1,
  2: CTF_FLAG_2,
  3: CTF_FLAG_3,
};

let solvedStages = new Set();
try {
  const saved = JSON.parse(localStorage.getItem("asadbek-v4-ctf") || "[]");
  if (Array.isArray(saved)) solvedStages = new Set(saved);
} catch {}

const ctfScoreEl = document.getElementById("ctf-score");
const ctfFillEl = document.getElementById("ctf-fill");
const ctfStatusEl = document.getElementById("ctf-status-text");
const heroCtfEl = document.getElementById("hero-ctf-progress");
const vaultRootBadge = document.getElementById("vault-root-badge");
const rootBanner = document.getElementById("root-banner");
const ctfInput = document.getElementById("ctf-input");

function renderCtfState(justUnlockedRoot = false) {
  const count = solvedStages.size;
  const pct = Math.round((count / 3) * 100);
  ctfScoreEl.textContent = `${count} / 3`;
  ctfFillEl.style.width = `${pct}%`;
  heroCtfEl.textContent = count === 3 ? "ROOT ACCESS GRANTED" : `${count} / 3 FLAGS SOLVED`;

  [1, 2, 3].forEach((n) => {
    const card = document.getElementById(`ctf-stage-${n}`);
    const badge = document.querySelector(`[data-badge="${n}"]`);
    const ok = solvedStages.has(n);
    card.classList.toggle("is-solved", ok);
    badge.textContent = ok ? "SOLVED ✓" : "LOCKED";
  });

  if (count === 3) {
    ctfStatusEl.textContent = "ROOT ACCESS GRANTED — 3D VAULT OCHILDI!";
    vaultRootBadge.textContent = "STATE: ROOT UNLOCKED";
    rootBanner.hidden = false;
    if (justUnlockedRoot && vault3d) {
      vault3d.triggerRootUnlock();
      btnExplode.querySelector("span").textContent = "SEAL VAULT";
    }
  } else {
    ctfStatusEl.textContent = `${3 - count} TA FLAG QOLDI -> 3D VAULT ROOT OCHILADI`;
    vaultRootBadge.textContent = `FLAGS: ${count}/3`;
    rootBanner.hidden = true;
  }

  try { localStorage.setItem("asadbek-v4-ctf", JSON.stringify([...solvedStages])); } catch {}
}

function submitFlag(raw) {
  const val = raw.trim();
  if (!val) return { ok: false, msg: "Flag kiriting: FLAG{...}" };
  const entry = Object.entries(CTF_FLAGS).find(([, f]) => f.toLowerCase() === val.toLowerCase());
  if (!entry) {
    sfx.playError();
    showToast("NOTO'G'RI FLAG — QAYTA URINING");
    return { ok: false, msg: "[ERR] Flag noto'g'ri. Maslahatlarni ko'ring." };
  }
  const stageNum = Number(entry[0]);
  if (solvedStages.has(stageNum)) {
    sfx.playTick();
    showToast(`STAGE 0${stageNum} ALLAQACHON YECHILGAN`);
    return { ok: true, msg: `[INFO] Stage 0${stageNum} allaqachon tasdiqlangan.` };
  }
  solvedStages.add(stageNum);
  const allDone = solvedStages.size === 3;
  if (allDone) {
    sfx.playRootUnlocked();
    showToast("ROOT ACCESS GRANTED! 3D VAULT OCHILDI!");
  } else {
    sfx.playSuccess();
    showToast(`STAGE 0${stageNum} TASDIQLANDI! (${solvedStages.size}/3)`);
  }
  renderCtfState(allDone);
  return {
    ok: true,
    msg: allDone
      ? "[ROOT] Barcha 3 flag tasdiqlandi! 3D Vault ochildi."
      : `[OK] Stage 0${stageNum} flag qabul qilindi (${solvedStages.size}/3).`,
  };
}

document.getElementById("ctf-form").addEventListener("submit", (e) => {
  e.preventDefault();
  submitFlag(ctfInput.value);
  ctfInput.value = "";
});

document.getElementById("ctf-hint-btn").addEventListener("click", () => {
  sfx.playTick();
  if (!solvedStages.has(1)) showToast("HINT 1: Terminalda 'cat .secret' deb yozing");
  else if (!solvedStages.has(2)) showToast("HINT 2: JWT ichidagi ctf_rot7 ni Sezar (Ochish, kalit=7) bilan oching");
  else if (!solvedStages.has(3)) showToast("HINT 3: F12 Console'dagi Base64 ni CTF Codec (Dekodlash) bilan oching");
  else showToast("BARCHA 3 STAGE YECHILGAN!");
});

document.getElementById("copy-ctf-badge").addEventListener("click", () => {
  copyText(
    `[VERIFIED HACKER] Asadbek CyberSec Lab CTF 3/3 ROOT UNLOCKED — ${new Date().toISOString().slice(0, 10)}`,
    "SERTIFIKAT NUSXALANDI!"
  );
});

renderCtfState(false);

/* =========================================================
   8. SLIDING WORKBENCH TABS
   ========================================================= */
const tabButtons = [...document.querySelectorAll(".wb-tab")];
const tabPanels = [...document.querySelectorAll(".wb-panel")];
const tabSlider = document.getElementById("wb-tab-slider");

function positionTabSlider(btn) {
  if (!btn || !tabSlider) return;
  tabSlider.style.width = `${btn.offsetWidth}px`;
  tabSlider.style.transform = `translateX(${btn.offsetLeft}px)`;
}

function activateTab(tabId, scroll = false) {
  const targetBtn = document.getElementById(tabId);
  if (!targetBtn) return;
  const panelId = targetBtn.getAttribute("aria-controls");
  tabButtons.forEach((b) => {
    const active = b === targetBtn;
    b.classList.toggle("is-active", active);
    b.setAttribute("aria-selected", String(active));
  });
  tabPanels.forEach((p) => {
    const active = p.id === panelId;
    p.hidden = !active;
    p.classList.toggle("is-active", active);
  });
  positionTabSlider(targetBtn);
  sfx.playTick();
  if (scroll) document.getElementById("shifr").scrollIntoView({ behavior: "smooth" });
}

tabButtons.forEach((b) => b.addEventListener("click", () => activateTab(b.id)));
document.getElementById("jump-ctf-jwt").addEventListener("click", () => activateTab("tab-jwt", true));
document.getElementById("jump-ctf-codec").addEventListener("click", () => activateTab("tab-encoder", true));
window.addEventListener("resize", () => positionTabSlider(document.querySelector(".wb-tab.is-active")));
requestAnimationFrame(() => positionTabSlider(document.querySelector(".wb-tab.is-active")));

/* =========================================================
   9. WEB CRYPTO SHA-256/512 + AVALANCHE MATRIX
   ========================================================= */
async function shaHex(algo, text) {
  if (!crypto.subtle) return "SubtleCrypto faqat HTTPS/localhost da ishlaydi";
  const buf = await crypto.subtle.digest(algo, new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const hashInput = document.getElementById("hash-input");
const bitGrid = document.getElementById("bit-grid");
const avalancheStat = document.getElementById("avalanche-stat");
const hashEls = {
  sha256: document.getElementById("out-sha256"),
  sha512: document.getElementById("out-sha512"),
  sha384: document.getElementById("out-sha384"),
  sha1: document.getElementById("out-sha1"),
};

const bitCells = [];
for (let i = 0; i < 256; i++) {
  const cell = document.createElement("div");
  cell.className = "bit-cell";
  bitGrid.appendChild(cell);
  bitCells.push(cell);
}

let prevBits = null;
function hexToBits(hex) {
  const bits = [];
  for (let i = 0; i < hex.length; i++) {
    const n = parseInt(hex[i], 16);
    bits.push((n >> 3) & 1, (n >> 2) & 1, (n >> 1) & 1, n & 1);
  }
  return bits;
}

async function updateHashes() {
  const txt = hashInput.value;
  if (!crypto.subtle) {
    Object.values(hashEls).forEach((el) => { el.textContent = "HTTPS / localhost talab qilinadi"; });
    return;
  }
  const [h256, h512, h384, h1] = await Promise.all([
    shaHex("SHA-256", txt),
    shaHex("SHA-512", txt),
    shaHex("SHA-384", txt),
    shaHex("SHA-1", txt),
  ]);
  hashEls.sha256.textContent = h256;
  hashEls.sha512.textContent = h512;
  hashEls.sha384.textContent = h384;
  hashEls.sha1.textContent = h1;

  const bits = hexToBits(h256);
  let flipped = 0;
  bits.forEach((b, i) => {
    const changed = prevBits ? prevBits[i] !== b : false;
    if (changed) flipped++;
    bitCells[i].classList.toggle("is-one", b === 1);
    bitCells[i].classList.toggle("is-flipped", changed);
  });
  avalancheStat.textContent = prevBits
    ? `${flipped}/256 BIT O'ZGARDI (${Math.round((flipped / 256) * 100)}%)`
    : "256-BIT LIVE";
  prevBits = bits;
}

hashInput.addEventListener("input", updateHashes);
document.getElementById("hash-avalanche-demo").addEventListener("click", () => {
  const cur = hashInput.value;
  hashInput.value = cur.endsWith("!") ? cur.slice(0, -1) : `${cur}!`;
  sfx.playAvalanche();
  updateHashes();
  showToast("AVALANCHE: 1 BIT MUTATSIYA BAJARILDI");
});
document.querySelectorAll("[data-copy-hash]").forEach((btn) => {
  btn.addEventListener("click", () => copyText(hashEls[btn.dataset.copyHash].textContent, `${btn.dataset.copyHash.toUpperCase()} NUSXALANDI`));
});
updateHashes();

/* =========================================================
   10. CAESAR + FREQUENCY SPECTRUM + BRUTE FORCE
   ========================================================= */
const matnEl = document.getElementById("matn");
const kalitEl = document.getElementById("kalit");
const qadamEl = document.getElementById("qadam");
const natijaEl = document.getElementById("natija");
const matnNomiEl = document.getElementById("matn-nomi");
const resultBadgeEl = document.getElementById("result-badge");
const charCounterEl = document.getElementById("char-counter");
const shiftMapEl = document.getElementById("shift-map");
const freqBarsEl = document.getElementById("freq-bars");
const freqTopEl = document.getElementById("freq-top");
const bruteToggleEl = document.getElementById("brute-toggle");
const bruteListEl = document.getElementById("brute-list");
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const isDecrypting = () => document.querySelector("[name=rejim]:checked").value === "ochish";

function renderFrequency(sourceText) {
  const counts = new Array(26).fill(0);
  let total = 0;
  for (const ch of sourceText.toUpperCase()) {
    const idx = ch.charCodeAt(0) - 65;
    if (idx >= 0 && idx < 26) { counts[idx]++; total++; }
  }
  const max = Math.max(1, ...counts);
  let topIdx = -1, topCount = 0;
  freqBarsEl.innerHTML = "";
  counts.forEach((c, i) => {
    if (c > topCount) { topCount = c; topIdx = i; }
    const col = document.createElement("div");
    col.className = "freq-col";
    const bar = document.createElement("div");
    bar.className = `freq-bar${c > 0 ? " has-val" : ""}`;
    bar.style.height = c > 0 ? `${Math.max(14, (c / max) * 100)}%` : "2px";
    const lbl = document.createElement("span");
    lbl.className = "freq-lbl";
    lbl.textContent = ALPHABET[i];
    col.append(bar, lbl);
    freqBarsEl.appendChild(col);
  });
  freqTopEl.textContent = topIdx >= 0 ? `Eng ko'p: ${ALPHABET[topIdx]} (${Math.round((topCount / total) * 100)}%)` : "Eng ko'p: —";
}

function renderShiftMap(effectiveShift, sourceText) {
  const used = new Set(sourceText.toUpperCase().replace(/[^A-Z]/g, ""));
  shiftMapEl.innerHTML = "";
  for (let i = 0; i < 26; i++) {
    const src = ALPHABET[i];
    const dst = ALPHABET[(i + effectiveShift + 26) % 26];
    const cell = document.createElement("div");
    cell.className = `shift-cell${used.has(src) ? " is-used" : ""}`;
    cell.innerHTML = `<span>${src}</span><b>${dst}</b>`;
    shiftMapEl.appendChild(cell);
  }
}

function renderBruteForce(sourceText, currentShift, decryptMode) {
  if (bruteListEl.hidden) return;
  bruteListEl.innerHTML = "";
  for (let k = 1; k <= 25; k++) {
    const row = document.createElement("div");
    row.className = `brute-row${k === currentShift ? " is-current" : ""}`;
    const ks = document.createElement("span");
    ks.className = "brute-key";
    ks.textContent = `K=${String(k).padStart(2, "0")}`;
    const ts = document.createElement("span");
    ts.textContent = caesar(sourceText, decryptMode ? 26 - k : k) || "—";
    row.append(ks, ts);
    bruteListEl.appendChild(row);
  }
}

function updateCaesar() {
  const shift = Number(kalitEl.value);
  const decrypt = isDecrypting();
  const effective = decrypt ? 26 - shift : shift;
  qadamEl.textContent = shift;
  charCounterEl.textContent = `${matnEl.value.length} / 240`;
  matnNomiEl.textContent = decrypt ? "SHIFRLANGAN XABAR" : "XABAR";
  resultBadgeEl.textContent = decrypt ? "OCHILGAN XABAR" : "SHIFRLANGAN NATIJA";
  const out = caesar(matnEl.value, effective);
  natijaEl.textContent = out || "—";
  renderFrequency(out);
  renderShiftMap(effective, matnEl.value);
  renderBruteForce(matnEl.value, shift, decrypt);
}

document.querySelectorAll("[name=rejim]").forEach((r) => r.addEventListener("change", () => {
  if (natijaEl.textContent && natijaEl.textContent !== "—") matnEl.value = natijaEl.textContent;
  updateCaesar();
}));
matnEl.addEventListener("input", updateCaesar);
kalitEl.addEventListener("input", updateCaesar);
document.getElementById("key-dec").addEventListener("click", () => { kalitEl.value = Math.max(1, Number(kalitEl.value) - 1); updateCaesar(); });
document.getElementById("key-inc").addEventListener("click", () => { kalitEl.value = Math.min(25, Number(kalitEl.value) + 1); updateCaesar(); });
document.getElementById("swap-caesar").addEventListener("click", () => {
  if (!natijaEl.textContent || natijaEl.textContent === "—") return;
  matnEl.value = natijaEl.textContent;
  const next = isDecrypting() ? "shifrlash" : "ochish";
  document.querySelector(`[name=rejim][value="${next}"]`).checked = true;
  updateCaesar();
});
document.getElementById("copy-caesar").addEventListener("click", () => copyText(natijaEl.textContent, "SHIFR NUSXALANDI"));
bruteToggleEl.addEventListener("click", () => {
  const open = bruteListEl.hidden;
  bruteListEl.hidden = !open;
  bruteToggleEl.setAttribute("aria-expanded", String(open));
  bruteToggleEl.querySelector(".brute-arrow").textContent = open ? "−" : "+";
  if (open) renderBruteForce(matnEl.value, Number(kalitEl.value), isDecrypting());
});
updateCaesar();

/* =========================================================
   11. JWT X-RAY (WITH EMBEDDED CTF STAGE 02 CLAIM)
   ========================================================= */
const jwtInput = document.getElementById("jwt-input");
const jwtHeaderOut = document.getElementById("jwt-header-out");
const jwtPayloadOut = document.getElementById("jwt-payload-out");
const jwtSigOut = document.getElementById("jwt-sig-out");
const jwtStatus = document.getElementById("jwt-status");

function b64UrlEncode(obj) {
  let bin = "";
  new TextEncoder().encode(JSON.stringify(obj)).forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function b64UrlDecode(str) {
  let s = str.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  return new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)));
}

const SAMPLE_JWT = [
  b64UrlEncode({ alg: "HS256", typ: "JWT" }),
  b64UrlEncode({
    sub: "asadbek678",
    name: "Asadbek Tursunbayev",
    role: "cybersec_builder",
    ctf_rot7: caesar(CTF_FLAG_2, 7),
    ctf_hint: "Sezar shifri -> Ochish -> Kalit: 7",
    iat: Math.floor(Date.now() / 1000),
  }),
  "SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c",
].join(".");

function inspectJwt() {
  const parts = jwtInput.value.trim().split(".");
  if (parts.length !== 3) {
    jwtStatus.className = "jwt-status is-err";
    jwtStatus.textContent = "[ERR] JWT 3 qismdan iborat bo'lishi kerak.";
    jwtHeaderOut.textContent = "—";
    jwtPayloadOut.textContent = "—";
    jwtSigOut.textContent = "—";
    return;
  }
  try {
    const h = JSON.parse(b64UrlDecode(parts[0]));
    const p = JSON.parse(b64UrlDecode(parts[1]));
    jwtHeaderOut.textContent = JSON.stringify(h, null, 2);
    jwtPayloadOut.textContent = JSON.stringify(p, null, 2);
    jwtSigOut.textContent = parts[2];
    jwtStatus.className = "jwt-status";
    jwtStatus.textContent = `[OK] ALG=${h.alg || "?"} · LOKAL DEKODLANDI`;
  } catch {
    jwtStatus.className = "jwt-status is-err";
    jwtStatus.textContent = "[ERR] Base64URL yoki JSON buzilgan.";
  }
}
jwtInput.value = SAMPLE_JWT;
jwtInput.addEventListener("input", inspectJwt);
document.getElementById("jwt-sample").addEventListener("click", () => { jwtInput.value = SAMPLE_JWT; inspectJwt(); });
document.getElementById("copy-jwt-h").addEventListener("click", () => copyText(jwtHeaderOut.textContent, "HEADER NUSXALANDI"));
document.getElementById("copy-jwt-p").addEventListener("click", () => copyText(jwtPayloadOut.textContent, "PAYLOAD NUSXALANDI"));
inspectJwt();

/* =========================================================
   12. PASSWORD ENTROPY & CTF CODEC
   ========================================================= */
const pwInput = document.getElementById("pw-input");
const pwGenLen = document.getElementById("pw-gen-len");
const pwGenLenVal = document.getElementById("pw-gen-len-val");
const pwVerdict = document.getElementById("pw-verdict");
const pwBars = document.getElementById("pw-bars");
const pwEntropy = document.getElementById("pw-entropy");
const pwLength = document.getElementById("pw-length");
const pwCrack = document.getElementById("pw-crack");
const pwChecklist = document.getElementById("pw-checklist");

function formatCrackTime(bits) {
  if (bits <= 0) return "—";
  const s = Math.pow(2, bits) / 1e10;
  if (s < 1) return "< 1 soniya";
  if (s < 60) return `${Math.round(s)} soniya`;
  if (s < 3600) return `${Math.round(s / 60)} daqiqa`;
  if (s < 86400) return `${Math.round(s / 3600)} soat`;
  if (s < 31536000) return `${Math.round(s / 86400)} kun`;
  const y = s / 31536000;
  if (y < 1e3) return `${Math.round(y)} yil`;
  if (y < 1e6) return `${Math.round(y / 1e3)} ming yil`;
  if (y < 1e9) return `${Math.round(y / 1e6)} mln yil`;
  return "Asrlar";
}

function analyzePassword() {
  const pw = pwInput.value;
  const checks = {
    len: pw.length >= 12,
    upper: /[A-Z]/.test(pw),
    lower: /[a-z]/.test(pw),
    num: /[0-9]/.test(pw),
    sym: /[^A-Za-z0-9]/.test(pw),
    uniq: new Set(pw).size >= 8,
  };
  pwChecklist.querySelectorAll("li").forEach((li) => li.classList.toggle("is-pass", Boolean(checks[li.dataset.rule])));
  let pool = 0;
  if (checks.lower) pool += 26;
  if (checks.upper) pool += 26;
  if (checks.num) pool += 10;
  if (checks.sym) pool += 32;
  const bits = pw.length && pool ? Math.round(pw.length * Math.log2(pool)) : 0;
  pwEntropy.textContent = `${bits} bit`;
  pwLength.textContent = `${pw.length} belgi`;
  pwCrack.textContent = formatCrackTime(bits);
  let lv = 0, txt = "BO'SH";
  if (pw.length) {
    if (bits < 40) { lv = 1; txt = "ZAIF"; }
    else if (bits < 60) { lv = 2; txt = "O'RTACHA"; }
    else if (bits < 84) { lv = 3; txt = "KUCHLI"; }
    else { lv = 4; txt = "A'LO"; }
  }
  pwBars.dataset.level = String(lv);
  pwVerdict.textContent = txt;
}

function generateStrongPassword(len = Number(pwGenLen.value)) {
  const sets = ["ABCDEFGHJKLMNPQRSTUVWXYZ", "abcdefghijkmnopqrstuvwxyz", "23456789", "!@#$%^&*-_=+"];
  const all = sets.join("");
  const buf = new Uint32Array(len);
  crypto.getRandomValues(buf);
  const chars = sets.map((s, i) => s[buf[i] % s.length]);
  for (let i = sets.length; i < len; i++) chars.push(all[buf[i] % all.length]);
  const sh = new Uint32Array(len);
  crypto.getRandomValues(sh);
  for (let i = len - 1; i > 0; i--) {
    const j = sh[i] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

pwGenLen.addEventListener("input", () => { pwGenLenVal.textContent = pwGenLen.value; });
pwInput.addEventListener("input", analyzePassword);
document.getElementById("pw-generate").addEventListener("click", () => {
  pwInput.value = generateStrongPassword();
  analyzePassword();
  sfx.playAvalanche();
  showToast("YANGI CSPRNG PAROL YARATILDI");
});
document.getElementById("pw-toggle").addEventListener("click", (e) => {
  const h = pwInput.type === "password";
  pwInput.type = h ? "text" : "password";
  e.currentTarget.textContent = h ? "HIDE" : "SHOW";
});
document.getElementById("pw-copy").addEventListener("click", () => copyText(pwInput.value, "PAROL NUSXALANDI"));
pwInput.value = generateStrongPassword(20);
analyzePassword();

const encInput = document.getElementById("enc-input");
const encOutput = document.getElementById("enc-output");
const encBadge = document.getElementById("enc-badge");
const MORSE = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....",
  I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.",
  Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-",
  Y: "-.--", Z: "--..", 0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-",
  5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----.", " ": "/",
};
const MORSE_REV = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));

function utf8ToB64(str) {
  let bin = "";
  new TextEncoder().encode(str).forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin);
}
function b64ToUtf8(b64) { return new TextDecoder().decode(Uint8Array.from(atob(b64.trim()), (c) => c.charCodeAt(0))); }
function utf8ToHex(str) { return [...new TextEncoder().encode(str)].map((b) => b.toString(16).padStart(2, "0")).join(" "); }
function hexToUtf8(hex) {
  const clean = hex.replace(/[^0-9a-f]/gi, "");
  if (!clean.length || clean.length % 2 !== 0) throw new Error();
  const arr = new Uint8Array(clean.length / 2);
  for (let i = 0; i < clean.length; i += 2) arr[i / 2] = parseInt(clean.slice(i, i + 2), 16);
  return new TextDecoder().decode(arr);
}
function utf8ToBin(str) { return [...new TextEncoder().encode(str)].map((b) => b.toString(2).padStart(8, "0")).join(" "); }
function binToUtf8(bin) {
  const parts = bin.trim().split(/\s+/).filter(Boolean);
  if (!parts.length || parts.some((p) => !/^[01]{1,8}$/.test(p))) throw new Error();
  return new TextDecoder().decode(new Uint8Array(parts.map((p) => parseInt(p, 2))));
}

function updateEncoder() {
  const fmt = document.querySelector("[name=enc-format]:checked").value;
  const mode = document.querySelector("[name=enc-mode]:checked").value;
  const val = encInput.value;
  encBadge.textContent = `${fmt.toUpperCase()} // ${mode === "encode" ? "KODLANGAN" : "DEKODLANGAN"}`;
  if (!val) { encOutput.textContent = "—"; return; }
  try {
    let res = "";
    if (fmt === "base64") res = mode === "encode" ? utf8ToB64(val) : b64ToUtf8(val);
    else if (fmt === "hex") res = mode === "encode" ? utf8ToHex(val) : hexToUtf8(val);
    else if (fmt === "binary") res = mode === "encode" ? utf8ToBin(val) : binToUtf8(val);
    else if (fmt === "url") res = mode === "encode" ? encodeURIComponent(val) : decodeURIComponent(val);
    else if (fmt === "morse") res = mode === "encode"
      ? [...val.toUpperCase()].map((c) => MORSE[c] || c).join(" ")
      : val.trim().split(/\s+/).map((tok) => MORSE_REV[tok] || tok).join("");
    else if (fmt === "rot13") res = caesar(val, 13);
    else if (fmt === "reverse") res = [...val].reverse().join("");
    encOutput.textContent = res;
  } catch {
    encOutput.textContent = "[ERR] Format noto'g'ri.";
  }
}
encInput.addEventListener("input", updateEncoder);
document.querySelectorAll("[name=enc-format], [name=enc-mode]").forEach((el) => el.addEventListener("change", updateEncoder));
document.getElementById("swap-enc").addEventListener("click", () => {
  const out = encOutput.textContent;
  if (!out || out === "—" || out.startsWith("[ERR]")) return;
  encInput.value = out;
  const next = document.querySelector("[name=enc-mode]:checked").value === "encode" ? "decode" : "encode";
  document.querySelector(`[name=enc-mode][value="${next}"]`).checked = true;
  updateEncoder();
});
document.getElementById("copy-enc").addEventListener("click", () => copyText(encOutput.textContent, "NATIJA NUSXALANDI"));
updateEncoder();

/* =========================================================
   13. ZSH TERMINAL (WITH CTF UNLOCK & 3D VAULT COMMANDS)
   ========================================================= */
const termOut = document.getElementById("terminal-output");
const termForm = document.getElementById("terminal-form");
const termInput = document.getElementById("terminal-input");
const termHistory = [];
let historyIdx = -1;

const VFS = {
  "about.md": "# Asadbek Tursunbayev\nYo'nalish: Kiberxavfsizlik, 3D WebGL vizuallash va kriptografiya.",
  "skills.json": JSON.stringify({ active: ["Linux", "Bash", "TCP/IP"], next: ["Python", "OWASP", "CTF"], webgl: "Three.js + GLSL" }, null, 2),
  ".secret": `[CTF STAGE 01 FLAG]\n${CTF_FLAG_1}\nTopshirish uchun yozing: unlock ${CTF_FLAG_1}`,
};
const CMDS = [
  "help", "whoami", "neofetch", "ls -la", "cat about.md", "cat skills.json", "cat .secret",
  "unlock ", "attack", "explode", "matrix", "sfx on", "sfx off", "lang uz", "lang en", "lang ru",
  "hash ", "theme acid", "theme phosphor", "theme laser", "theme cobalt", "clear",
];

function pushTerm(cmd, output, isErr = false) {
  const line = document.createElement("div");
  line.className = "t-line";
  line.innerHTML = `<span class="t-p">asadbek@sec</span> <span class="t-d">~/lab</span> <span class="t-a">❯</span> <span class="t-c"></span>`;
  line.querySelector(".t-c").textContent = cmd;
  termOut.appendChild(line);
  if (output !== null) {
    const o = document.createElement("div");
    o.className = `t-out ${isErr ? "t-err" : ""}`;
    o.textContent = output;
    termOut.appendChild(o);
  }
  termOut.scrollTop = termOut.scrollHeight;
}

async function execCmd(raw) {
  const input = raw.trim();
  if (!input) return;
  sfx.playKey();
  termHistory.unshift(input);
  historyIdx = -1;

  const [cmd, ...rest] = input.split(/\s+/);
  const arg = rest.join(" ");
  const low = cmd.toLowerCase();

  if (low === "clear") { termOut.innerHTML = ""; pushTerm("clear", "[OK] Tozalandi."); return; }
  if (low === "help") {
    pushTerm(input, "ls -la | cat <fayl> | unlock <FLAG> | attack | explode | matrix | sfx on/off | lang <uz|en|ru> | hash <matn> | theme <acid|phosphor|laser|cobalt> | neofetch | clear");
    return;
  }
  if (low === "whoami") { pushTerm(input, "asadbek — CyberSec Engineer in Progress (@asadbek678)"); return; }
  if (low === "neofetch") {
    pushTerm(input, `  /\\   USER:   asadbek@nexus-sec\n /  \\  3D GPU: Three.js + GLSL Ripple Shader\n/____\\ CRYPTO: SubtleCrypto SHA-256/512\n\\    / CTF:    ${solvedStages.size}/3 FLAGS\n \\__/  THEME:  ${root.dataset.theme.toUpperCase()}`);
    return;
  }
  if (low === "ls") {
    pushTerm(input, arg.includes("a") ? "drwxr-xr-x  roadmap/\n-rw-r--r--  about.md\n-rw-r--r--  skills.json\n-rw-------  .secret" : "roadmap/   about.md   skills.json");
    return;
  }
  if (low === "cat") {
    if (VFS[arg]) pushTerm(input, VFS[arg]);
    else pushTerm(input, `cat: ${arg || "?"}: fayl topilmadi (about.md, skills.json, .secret)`, true);
    return;
  }
  if (low === "unlock") {
    const res = submitFlag(arg);
    pushTerm(input, res.msg, !res.ok);
    return;
  }
  if (low === "attack") {
    if (vault3d) {
      vault3d.burstAttack(6);
      window.scrollTo({ top: 0, behavior: "smooth" });
      pushTerm(input, "[3D VAULT] 6 ta lazer hujum paketi uchirildi!");
    }
    return;
  }
  if (low === "explode") {
    handleToggleExplode();
    window.scrollTo({ top: 0, behavior: "smooth" });
    pushTerm(input, "[3D VAULT] Qatlam holati almashtirildi.");
    return;
  }
  if (low === "matrix") {
    matrixOverlay.open();
    pushTerm(input, "[MATRIX] Cyber Rain ishga tushirildi (Esc = chiqish).");
    return;
  }
  if (low === "lang") {
    const l = arg.toLowerCase();
    if (["uz", "en", "ru"].includes(l)) {
      i18n.applyLang(l, true);
      pushTerm(input, `[I18N] Til o'zgartirildi: ${l.toUpperCase()}`);
    } else pushTerm(input, "Tillar: uz, en, ru", true);
    return;
  }
  if (low === "sfx") {
    const on = arg.toLowerCase() !== "off";
    syncSfxUI(sfx.setEnabled(on));
    pushTerm(input, `[AUDIO] Web Audio SFX: ${on ? "ON" : "OFF"}`);
    return;
  }
  if (low === "hash") {
    if (!arg) pushTerm(input, "Foydalanish: hash <matn>", true);
    else pushTerm(input, `SHA-256("${arg}"):\n${await shaHex("SHA-256", arg)}`);
    return;
  }
  if (low === "theme") {
    if (["acid", "phosphor", "laser", "cobalt"].includes(arg.toLowerCase())) {
      applyTheme(arg.toLowerCase(), true);
      pushTerm(input, `[OK] Palitra: ${arg.toUpperCase()}`);
    } else pushTerm(input, "Palitralar: acid, phosphor, laser, cobalt", true);
    return;
  }
  pushTerm(input, `zsh: buyruq topilmadi: ${cmd} ("help" yozing)`, true);
}

termForm.addEventListener("submit", (e) => { e.preventDefault(); execCmd(termInput.value); termInput.value = ""; });
termInput.addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp" && historyIdx + 1 < termHistory.length) { e.preventDefault(); termInput.value = termHistory[++historyIdx]; }
  else if (e.key === "ArrowDown") { e.preventDefault(); termInput.value = historyIdx > 0 ? termHistory[--historyIdx] : (historyIdx = -1, ""); }
  else if (e.key === "Tab") {
    e.preventDefault();
    const v = termInput.value.toLowerCase();
    const hit = v && CMDS.find((c) => c.startsWith(v));
    if (hit) termInput.value = hit;
  }
});
document.querySelectorAll(".chip-btn").forEach((b) => b.addEventListener("click", () => execCmd(b.dataset.cmd)));

/* =========================================================
   14. TELEMETRY & ROADMAP PERSISTENCE
   ========================================================= */
document.getElementById("tele-proto").textContent = location.protocol.replace(":", "").toUpperCase();
document.getElementById("tele-secure").textContent = window.isSecureContext ? "Secure Context" : "Local Context";
document.getElementById("tele-crypto").textContent = crypto.subtle ? "SubtleCrypto OK" : "CSPRNG";
document.getElementById("tele-hw").textContent = `${navigator.hardwareConcurrency || "N/A"} YADRO`;
document.getElementById("tele-screen").textContent = `${screen.width}×${screen.height} · ${devicePixelRatio || 1}x`;
document.getElementById("tele-tz").textContent = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
document.getElementById("tele-lang").textContent = `${navigator.language || "uz"} · 0 Trackers`;

const cbs = [...document.querySelectorAll("[data-ms]")];
const roadPct = document.getElementById("road-pct");
const roadFill = document.getElementById("road-fill");
const roadCount = document.getElementById("road-count");

function syncRoadmap() {
  const done = cbs.filter((c) => c.checked).length;
  const pct = Math.round((done / cbs.length) * 100);
  roadPct.textContent = `${pct}%`;
  roadFill.style.width = `${pct}%`;
  roadCount.textContent = `${done} / ${cbs.length} BOSQICH BAJARILDI`;
  const st = {};
  cbs.forEach((c) => { st[c.dataset.ms] = c.checked; });
  try { localStorage.setItem("asadbek-v4-roadmap", JSON.stringify(st)); } catch {}
}
try {
  const saved = JSON.parse(localStorage.getItem("asadbek-v4-roadmap") || "null");
  if (saved) cbs.forEach((c) => { if (c.dataset.ms in saved) c.checked = Boolean(saved[c.dataset.ms]); });
} catch {}
cbs.forEach((c) => c.addEventListener("change", () => { sfx.playTick(); syncRoadmap(); }));
syncRoadmap();

/* =========================================================
   15. CTRL+K COMMAND PALETTE
   ========================================================= */
const cmdkModal = document.getElementById("cmdk-modal");
const cmdkInput = document.getElementById("cmdk-input");
const cmdkList = document.getElementById("cmdk-list");
let sel = 0;

const PALETTE = [
  { title: "3D Vault: Hujum simulyatsiyasi (Simulate Attack)", group: "3D GPU", run: () => { window.scrollTo({ top: 0, behavior: "smooth" }); handleToggleAttack(true); } },
  { title: "3D Vault: Qatlamlarni ochish (Explode Core)", group: "3D GPU", run: () => { window.scrollTo({ top: 0, behavior: "smooth" }); handleToggleExplode(); } },
  { title: "3D Global Threat Globe (Lazer Xarita)", group: "3D GPU", run: () => document.getElementById("threat-globe").scrollIntoView({ behavior: "smooth" }) },
  { title: "Matrix Rain / Cyber Scan (Full-Screen)", group: "FX", run: () => matrixOverlay.open() },
  { title: "Hack This Portfolio — 3 bosqichli Mini CTF", group: "CTF", run: () => document.getElementById("ctf-arena").scrollIntoView({ behavior: "smooth" }) },
  { title: "Kiber-tovushlarni yoqish / o'chirish (Web Audio SFX)", group: "AUDIO", run: () => syncSfxUI(sfx.toggle()) },
  { title: "AES-256-GCM + PBKDF2 Shifrlash & Fayl Qulflash", group: "KRIPTO", run: () => activateTab("tab-aes", true) },
  { title: "SHA-256 / SHA-512 & 256-bit Avalanche", group: "KRIPTO", run: () => activateTab("tab-hash", true) },
  { title: "LSB Steganografiya (Rasm ichiga yashirish)", group: "KRIPTO", run: () => activateTab("tab-stego", true) },
  { title: "SQL Injection Sandbox (Attack vs Prepared)", group: "KRIPTO", run: () => activateTab("tab-sqli", true) },
  { title: "Sezar shifri & Chastota spektri", group: "KRIPTO", run: () => activateTab("tab-caesar", true) },
  { title: "JWT X-Ray Dekoderi (Stage 2 CTF)", group: "KRIPTO", run: () => activateTab("tab-jwt", true) },
  { title: "CSPRNG Parol Entropiyasi", group: "KRIPTO", run: () => activateTab("tab-password", true) },
  { title: "CTF Multi-Codec (Base64 / Hex / Morse)", group: "KRIPTO", run: () => activateTab("tab-encoder", true) },
  { title: "Til: O'zbek (UZ) / English (EN) / Русский (RU)", group: "I18N", run: () => {
    const order = ["uz", "en", "ru"];
    const next = order[(order.indexOf(document.documentElement.lang) + 1) % 3];
    i18n.applyLang(next, true);
  } },
  { title: "PDF CV / Resume chop etish", group: "CV", run: () => window.print() },
  { title: "Palitra: Acid Lime", group: "TEMA", run: () => applyTheme("acid", true) },
  { title: "Palitra: Phosphor", group: "TEMA", run: () => applyTheme("phosphor", true) },
  { title: "Palitra: Laser Red", group: "TEMA", run: () => applyTheme("laser", true) },
  { title: "Palitra: Electric Cobalt", group: "TEMA", run: () => applyTheme("cobalt", true) },
  { title: "ZSH Terminal & FPS Ossillograf", group: "BO'LIM", run: () => document.getElementById("terminal-hub").scrollIntoView({ behavior: "smooth" }) },
  { title: "GitHub (@asadbek678)", group: "HAVOLA", run: () => window.open("https://github.com/asadbek678", "_blank", "noopener") },
];

let filtered = [...PALETTE];
function renderCmdk() {
  const q = cmdkInput.value.trim().toLowerCase();
  filtered = PALETTE.filter((p) => p.title.toLowerCase().includes(q) || p.group.toLowerCase().includes(q));
  sel = Math.min(sel, Math.max(0, filtered.length - 1));
  cmdkList.innerHTML = "";
  filtered.forEach((it, idx) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `cmdk-item${idx === sel ? " is-selected" : ""}`;
    b.innerHTML = `<span class="cmdk-item-title"></span><span class="cmdk-item-group"></span>`;
    b.querySelector(".cmdk-item-title").textContent = it.title;
    b.querySelector(".cmdk-item-group").textContent = it.group;
    b.addEventListener("click", () => { closeCmdk(); it.run(); });
    cmdkList.appendChild(b);
  });
}
function openCmdk() { cmdkModal.hidden = false; cmdkInput.value = ""; sel = 0; renderCmdk(); cmdkInput.focus(); sfx.playTick(); }
function closeCmdk() { cmdkModal.hidden = true; }

document.getElementById("cmdk-open").addEventListener("click", openCmdk);
document.getElementById("footer-cmdk").addEventListener("click", openCmdk);
cmdkModal.addEventListener("click", (e) => { if (e.target === cmdkModal) closeCmdk(); });
cmdkInput.addEventListener("input", () => { sel = 0; renderCmdk(); });
cmdkInput.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % Math.max(1, filtered.length); renderCmdk(); }
  else if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + filtered.length) % Math.max(1, filtered.length); renderCmdk(); }
  else if (e.key === "Enter" && filtered[sel]) { e.preventDefault(); const c = filtered[sel]; closeCmdk(); c.run(); }
});
window.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); cmdkModal.hidden ? openCmdk() : closeCmdk(); }
  else if (e.key === "Escape" && !cmdkModal.hidden) closeCmdk();
});

/* =========================================================
   16. INIT NEW LABS (AES-256, STEGO, SQLI, MATRIX, I18N, CV)
   ========================================================= */
initAesLab({ sfx, showToast, copyText });
initStegoLab({ sfx, showToast });
initSqliLab({ sfx, showToast });
const matrixOverlay = initMatrixOverlay({ sfx });
const i18n = initI18n({ sfx, showToast });

document.getElementById("btn-matrix-launch").addEventListener("click", () => matrixOverlay.open());
document.getElementById("btn-print-cv").addEventListener("click", () => { sfx.playTick(); window.print(); });
