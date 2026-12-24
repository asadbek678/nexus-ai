(() => {
  const prefersReducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;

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
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2200);
  }

  async function copyText(value, label = "NUSXALANDI") {
    if (!value || value === "—") return;
    try {
      await navigator.clipboard.writeText(value);
      showToast(label);
    } catch {
      const tmp = document.createElement("textarea");
      tmp.value = value;
      document.body.appendChild(tmp);
      tmp.select();
      document.execCommand("copy");
      tmp.remove();
      showToast(label);
    }
  }

  function tickClock() {
    const now = new Date();
    clockEl.textContent = now.toTimeString().slice(0, 8);
  }
  tickClock();
  setInterval(tickClock, 1000);

  window.addEventListener(
    "scroll",
    () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
      scrollBar.style.width = `${pct}%`;
    },
    { passive: true }
  );

  /* =========================================================
     2. DESIGNER THEME SWITCHER (4 PALETTES, PERSISTED)
     ========================================================= */
  const palBtns = [...document.querySelectorAll("[data-set-theme]")];

  function applyTheme(name, announce = false) {
    if (!["acid", "phosphor", "laser", "cobalt"].includes(name)) return;
    root.dataset.theme = name;
    try { localStorage.setItem("asadbek-v3-theme", name); } catch {}
    palBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.setTheme === name));
    if (announce) showToast(`PALITRA: ${name.toUpperCase()}`);
  }

  try {
    const saved = localStorage.getItem("asadbek-v3-theme");
    if (saved) applyTheme(saved);
  } catch {}

  palBtns.forEach((b) => b.addEventListener("click", () => applyTheme(b.dataset.setTheme, true)));

  /* =========================================================
     3. CUSTOM SPRING CROSSHAIR CURSOR, MAGNETIC & 3D TILT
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

    (function cursorLoop() {
      rx += (tx - rx) * 0.16;
      ry += (ty - ry) * 0.16;
      ring.style.left = `${rx}px`;
      ring.style.top = `${ry}px`;
      requestAnimationFrame(cursorLoop);
    })();

    document.querySelectorAll("a, button, label, input, textarea").forEach((el) => {
      el.addEventListener("pointerenter", () => ring.classList.add("is-active"));
      el.addEventListener("pointerleave", () => ring.classList.remove("is-active"));
    });

    document.querySelectorAll(".magnetic").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) * 0.16;
        const dy = (e.clientY - r.top - r.height / 2) * 0.16;
        el.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });

    document.querySelectorAll(".tilt-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${px * 4.5}deg) rotateX(${-py * 4.5}deg)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
  }

  /* =========================================================
     4. MOBILE NAV & SCROLL REVEAL
     ========================================================= */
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
     5. HERO KINETIC CIPHER SCRAMBLE DECODE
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
    const maxFrames = 26;
    decodeTimer = setInterval(() => {
      frame++;
      nameEls.forEach((el) => {
        const target = el.dataset.name;
        const locked = Math.floor((frame / maxFrames) * target.length);
        let out = "";
        for (let i = 0; i < target.length; i++) {
          if (i < locked) out += target[i];
          else out += SCRAMBLE_CHARS[(frame * 7 + i * 13) % SCRAMBLE_CHARS.length];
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
  document.getElementById("replay-decode").addEventListener("click", runHeroDecode);

  /* =========================================================
     6. SLIDING WORKBENCH TABS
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
    if (scroll) document.getElementById("shifr").scrollIntoView({ behavior: "smooth" });
  }

  tabButtons.forEach((b) => b.addEventListener("click", () => activateTab(b.id)));
  window.addEventListener("resize", () => positionTabSlider(document.querySelector(".wb-tab.is-active")));
  requestAnimationFrame(() => positionTabSlider(document.querySelector(".wb-tab.is-active")));

  /* =========================================================
     7. REAL WEB CRYPTO HASH + 256-BIT AVALANCHE MATRIX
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
    updateHashes();
    showToast("AVALANCHE: 1 BIT MUTATSIYA BAJARILDI");
  });
  document.querySelectorAll("[data-copy-hash]").forEach((btn) => {
    btn.addEventListener("click", () => copyText(hashEls[btn.dataset.copyHash].textContent, `${btn.dataset.copyHash.toUpperCase()} NUSXALANDI`));
  });
  updateHashes();

  /* =========================================================
     8. CAESAR + FREQUENCY SPECTRUM + BRUTE FORCE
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
  const modeRadios = document.querySelectorAll("[name=rejim]");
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
      col.title = `${ALPHABET[i]}: ${c}`;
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
      const keySpan = document.createElement("span");
      keySpan.className = "brute-key";
      keySpan.textContent = `K=${String(k).padStart(2, "0")}`;
      const textSpan = document.createElement("span");
      textSpan.textContent = caesar(sourceText, decryptMode ? 26 - k : k) || "—";
      row.append(keySpan, textSpan);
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

  modeRadios.forEach((r) => r.addEventListener("change", () => {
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
    showToast("ALMASHTIRILDI");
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
     9. JWT X-RAY INSPECTOR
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
    const bin = atob(s);
    return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  }

  const SAMPLE_JWT = [
    b64UrlEncode({ alg: "HS256", typ: "JWT" }),
    b64UrlEncode({
      sub: "asadbek678",
      name: "Asadbek Tursunbayev",
      clearance: "CYBERSEC_LAB_V3",
      stack: ["Linux", "TCP/IP", "Python", "OWASP", "CTF"],
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 86400 * 30,
    }),
    "SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c",
  ].join(".");

  function inspectJwt() {
    const parts = jwtInput.value.trim().split(".");
    if (parts.length !== 3) {
      jwtStatus.className = "jwt-status is-err";
      jwtStatus.textContent = "[ERR] JWT 3 qismdan iborat bo'lishi kerak (header.payload.signature).";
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
      jwtStatus.textContent = "[ERR] Base64URL yoki JSON formati noto'g'ri.";
    }
  }
  jwtInput.value = SAMPLE_JWT;
  jwtInput.addEventListener("input", inspectJwt);
  document.getElementById("jwt-sample").addEventListener("click", () => { jwtInput.value = SAMPLE_JWT; inspectJwt(); });
  document.getElementById("copy-jwt-h").addEventListener("click", () => copyText(jwtHeaderOut.textContent, "HEADER NUSXALANDI"));
  document.getElementById("copy-jwt-p").addEventListener("click", () => copyText(jwtPayloadOut.textContent, "PAYLOAD NUSXALANDI"));
  inspectJwt();

  /* =========================================================
     10. CSPRNG PASSWORD ENTROPY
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
    showToast("YANGI CSPRNG PAROL YARATILDI");
  });
  document.getElementById("pw-toggle").addEventListener("click", (e) => {
    const hidden = pwInput.type === "password";
    pwInput.type = hidden ? "text" : "password";
    e.currentTarget.textContent = hidden ? "HIDE" : "SHOW";
  });
  document.getElementById("pw-copy").addEventListener("click", () => copyText(pwInput.value, "PAROL NUSXALANDI"));
  pwInput.value = generateStrongPassword(20);
  analyzePassword();

  /* =========================================================
     11. CTF CODEC
     ========================================================= */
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
  function b64ToUtf8(b64) {
    return new TextDecoder().decode(Uint8Array.from(atob(b64.trim()), (c) => c.charCodeAt(0)));
  }
  function utf8ToHex(str) {
    return [...new TextEncoder().encode(str)].map((b) => b.toString(16).padStart(2, "0")).join(" ");
  }
  function hexToUtf8(hex) {
    const clean = hex.replace(/[^0-9a-f]/gi, "");
    if (!clean.length || clean.length % 2 !== 0) throw new Error();
    const arr = new Uint8Array(clean.length / 2);
    for (let i = 0; i < clean.length; i += 2) arr[i / 2] = parseInt(clean.slice(i, i + 2), 16);
    return new TextDecoder().decode(arr);
  }
  function utf8ToBin(str) {
    return [...new TextEncoder().encode(str)].map((b) => b.toString(2).padStart(8, "0")).join(" ");
  }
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
     12. VIRTUAL FILESYSTEM ZSH TERMINAL
     ========================================================= */
  const termOut = document.getElementById("terminal-output");
  const termForm = document.getElementById("terminal-form");
  const termInput = document.getElementById("terminal-input");
  const termHistory = [];
  let historyIdx = -1;

  const VFS = {
    "about.md": "# Asadbek Tursunbayev\nYo'nalish: Kiberxavfsizlik va tizim muhandisligi.\nQoida: Nol ortiqcha bog'liqlik, maksimal chuqurlik.",
    "skills.json": JSON.stringify({ active: ["Linux", "Bash", "TCP/IP"], next: ["Python", "OWASP", "CTF"], engine: "Custom 3D + WebCrypto" }, null, 2),
    ".secret": "FLAG{veteran_dev_verified_zero_deps_3d_engine_2026}\nTabriklaymiz — yashirin faylni topdingiz!",
  };
  const CMDS = ["help", "whoami", "neofetch", "ls -la", "cat about.md", "cat skills.json", "cat .secret", "hash ", "theme acid", "theme phosphor", "theme laser", "theme cobalt", "uname -a", "clear"];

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
    termHistory.unshift(input);
    historyIdx = -1;
    const [cmd, ...rest] = input.split(/\s+/);
    const arg = rest.join(" ");
    const low = cmd.toLowerCase();

    if (low === "clear") { termOut.innerHTML = ""; pushTerm("clear", "[OK] Tozalandi."); return; }
    if (low === "help") { pushTerm(input, "whoami | neofetch | ls -la | cat <fayl> | hash <matn> | theme <acid|phosphor|laser|cobalt> | uname -a | clear"); return; }
    if (low === "whoami") { pushTerm(input, "asadbek — CyberSec Learner & Systems Builder (@asadbek678)"); return; }
    if (low === "neofetch") {
      pushTerm(input, `  /\\   USER:   asadbek@nexus-sec\n /  \\  ENGINE: Custom 3D Geodesic Canvas\n/____\\ CRYPTO: SubtleCrypto SHA-256/512\n\\    / THREAD: ${navigator.hardwareConcurrency || "?"} logical cores\n \\__/  THEME:  ${root.dataset.theme.toUpperCase()}`);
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
    if (low === "uname") { pushTerm(input, `CyberSecOS 3.0 ${navigator.platform || "Web"} x86_64 ZeroDeps/WebCrypto`); return; }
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
     13. CLIENT TELEMETRY & ROADMAP PERSISTENCE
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
    try { localStorage.setItem("asadbek-v3-roadmap", JSON.stringify(st)); } catch {}
  }
  try {
    const saved = JSON.parse(localStorage.getItem("asadbek-v3-roadmap") || "null");
    if (saved) cbs.forEach((c) => { if (c.dataset.ms in saved) c.checked = Boolean(saved[c.dataset.ms]); });
  } catch {}
  cbs.forEach((c) => c.addEventListener("change", syncRoadmap));
  syncRoadmap();

  /* =========================================================
     14. CTRL+K COMMAND PALETTE
     ========================================================= */
  const cmdkModal = document.getElementById("cmdk-modal");
  const cmdkInput = document.getElementById("cmdk-input");
  const cmdkList = document.getElementById("cmdk-list");
  let sel = 0;

  const PALETTE = [
    { title: "SHA-256 / SHA-512 & 256-bit Avalanche", group: "ENGINE", run: () => activateTab("tab-hash", true) },
    { title: "Sezar shifri & Chastota spektri", group: "ENGINE", run: () => activateTab("tab-caesar", true) },
    { title: "JWT X-Ray Dekoderi", group: "ENGINE", run: () => activateTab("tab-jwt", true) },
    { title: "CSPRNG Parol Entropiyasi", group: "ENGINE", run: () => activateTab("tab-password", true) },
    { title: "CTF Multi-Codec (Base64 / Hex / Morse)", group: "ENGINE", run: () => activateTab("tab-encoder", true) },
    { title: "20 belgili kuchli parol yaratish & nusxalash", group: "AMAL", run: () => copyText(generateStrongPassword(20), "20 BELGILI PAROL NUSXALANDI") },
    { title: "Ism shifrini qayta ochish (Decode)", group: "AMAL", run: () => { window.scrollTo({ top: 0, behavior: "smooth" }); runHeroDecode(); } },
    { title: "Palitra: Acid Lime (#c8ff00)", group: "TEMA", run: () => applyTheme("acid", true) },
    { title: "Palitra: Phosphor (#00f5a0)", group: "TEMA", run: () => applyTheme("phosphor", true) },
    { title: "Palitra: Laser Red (#ff2e4c)", group: "TEMA", run: () => applyTheme("laser", true) },
    { title: "Palitra: Electric Cobalt (#3b82f6)", group: "TEMA", run: () => applyTheme("cobalt", true) },
    { title: "ZSH Terminal & FPS Radar", group: "BO'LIM", run: () => document.getElementById("terminal-hub").scrollIntoView({ behavior: "smooth" }) },
    { title: "O'rganish Rejam (Yo'l xaritasi)", group: "BO'LIM", run: () => document.getElementById("reja").scrollIntoView({ behavior: "smooth" }) },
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
  function openCmdk() { cmdkModal.hidden = false; cmdkInput.value = ""; sel = 0; renderCmdk(); cmdkInput.focus(); }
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
     15. CUSTOM 3D GEODESIC CYBER-SPHERE ENGINE (ZERO LIBRARIES!)
         + LIVE FPS OSCILLOSCOPE SPARKLINE
     ========================================================= */
  const globeCanvas = document.getElementById("globe-canvas");
  const fpsCanvas = document.getElementById("fps-canvas");
  const hudFpsEl = document.getElementById("hud-fps");
  const sparkFpsEl = document.getElementById("spark-fps");
  const statVertsEl = document.getElementById("stat-verts");

  const fpsHistory = new Array(50).fill(60);
  const fCtx = fpsCanvas ? fpsCanvas.getContext("2d") : null;

  function drawFpsSparkline(rgb) {
    if (!fpsCanvas || !fCtx) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = fpsCanvas.clientWidth;
    const h = fpsCanvas.clientHeight;
    if (fpsCanvas.width !== Math.floor(w * dpr)) {
      fpsCanvas.width = Math.floor(w * dpr);
      fpsCanvas.height = Math.floor(h * dpr);
    }
    fCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fCtx.clearRect(0, 0, w, h);

    // Subtle horizontal guide lines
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

    // Fill area under curve
    fCtx.lineTo(w, h);
    fCtx.lineTo(0, h);
    fCtx.closePath();
    const grad = fCtx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, `rgba(${rgb}, 0.25)`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);
    fCtx.fillStyle = grad;
    fCtx.fill();
  }

  if (globeCanvas) {
    const ctx = globeCanvas.getContext("2d");
    let W = 0, H = 0;

    // Build Fibonacci Sphere vertices (even 3D distribution)
    const N = 162;
    if (statVertsEl) statVertsEl.textContent = String(N);
    const points = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      points.push({ x: Math.cos(theta) * r, y, z: Math.sin(theta) * r, pulse: Math.random() * Math.PI * 2 });
    }

    // Precompute neighbor edges on the sphere surface
    const edges = [];
    for (let i = 0; i < N; i++) {
      for (let j = i + 1; j < N; j++) {
        const dx = points[i].x - points[j].x;
        const dy = points[i].y - points[j].y;
        const dz = points[i].z - points[j].z;
        const d = Math.hypot(dx, dy, dz);
        if (d < 0.39) edges.push([i, j]);
      }
    }

    // Orbital radar rings
    const ringPts = 72;
    function resizeGlobe() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = globeCanvas.clientWidth;
      H = globeCanvas.clientHeight;
      globeCanvas.width = W * dpr;
      globeCanvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeGlobe();
    window.addEventListener("resize", resizeGlobe);

    let rotY = 0.4, rotX = 0.25;
    let targetMx = 0, targetMy = 0, mx = 0, my = 0;
    window.addEventListener("pointermove", (e) => {
      targetMx = (e.clientX / window.innerWidth - 0.5) * 0.85;
      targetMy = (e.clientY / window.innerHeight - 0.5) * 0.65;
    });

    let lastTime = performance.now();
    let frameCount = 0;
    let fpsTimer = 0;

    function project(x, y, z, cx, cy, radius, fov) {
      const cy1 = Math.cos(rotY + mx);
      const sy1 = Math.sin(rotY + mx);
      const x1 = x * cy1 - z * sy1;
      const z1 = x * sy1 + z * cy1;

      const cx1 = Math.cos(rotX + my);
      const sx1 = Math.sin(rotX + my);
      const y2 = y * cx1 - z1 * sx1;
      const z2 = y * sx1 + z1 * cx1;

      const scale = fov / (fov + z2 * radius + radius * 1.45);
      return { x: cx + x1 * radius * scale, y: cy + y2 * radius * scale, z: z2, s: scale };
    }

    function render(now) {
      const dt = Math.max(1, now - lastTime);
      lastTime = now;
      frameCount++;
      fpsTimer += dt;
      const rgb = getComputedStyle(root).getPropertyValue("--accent-rgb").trim() || "200, 255, 0";

      if (fpsTimer >= 350) {
        const fps = Math.min(120, Math.round((frameCount * 1000) / fpsTimer));
        if (hudFpsEl) hudFpsEl.textContent = `${fps} FPS`;
        if (sparkFpsEl) sparkFpsEl.textContent = `${fps} FPS`;
        fpsHistory.push(fps);
        fpsHistory.shift();
        drawFpsSparkline(rgb);
        frameCount = 0;
        fpsTimer = 0;
      }

      if (!prefersReducedMotion) {
        rotY += 0.0032;
        mx += (targetMx - mx) * 0.04;
        my += (targetMy - my) * 0.04;
      }

      ctx.clearRect(0, 0, W, H);
      const cx = W > 900 ? W * 0.72 : W * 0.54;
      const cy = W > 900 ? H * 0.46 : H * 0.36;
      const radius = Math.min(W, H) * (W > 900 ? 0.42 : 0.44);
      const fov = radius * 2.7;

      const projected = points.map((p) => project(p.x, p.y, p.z, cx, cy, radius, fov));

      // Outer equatorial orbital rings (2 tilted rings)
      [0.35, -0.52].forEach((tilt, rIdx) => {
        ctx.beginPath();
        for (let i = 0; i <= ringPts; i++) {
          const a = (i / ringPts) * Math.PI * 2;
          const rx = Math.cos(a) * 1.28;
          const ry = Math.sin(a) * Math.sin(tilt) * 1.28;
          const rz = Math.sin(a) * Math.cos(tilt) * 1.28;
          const p = project(rx, ry, rz, cx, cy, radius, fov);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = rIdx === 0 ? `rgba(${rgb}, 0.24)` : "rgba(244, 244, 240, 0.1)";
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // Draw geodesic mesh edges with depth attenuation
      ctx.lineWidth = 0.85;
      for (let i = 0; i < edges.length; i++) {
        const a = projected[edges[i][0]];
        const b = projected[edges[i][1]];
        const depth = (a.z + b.z) * 0.5;
        const alpha = Math.max(0.03, (1 - (depth + 1) / 2) * 0.34);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.stroke();
      }

      // Draw depth-shaded nodes
      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        const front = 1 - (p.z + 1) / 2;
        const alpha = Math.max(0.12, front * 0.95);
        const size = Math.max(1.1, p.s * 3.1 * (0.4 + front * 0.9));
        ctx.beginPath();
        ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
        ctx.fillStyle = i % 11 === 0 ? `rgba(255, 255, 255, ${alpha})` : `rgba(${rgb}, ${alpha})`;
        ctx.fill();
      }

      if (!prefersReducedMotion) requestAnimationFrame(render);
      else drawFpsSparkline(rgb);
    }

    requestAnimationFrame(render);
  }
})();
