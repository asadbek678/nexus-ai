(() => {
  const prefersReducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;

  /* =========================================================
     1. TOAST, CLIPBOARD & SCROLL PROGRESS
     ========================================================= */
  const toastEl = document.getElementById("toast");
  const scrollBar = document.getElementById("scroll-progress");
  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2300);
  }

  async function copyText(value, label = "Nusxalandi!") {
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
     2. ACCENT THEME SWITCHER (PERSISTED)
     ========================================================= */
  const themeDots = [...document.querySelectorAll("[data-set-theme]")];

  function applyTheme(name, announce = false) {
    if (!["emerald", "cyan", "amber"].includes(name)) return;
    root.dataset.theme = name;
    try { localStorage.setItem("asadbek-sec-theme", name); } catch {}
    themeDots.forEach((btn) => btn.classList.toggle("is-active", btn.dataset.setTheme === name));
    if (announce) showToast(`Mavzu o'zgartirildi: ${name.toUpperCase()}`);
  }

  try {
    const saved = localStorage.getItem("asadbek-sec-theme");
    if (saved) applyTheme(saved);
  } catch {}

  themeDots.forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(btn.dataset.setTheme, true));
  });

  /* =========================================================
     3. MOBILE MENU, SPOTLIGHT, MAGNETIC BUTTONS & REVEAL
     ========================================================= */
  const menuToggle = document.getElementById("menu-toggle");
  const navMenu = document.getElementById("nav-menu");

  menuToggle.addEventListener("click", () => {
    const open = navMenu.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });

  document.querySelectorAll(".spotlight-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });

  if (!prefersReducedMotion) {
    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.14;
        const y = (e.clientY - r.top - r.height / 2) * 0.14;
        btn.style.transform = `translate(${x}px, ${y}px)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  const revealEls = document.querySelectorAll(".reveal");
  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* =========================================================
     4. HERO KINETIC CAESAR DECODE
     ========================================================= */
  function caesar(text, key) {
    const k = ((key % 26) + 26) % 26;
    return text.replace(/[a-z]/gi, (c) => {
      const base = c <= "Z" ? 65 : 97;
      return String.fromCharCode(((c.charCodeAt(0) - base + k) % 26) + base);
    });
  }

  const nameEls = [...document.querySelectorAll("[data-name]")];
  let decodeTimer = null;

  function runHeroDecode() {
    clearTimeout(decodeTimer);
    if (prefersReducedMotion) {
      nameEls.forEach((el) => { el.textContent = el.dataset.name; });
      return;
    }
    let step = 14;
    (function tick() {
      nameEls.forEach((el) => { el.textContent = caesar(el.dataset.name, step); });
      if (step-- > 0) decodeTimer = setTimeout(tick, 55);
    })();
  }

  runHeroDecode();
  document.getElementById("replay-decode").addEventListener("click", runHeroDecode);

  /* =========================================================
     5. LAB TAB SWITCHING HELPER
     ========================================================= */
  const tabButtons = [...document.querySelectorAll(".lab-tab")];
  const tabPanels = [...document.querySelectorAll(".lab-panel")];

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
    if (scroll) {
      document.getElementById("shifr").scrollIntoView({ behavior: "smooth" });
    }
  }

  tabButtons.forEach((btn) => btn.addEventListener("click", () => activateTab(btn.id)));

  /* =========================================================
     6. PRO ZSH TERMINAL (VIRTUAL FS, TAB COMPLETE, HISTORY)
     ========================================================= */
  const termOut = document.getElementById("terminal-output");
  const termForm = document.getElementById("terminal-form");
  const termInput = document.getElementById("terminal-input");
  const termHistory = [];
  let historyIdx = -1;

  const VFS = {
    "about.md":
      "# Asadbek Tursunbayev\nYo'nalish: Kiberxavfsizlik va tizim himoyasi.\nMaqsad: Kuchli xavfsizlik muhandisi bo'lish va CTF musobaqalarida qatnashish.",
    "skills.json": JSON.stringify(
      {
        active: ["Linux", "Bash", "Networking (TCP/IP)"],
        next: ["Python", "OWASP WebSec", "CTF"],
        crypto_engine: "Web Crypto API (SHA-256/512)",
      },
      null,
      2
    ),
    ".secret":
      "FLAG{senior_dev_found_the_hidden_dotfile_2026}\nTabriklaymiz! Yashirin faylni topdingiz.",
  };

  const CMD_LIST = [
    "help",
    "whoami",
    "neofetch",
    "ls",
    "ls -la",
    "cat about.md",
    "cat skills.json",
    "cat .secret",
    "hash ",
    "theme emerald",
    "theme cyan",
    "theme amber",
    "uname -a",
    "date",
    "clear",
  ];

  async function shaHex(algo, text) {
    if (!crypto.subtle) return "SubtleCrypto faqat HTTPS/localhost da ishlaydi";
    const data = new TextEncoder().encode(text);
    const buf = await crypto.subtle.digest(algo, data);
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  function appendTerm(cmd, output, cls = "term-ok") {
    const line = document.createElement("div");
    line.className = "term-line";
    line.innerHTML = `<span class="term-prompt">asadbek@sec</span><span class="term-path"> ~/lab</span> <span class="term-arrow">❯</span> <span class="term-cmd"></span>`;
    line.querySelector(".term-cmd").textContent = cmd;
    termOut.appendChild(line);

    if (output !== null) {
      const out = document.createElement("div");
      out.className = `term-out ${cls}`;
      out.textContent = output;
      termOut.appendChild(out);
    }
    termOut.scrollTop = termOut.scrollHeight;
  }

  async function execCommand(raw) {
    const input = raw.trim();
    if (!input) return;
    termHistory.unshift(input);
    historyIdx = -1;

    const [cmd, ...rest] = input.split(/\s+/);
    const arg = rest.join(" ");
    const low = cmd.toLowerCase();

    if (low === "clear") {
      termOut.innerHTML = "";
      appendTerm("clear", "[OK] Terminal tozalandi.");
      return;
    }

    if (low === "help") {
      appendTerm(
        input,
        "Buyruqlar: whoami | neofetch | ls -la | cat <fayl> | hash <matn> | theme <emerald|cyan|amber> | uname -a | date | clear"
      );
      return;
    }

    if (low === "whoami") {
      appendTerm(input, "asadbek — Bo'lajak Kiberxavfsizlik Muhandisi (@asadbek678)");
      return;
    }

    if (low === "neofetch") {
      const cores = navigator.hardwareConcurrency || "?";
      const res = `${window.innerWidth}x${window.innerHeight}`;
      appendTerm(
        input,
        `   /\\     USER:    asadbek@nexus-sec\n  /  \\    HOST:    ${location.hostname || "local"}\n /____\\   KERNEL:  WebCrypto + Zero-Deps JS\n \\    /   CORES:   ${cores} logical threads\n  \\__/    VIEW:    ${res} · theme:${root.dataset.theme}`
      );
      return;
    }

    if (low === "ls") {
      const showHidden = arg.includes("-a") || arg.includes("-la");
      appendTerm(
        input,
        showHidden
          ? "drwxr-xr-x  roadmap/\n-rw-r--r--  about.md\n-rw-r--r--  skills.json\n-rw-------  .secret"
          : "roadmap/   about.md   skills.json"
      );
      return;
    }

    if (low === "cat") {
      if (!arg) {
        appendTerm(input, "Foydalanish: cat about.md | cat skills.json | cat .secret", "term-err");
      } else if (VFS[arg]) {
        appendTerm(input, VFS[arg]);
      } else {
        appendTerm(input, `cat: ${arg}: Bunday fayl topilmadi`, "term-err");
      }
      return;
    }

    if (low === "hash") {
      if (!arg) {
        appendTerm(input, "Foydalanish: hash <matn>", "term-err");
      } else {
        const digest = await shaHex("SHA-256", arg);
        appendTerm(input, `SHA-256("${arg}"):\n${digest}`);
      }
      return;
    }

    if (low === "theme") {
      if (["emerald", "cyan", "amber"].includes(arg.toLowerCase())) {
        applyTheme(arg.toLowerCase(), true);
        appendTerm(input, `[OK] Mavzu "${arg.toLowerCase()}" ga o'zgartirildi.`);
      } else {
        appendTerm(input, "Mavjud mavzular: emerald, cyan, amber", "term-err");
      }
      return;
    }

    if (low === "uname") {
      appendTerm(input, `NexusSecOS 2.0.26 ${navigator.platform || "Web"} x86_64 GNU/WebCrypto`);
      return;
    }

    if (low === "date") {
      appendTerm(input, new Date().toLocaleString("uz-UZ"));
      return;
    }

    appendTerm(input, `zsh: buyruq topilmadi: ${cmd}. "help" yozib ko'ring.`, "term-err");
  }

  termForm.addEventListener("submit", (e) => {
    e.preventDefault();
    execCommand(termInput.value);
    termInput.value = "";
  });

  termInput.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (historyIdx + 1 < termHistory.length) {
        historyIdx++;
        termInput.value = termHistory[historyIdx];
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIdx > 0) {
        historyIdx--;
        termInput.value = termHistory[historyIdx];
      } else {
        historyIdx = -1;
        termInput.value = "";
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const val = termInput.value.toLowerCase();
      if (!val) return;
      const match = CMD_LIST.find((c) => c.startsWith(val));
      if (match) termInput.value = match;
    }
  });

  document.querySelectorAll(".chip-cmd").forEach((btn) => {
    btn.addEventListener("click", () => execCommand(btn.dataset.cmd));
  });

  /* =========================================================
     7. TOOL 1: CAESAR + SHIFT MAP + FREQUENCY HISTOGRAM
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
      if (idx >= 0 && idx < 26) {
        counts[idx]++;
        total++;
      }
    }
    const max = Math.max(1, ...counts);
    let topIdx = -1;
    let topCount = 0;

    freqBarsEl.innerHTML = "";
    counts.forEach((c, i) => {
      if (c > topCount) { topCount = c; topIdx = i; }
      const col = document.createElement("div");
      col.className = "freq-col";
      col.title = `${ALPHABET[i]}: ${c} marta`;
      const bar = document.createElement("div");
      bar.className = `freq-bar${c > 0 ? " has-val" : ""}`;
      bar.style.height = c > 0 ? `${Math.max(14, (c / max) * 100)}%` : "3px";
      const lbl = document.createElement("span");
      lbl.className = "freq-lbl";
      lbl.textContent = ALPHABET[i];
      col.append(bar, lbl);
      freqBarsEl.appendChild(col);
    });

    freqTopEl.textContent =
      topIdx >= 0
        ? `Eng ko'p: ${ALPHABET[topIdx]} (${Math.round((topCount / total) * 100)}%)`
        : "Eng ko'p: —";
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
    matnNomiEl.textContent = decrypt ? "Shifrlangan xabar" : "Xabar";
    resultBadgeEl.textContent = decrypt ? "OCHILGAN XABAR" : "SHIFRLANGAN NATIJA";

    const out = caesar(matnEl.value, effective);
    natijaEl.textContent = out || "—";

    renderFrequency(out);
    renderShiftMap(effective, matnEl.value);
    renderBruteForce(matnEl.value, shift, decrypt);
  }

  modeRadios.forEach((radio) => {
    radio.addEventListener("change", () => {
      if (natijaEl.textContent && natijaEl.textContent !== "—") {
        matnEl.value = natijaEl.textContent;
      }
      updateCaesar();
    });
  });

  matnEl.addEventListener("input", updateCaesar);
  kalitEl.addEventListener("input", updateCaesar);
  document.getElementById("key-dec").addEventListener("click", () => {
    kalitEl.value = Math.max(1, Number(kalitEl.value) - 1);
    updateCaesar();
  });
  document.getElementById("key-inc").addEventListener("click", () => {
    kalitEl.value = Math.min(25, Number(kalitEl.value) + 1);
    updateCaesar();
  });
  document.getElementById("swap-caesar").addEventListener("click", () => {
    if (!natijaEl.textContent || natijaEl.textContent === "—") return;
    matnEl.value = natijaEl.textContent;
    const targetVal = isDecrypting() ? "shifrlash" : "ochish";
    document.querySelector(`[name=rejim][value="${targetVal}"]`).checked = true;
    updateCaesar();
    showToast("Natija kirish maydoniga o'tkazildi");
  });
  document.getElementById("copy-caesar").addEventListener("click", () => {
    copyText(natijaEl.textContent, "Shifr natijasi nusxalandi!");
  });
  bruteToggleEl.addEventListener("click", () => {
    const willOpen = bruteListEl.hidden;
    bruteListEl.hidden = !willOpen;
    bruteToggleEl.setAttribute("aria-expanded", String(willOpen));
    if (willOpen) renderBruteForce(matnEl.value, Number(kalitEl.value), isDecrypting());
  });
  updateCaesar();

  /* =========================================================
     8. TOOL 2: REAL WEB CRYPTO HASH + 256-BIT AVALANCHE GRID
     ========================================================= */
  const hashInput = document.getElementById("hash-input");
  const bitGrid = document.getElementById("bit-grid");
  const avalancheStat = document.getElementById("avalanche-stat");
  const hashEls = {
    sha256: document.getElementById("out-sha256"),
    sha512: document.getElementById("out-sha512"),
    sha384: document.getElementById("out-sha384"),
    sha1: document.getElementById("out-sha1"),
  };

  // Pre-build 256 bit cells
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
      Object.values(hashEls).forEach((el) => {
        el.textContent = "Web Crypto API (HTTPS yoki localhost talab qilinadi)";
      });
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
      const cell = bitCells[i];
      const changed = prevBits ? prevBits[i] !== b : false;
      if (changed) flipped++;
      cell.classList.toggle("is-one", b === 1);
      cell.classList.toggle("is-flipped", changed);
    });

    if (prevBits) {
      const pct = Math.round((flipped / 256) * 100);
      avalancheStat.textContent = `${flipped} / 256 bit o'zgardi (${pct}%)`;
    } else {
      avalancheStat.textContent = "256-bit tayyor";
    }
    prevBits = bits;
  }

  hashInput.addEventListener("input", updateHashes);
  document.getElementById("hash-avalanche-demo").addEventListener("click", () => {
    const cur = hashInput.value;
    hashInput.value = cur.endsWith("!") ? cur.slice(0, -1) : `${cur}!`;
    updateHashes();
    showToast("1 belgi o'zgartirildi — Avalanche effektini kuzating!");
  });
  document.querySelectorAll("[data-copy-hash]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.copyHash;
      copyText(hashEls[key].textContent, `${key.toUpperCase()} nusxalandi!`);
    });
  });
  updateHashes();

  /* =========================================================
     9. TOOL 3: JWT INSPECTOR (CLIENT-SIDE)
     ========================================================= */
  const jwtInput = document.getElementById("jwt-input");
  const jwtHeaderOut = document.getElementById("jwt-header-out");
  const jwtPayloadOut = document.getElementById("jwt-payload-out");
  const jwtSigOut = document.getElementById("jwt-sig-out");
  const jwtStatus = document.getElementById("jwt-status");

  function b64UrlEncode(obj) {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let bin = "";
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function b64UrlDecode(str) {
    let s = str.replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    const bin = atob(s);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  const SAMPLE_JWT = [
    b64UrlEncode({ alg: "HS256", typ: "JWT" }),
    b64UrlEncode({
      sub: "asadbek678",
      name: "Asadbek Tursunbayev",
      role: "cybersec_learner",
      focus: ["Linux", "Networking", "Python", "CTF"],
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 86400 * 30,
    }),
    "SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c",
  ].join(".");

  function inspectJwt() {
    const raw = jwtInput.value.trim();
    const parts = raw.split(".");
    if (parts.length !== 3) {
      jwtStatus.className = "jwt-status is-err";
      jwtStatus.textContent = "Xatolik: JWT 3 qismdan iborat bo'lishi kerak (header.payload.signature).";
      jwtHeaderOut.textContent = "—";
      jwtPayloadOut.textContent = "—";
      jwtSigOut.textContent = "—";
      return;
    }

    try {
      const header = JSON.parse(b64UrlDecode(parts[0]));
      const payload = JSON.parse(b64UrlDecode(parts[1]));
      jwtHeaderOut.textContent = JSON.stringify(header, null, 2);
      jwtPayloadOut.textContent = JSON.stringify(payload, null, 2);
      jwtSigOut.textContent = parts[2];

      let expMsg = "Tuzilishi to'g'ri (lokal dekodlandi).";
      if (typeof payload.exp === "number") {
        const expDate = new Date(payload.exp * 1000);
        const expired = expDate.getTime() < Date.now();
        expMsg = expired
          ? `Muddati tugagan: ${expDate.toLocaleString("uz-UZ")}`
          : `Faol token · Muddati: ${expDate.toLocaleDateString("uz-UZ")}`;
      }
      jwtStatus.className = "jwt-status";
      jwtStatus.textContent = `[OK] Algoritm: ${header.alg || "noma'lum"} — ${expMsg}`;
    } catch {
      jwtStatus.className = "jwt-status is-err";
      jwtStatus.textContent = "Xatolik: Base64URL yoki JSON formati buzilgan.";
    }
  }

  jwtInput.value = SAMPLE_JWT;
  jwtInput.addEventListener("input", inspectJwt);
  document.getElementById("jwt-sample").addEventListener("click", () => {
    jwtInput.value = SAMPLE_JWT;
    inspectJwt();
    showToast("Namuna JWT tiklandi");
  });
  document.getElementById("copy-jwt-h").addEventListener("click", () => copyText(jwtHeaderOut.textContent, "JWT Header nusxalandi!"));
  document.getElementById("copy-jwt-p").addEventListener("click", () => copyText(jwtPayloadOut.textContent, "JWT Payload nusxalandi!"));
  inspectJwt();

  /* =========================================================
     10. TOOL 4: PASSWORD ENTROPY & CSPRNG GENERATOR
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
    const sec = Math.pow(2, bits) / 1e10;
    if (sec < 1) return "Bir lahzada";
    if (sec < 60) return `${Math.round(sec)} soniya`;
    if (sec < 3600) return `${Math.round(sec / 60)} daqiqa`;
    if (sec < 86400) return `${Math.round(sec / 3600)} soat`;
    if (sec < 31536000) return `${Math.round(sec / 86400)} kun`;
    const yr = sec / 31536000;
    if (yr < 1e3) return `${Math.round(yr)} yil`;
    if (yr < 1e6) return `${Math.round(yr / 1e3)} ming yil`;
    if (yr < 1e9) return `${Math.round(yr / 1e6)} mln yil`;
    return "Asrlar davomida";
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

    pwChecklist.querySelectorAll("li").forEach((li) => {
      li.classList.toggle("is-pass", Boolean(checks[li.dataset.rule]));
    });

    let pool = 0;
    if (checks.lower) pool += 26;
    if (checks.upper) pool += 26;
    if (checks.num) pool += 10;
    if (checks.sym) pool += 32;

    const entropy = pw.length && pool ? Math.round(pw.length * Math.log2(pool)) : 0;
    pwEntropy.textContent = `${entropy} bit`;
    pwLength.textContent = `${pw.length} belgi`;
    pwCrack.textContent = formatCrackTime(entropy);

    let level = 0;
    let label = "Kiritilmagan";
    if (pw.length > 0) {
      if (entropy < 40) { level = 1; label = "Zaif"; }
      else if (entropy < 60) { level = 2; label = "O'rtacha"; }
      else if (entropy < 82) { level = 3; label = "Kuchli"; }
      else { level = 4; label = "A'lo daraja"; }
    }
    pwBars.dataset.level = String(level);
    pwVerdict.textContent = label;
  }

  function generateStrongPassword(len = Number(pwGenLen.value)) {
    const sets = [
      "ABCDEFGHJKLMNPQRSTUVWXYZ",
      "abcdefghijkmnopqrstuvwxyz",
      "23456789",
      "!@#$%^&*-_=+",
    ];
    const all = sets.join("");
    const buf = new Uint32Array(len);
    crypto.getRandomValues(buf);
    const chars = sets.map((s, idx) => s[buf[idx] % s.length]);
    for (let i = sets.length; i < len; i++) chars.push(all[buf[i] % all.length]);
    const shuf = new Uint32Array(len);
    crypto.getRandomValues(shuf);
    for (let i = len - 1; i > 0; i--) {
      const j = shuf[i] % (i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    return chars.join("");
  }

  pwGenLen.addEventListener("input", () => {
    pwGenLenVal.textContent = pwGenLen.value;
  });
  pwInput.addEventListener("input", analyzePassword);
  document.getElementById("pw-generate").addEventListener("click", () => {
    pwInput.value = generateStrongPassword();
    analyzePassword();
    showToast("Yangi CSPRNG parol yaratildi!");
  });
  document.getElementById("pw-toggle").addEventListener("click", () => {
    pwInput.type = pwInput.type === "password" ? "text" : "password";
  });
  document.getElementById("pw-copy").addEventListener("click", () => copyText(pwInput.value, "Parol nusxalandi!"));
  pwInput.value = generateStrongPassword(18);
  analyzePassword();

  /* =========================================================
     11. TOOL 5: CTF ENCODER (BASE64, HEX, BIN, URL, MORSE, ROT13)
     ========================================================= */
  const encInput = document.getElementById("enc-input");
  const encOutput = document.getElementById("enc-output");
  const encBadge = document.getElementById("enc-badge");
  const encFormats = document.querySelectorAll("[name=enc-format]");
  const encModes = document.querySelectorAll("[name=enc-mode]");

  const MORSE = {
    A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....",
    I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.",
    Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-",
    Y: "-.--", Z: "--..", 0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-",
    5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----.", " ": "/",
  };
  const MORSE_REV = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));

  function utf8ToBase64(str) {
    let bin = "";
    new TextEncoder().encode(str).forEach((b) => { bin += String.fromCharCode(b); });
    return btoa(bin);
  }
  function base64ToUtf8(b64) {
    const bin = atob(b64.trim());
    return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  }
  function utf8ToHex(str) {
    return [...new TextEncoder().encode(str)].map((b) => b.toString(16).padStart(2, "0")).join(" ");
  }
  function hexToUtf8(hex) {
    const clean = hex.replace(/[^0-9a-f]/gi, "");
    if (!clean.length || clean.length % 2 !== 0) throw new Error();
    const bytes = new Uint8Array(clean.length / 2);
    for (let i = 0; i < clean.length; i += 2) bytes[i / 2] = parseInt(clean.slice(i, i + 2), 16);
    return new TextDecoder().decode(bytes);
  }
  function utf8ToBinary(str) {
    return [...new TextEncoder().encode(str)].map((b) => b.toString(2).padStart(8, "0")).join(" ");
  }
  function binaryToUtf8(bin) {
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
      if (fmt === "base64") res = mode === "encode" ? utf8ToBase64(val) : base64ToUtf8(val);
      else if (fmt === "hex") res = mode === "encode" ? utf8ToHex(val) : hexToUtf8(val);
      else if (fmt === "binary") res = mode === "encode" ? utf8ToBinary(val) : binaryToUtf8(val);
      else if (fmt === "url") res = mode === "encode" ? encodeURIComponent(val) : decodeURIComponent(val);
      else if (fmt === "morse") {
        res = mode === "encode"
          ? [...val.toUpperCase()].map((c) => MORSE[c] || c).join(" ")
          : val.trim().split(/\s+/).map((tok) => MORSE_REV[tok] || tok).join("");
      } else if (fmt === "rot13") res = caesar(val, 13);
      else if (fmt === "reverse") res = [...val].reverse().join("");
      encOutput.textContent = res;
    } catch {
      encOutput.textContent = "Xatolik: kiritilgan format noto'g'ri.";
    }
  }

  encInput.addEventListener("input", updateEncoder);
  encFormats.forEach((el) => el.addEventListener("change", updateEncoder));
  encModes.forEach((el) => el.addEventListener("change", updateEncoder));
  document.getElementById("swap-enc").addEventListener("click", () => {
    const out = encOutput.textContent;
    if (!out || out === "—" || out.startsWith("Xatolik:")) return;
    encInput.value = out;
    const next = document.querySelector("[name=enc-mode]:checked").value === "encode" ? "decode" : "encode";
    document.querySelector(`[name=enc-mode][value="${next}"]`).checked = true;
    updateEncoder();
    showToast("Natija kirish maydoniga o'tkazildi");
  });
  document.getElementById("copy-enc").addEventListener("click", () => copyText(encOutput.textContent, "Kodlash natijasi nusxalandi!"));
  updateEncoder();

  /* =========================================================
     12. LIVE CLIENT SECURITY TELEMETRY
     ========================================================= */
  document.getElementById("tele-proto").textContent = location.protocol.replace(":", "").toUpperCase();
  document.getElementById("tele-secure").textContent = window.isSecureContext
    ? "Secure Context (Faol)"
    : "Lokal / Standard Context";
  document.getElementById("tele-crypto").textContent = crypto.subtle ? "SubtleCrypto OK" : "CSPRNG Only";
  document.getElementById("tele-hw").textContent = `${navigator.hardwareConcurrency || "N/A"} yadro`;
  document.getElementById("tele-screen").textContent = `${window.screen.width}×${window.screen.height} · ${window.devicePixelRatio || 1}x DPR`;
  document.getElementById("tele-tz").textContent = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  document.getElementById("tele-lang").textContent = `${navigator.language || "uz"} · Zero Trackers`;

  /* =========================================================
     13. INTERACTIVE ROADMAP PROGRESS (LOCALSTORAGE)
     ========================================================= */
  const checkboxes = [...document.querySelectorAll("[data-ms]")];
  const roadPct = document.getElementById("road-pct");
  const roadFill = document.getElementById("road-fill");

  function loadRoadmap() {
    try {
      const raw = localStorage.getItem("asadbek-sec-roadmap");
      if (raw) {
        const state = JSON.parse(raw);
        checkboxes.forEach((cb) => {
          if (cb.dataset.ms in state) cb.checked = Boolean(state[cb.dataset.ms]);
        });
      }
    } catch {}
    updateRoadmapProgress();
  }

  function updateRoadmapProgress() {
    const done = checkboxes.filter((cb) => cb.checked).length;
    const pct = Math.round((done / checkboxes.length) * 100);
    roadPct.textContent = `${pct}% (${done}/${checkboxes.length})`;
    roadFill.style.width = `${pct}%`;

    const state = {};
    checkboxes.forEach((cb) => { state[cb.dataset.ms] = cb.checked; });
    try { localStorage.setItem("asadbek-sec-roadmap", JSON.stringify(state)); } catch {}
  }

  checkboxes.forEach((cb) => cb.addEventListener("change", updateRoadmapProgress));
  loadRoadmap();

  /* =========================================================
     14. CTRL+K COMMAND PALETTE
     ========================================================= */
  const cmdkModal = document.getElementById("cmdk-modal");
  const cmdkInput = document.getElementById("cmdk-input");
  const cmdkList = document.getElementById("cmdk-list");
  let selectedIdx = 0;

  const PALETTE_ITEMS = [
    { title: "Sezar shifri & Chastota grafigi", group: "LAB", run: () => activateTab("tab-caesar", true) },
    { title: "SHA-256 / SHA-512 & Avalanche (WebCrypto)", group: "LAB", run: () => activateTab("tab-hash", true) },
    { title: "JWT Token Dekoderi", group: "LAB", run: () => activateTab("tab-jwt", true) },
    { title: "Parol Entropiyasi & Generator", group: "LAB", run: () => activateTab("tab-password", true) },
    { title: "CTF Kodlash (Base64 / Hex / Morse)", group: "LAB", run: () => activateTab("tab-encoder", true) },
    { title: "Kuchli parol yaratish va nusxalash", group: "AMAL", run: () => copyText(generateStrongPassword(20), "20 belgili kuchli parol nusxalandi!") },
    { title: "Ism shifrini qayta ochish (Decode)", group: "AMAL", run: () => { window.scrollTo({ top: 0, behavior: "smooth" }); runHeroDecode(); } },
    { title: "Mavzu: Emerald Matrix", group: "MAVZU", run: () => applyTheme("emerald", true) },
    { title: "Mavzu: Cyber Cyan", group: "MAVZU", run: () => applyTheme("cyan", true) },
    { title: "Mavzu: Signal Amber", group: "MAVZU", run: () => applyTheme("amber", true) },
    { title: "Brauzer Xavfsizlik Telemetriyasi", group: "BO'LIM", run: () => document.getElementById("telemetriya").scrollIntoView({ behavior: "smooth" }) },
    { title: "O'rganish Rejam (Yo'l xaritasi)", group: "BO'LIM", run: () => document.getElementById("reja").scrollIntoView({ behavior: "smooth" }) },
    { title: "GitHub profilni ochish (@asadbek678)", group: "HAVOLA", run: () => window.open("https://github.com/asadbek678", "_blank", "noopener") },
  ];

  let filteredItems = [...PALETTE_ITEMS];

  function renderPalette() {
    const q = cmdkInput.value.trim().toLowerCase();
    filteredItems = PALETTE_ITEMS.filter(
      (it) => it.title.toLowerCase().includes(q) || it.group.toLowerCase().includes(q)
    );
    selectedIdx = Math.min(selectedIdx, Math.max(0, filteredItems.length - 1));
    cmdkList.innerHTML = "";

    if (!filteredItems.length) {
      const empty = document.createElement("div");
      empty.style.cssText = "padding:1rem;text-align:center;color:var(--text-muted);font-size:0.86rem";
      empty.textContent = "Mos buyruq topilmadi.";
      cmdkList.appendChild(empty);
      return;
    }

    filteredItems.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `cmdk-item${idx === selectedIdx ? " is-selected" : ""}`;
      btn.innerHTML = `<span class="cmdk-item-title"></span><span class="cmdk-item-group"></span>`;
      btn.querySelector(".cmdk-item-title").textContent = item.title;
      btn.querySelector(".cmdk-item-group").textContent = item.group;
      btn.addEventListener("click", () => {
        closePalette();
        item.run();
      });
      cmdkList.appendChild(btn);
    });
  }

  function openPalette() {
    cmdkModal.hidden = false;
    cmdkInput.value = "";
    selectedIdx = 0;
    renderPalette();
    cmdkInput.focus();
  }

  function closePalette() {
    cmdkModal.hidden = true;
  }

  document.getElementById("cmdk-open").addEventListener("click", openPalette);
  document.getElementById("footer-cmdk").addEventListener("click", openPalette);
  cmdkModal.addEventListener("click", (e) => {
    if (e.target === cmdkModal) closePalette();
  });
  cmdkInput.addEventListener("input", () => { selectedIdx = 0; renderPalette(); });
  cmdkInput.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      selectedIdx = (selectedIdx + 1) % Math.max(1, filteredItems.length);
      renderPalette();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      selectedIdx = (selectedIdx - 1 + filteredItems.length) % Math.max(1, filteredItems.length);
      renderPalette();
    } else if (e.key === "Enter" && filteredItems[selectedIdx]) {
      e.preventDefault();
      const chosen = filteredItems[selectedIdx];
      closePalette();
      chosen.run();
    }
  });

  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdkModal.hidden) openPalette();
      else closePalette();
    } else if (e.key === "Escape" && !cmdkModal.hidden) {
      closePalette();
    }
  });

  /* =========================================================
     15. MOUSE-REACTIVE NETWORK CANVAS + LIVE PACKET PULSES
     ========================================================= */
  const canvas = document.getElementById("net-canvas");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let nodes = [];
    let pulses = [];
    const pointer = { x: -9999, y: -9999 };

    function getRgb(varName) {
      return getComputedStyle(root).getPropertyValue(varName).trim() || "52, 211, 153";
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(54, Math.max(22, Math.floor(width / 26)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
      }));
      pulses = [];
    }

    const heroEl = document.getElementById("bosh");
    heroEl.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    });
    heroEl.addEventListener("pointerleave", () => {
      pointer.x = -9999;
      pointer.y = -9999;
    });

    function draw() {
      ctx.clearRect(0, 0, width, height);
      const nodeRgb = getRgb("--canvas-node");
      const linkRgb = getRgb("--canvas-link");

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;

        // Cursor tether
        const pdx = a.x - pointer.x;
        const pdy = a.y - pointer.y;
        const pdist = Math.hypot(pdx, pdy);
        if (pdist < 170) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.strokeStyle = `rgba(${nodeRgb}, ${(1 - pdist / 170) * 0.34})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(a.x, a.y, 1.9, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${nodeRgb}, 0.65)`;
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 145) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(${linkRgb}, ${(1 - dist / 145) * 0.18})`;
            ctx.lineWidth = 1;
            ctx.stroke();

            if (pulses.length < 14 && Math.random() < 0.0018) {
              pulses.push({ a, b, t: 0, speed: 0.015 + Math.random() * 0.02 });
            }
          }
        }
      }

      // Draw travelling data packets along network edges
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.t += p.speed;
        if (p.t >= 1) {
          pulses.splice(i, 1);
          continue;
        }
        const px = p.a.x + (p.b.x - p.a.x) * p.t;
        const py = p.a.y + (p.b.y - p.a.y) * p.t;
        ctx.beginPath();
        ctx.arc(px, py, 2.6, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${nodeRgb}, 0.95)`;
        ctx.fill();
      }

      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize);
    draw();
  }
})();
