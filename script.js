(() => {
  const prefersReducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* =========================================================
     1. TOAST NOTIFICATION & CLIPBOARD HELPER
     ========================================================= */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2200);
  }

  async function copyText(value, label = "Nusxalandi!") {
    if (!value) return;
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

  /* =========================================================
     2. MOBILE MENU & SPOTLIGHT HOVER & SCROLL REVEAL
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
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* =========================================================
     3. HERO CAESAR DECODE ANIMATION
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
      nameEls.forEach((el) => {
        el.textContent = caesar(el.dataset.name, step);
      });
      if (step-- > 0) {
        decodeTimer = setTimeout(tick, 62);
      }
    })();
  }

  runHeroDecode();
  document.getElementById("replay-decode").addEventListener("click", runHeroDecode);

  /* =========================================================
     4. INTERACTIVE HERO TERMINAL
     ========================================================= */
  const termOut = document.getElementById("terminal-output");
  const termForm = document.getElementById("terminal-form");
  const termInput = document.getElementById("terminal-input");

  const COMMANDS = {
    help: () =>
      "Mavjud buyruqlar: whoami, skills, roadmap, cipher, date, clear",
    whoami: () =>
      "Asadbek Tursunbayev — Kiberxavfsizlik yo'nalishida o'rganuvchi va amaliyotchi.",
    skills: () =>
      "Yo'nalishlar: Linux, Bash, TCP/IP Tarmoqlar, Python, Veb xavfsizlik (OWASP), CTF.",
    roadmap: () =>
      "01 Linux -> 02 Tarmoqlar -> 03 Python -> 04 Veb xavfsizlik -> 05 CTF musobaqalari.",
    cipher: () => {
      document.getElementById("shifr").scrollIntoView({ behavior: "smooth" });
      return "Kripto laboratoriyaga o'tildi (#shifr).";
    },
    date: () => new Date().toLocaleString("uz-UZ"),
  };

  function appendTermLine(cmd, output, isErr = false) {
    const line = document.createElement("div");
    line.className = "term-line";
    line.innerHTML = `<span class="term-prompt">asadbek@sec:~$</span> <span class="term-cmd"></span>`;
    line.querySelector(".term-cmd").textContent = cmd;
    termOut.appendChild(line);

    if (output !== null) {
      const out = document.createElement("div");
      out.className = `term-out ${isErr ? "term-err" : "term-ok"}`;
      out.textContent = output;
      termOut.appendChild(out);
    }
    termOut.scrollTop = termOut.scrollHeight;
  }

  function execCommand(raw) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    if (cmd === "clear") {
      termOut.innerHTML = "";
      appendTermLine("clear", "[OK] Terminal tozalandi.");
      return;
    }
    if (COMMANDS[cmd]) {
      appendTermLine(cmd, COMMANDS[cmd]());
    } else {
      appendTermLine(cmd, `Buyruq topilmadi: "${cmd}". Yordam uchun "help" yozing.`, true);
    }
  }

  termForm.addEventListener("submit", (e) => {
    e.preventDefault();
    execCommand(termInput.value);
    termInput.value = "";
  });

  document.querySelectorAll(".chip-cmd").forEach((btn) => {
    btn.addEventListener("click", () => execCommand(btn.dataset.cmd));
  });

  /* =========================================================
     5. CRYPTO LAB TABS
     ========================================================= */
  const tabButtons = [...document.querySelectorAll(".lab-tab")];
  const tabPanels = [...document.querySelectorAll(".lab-panel")];

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("aria-controls");
      tabButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      tabPanels.forEach((panel) => {
        const active = panel.id === targetId;
        panel.hidden = !active;
        panel.classList.toggle("is-active", active);
      });
    });
  });

  /* =========================================================
     6. TOOL 1: CAESAR CIPHER + SHIFT MAP + BRUTE FORCE
     ========================================================= */
  const matnEl = document.getElementById("matn");
  const kalitEl = document.getElementById("kalit");
  const qadamEl = document.getElementById("qadam");
  const natijaEl = document.getElementById("natija");
  const matnNomiEl = document.getElementById("matn-nomi");
  const resultBadgeEl = document.getElementById("result-badge");
  const charCounterEl = document.getElementById("char-counter");
  const shiftMapEl = document.getElementById("shift-map");
  const bruteToggleEl = document.getElementById("brute-toggle");
  const bruteListEl = document.getElementById("brute-list");
  const modeRadios = document.querySelectorAll("[name=rejim]");

  const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const isDecrypting = () => document.querySelector("[name=rejim]:checked").value === "ochish";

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
      const shifted = caesar(sourceText, decryptMode ? 26 - k : k);
      const keySpan = document.createElement("span");
      keySpan.className = "brute-key";
      keySpan.textContent = `K=${String(k).padStart(2, "0")}`;
      const textSpan = document.createElement("span");
      textSpan.textContent = shifted || "—";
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
     7. TOOL 2: PASSWORD STRENGTH & ENTROPY ANALYZER
     ========================================================= */
  const pwInput = document.getElementById("pw-input");
  const pwVerdict = document.getElementById("pw-verdict");
  const pwBars = document.getElementById("pw-bars");
  const pwEntropy = document.getElementById("pw-entropy");
  const pwLength = document.getElementById("pw-length");
  const pwCrack = document.getElementById("pw-crack");
  const pwChecklist = document.getElementById("pw-checklist");

  function formatCrackTime(entropyBits) {
    if (entropyBits <= 0) return "—";
    // Taxminiy 10 milliard urinish/soniya (GPU klasteri)
    const seconds = Math.pow(2, entropyBits) / 1e10;
    if (seconds < 1) return "Bir lahzada";
    if (seconds < 60) return `${Math.round(seconds)} soniya`;
    if (seconds < 3600) return `${Math.round(seconds / 60)} daqiqa`;
    if (seconds < 86400) return `${Math.round(seconds / 3600)} soat`;
    if (seconds < 31536000) return `${Math.round(seconds / 86400)} kun`;
    const years = seconds / 31536000;
    if (years < 1e3) return `${Math.round(years)} yil`;
    if (years < 1e6) return `${Math.round(years / 1e3)} ming yil`;
    if (years < 1e9) return `${Math.round(years / 1e6)} mln yil`;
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
      if (entropy < 36) { level = 1; label = "Zaif"; }
      else if (entropy < 55) { level = 2; label = "O'rtacha"; }
      else if (entropy < 75) { level = 3; label = "Kuchli"; }
      else { level = 4; label = "A'lo daraja"; }
    }
    pwBars.dataset.level = String(level);
    pwVerdict.textContent = label;
  }

  function generateStrongPassword(len = 16) {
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
    for (let i = sets.length; i < len; i++) {
      chars.push(all[buf[i] % all.length]);
    }
    // Fisher-Yates shuffle
    const shuf = new Uint32Array(len);
    crypto.getRandomValues(shuf);
    for (let i = len - 1; i > 0; i--) {
      const j = shuf[i] % (i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    return chars.join("");
  }

  pwInput.addEventListener("input", analyzePassword);

  document.getElementById("pw-generate").addEventListener("click", () => {
    pwInput.value = generateStrongPassword(16);
    analyzePassword();
    showToast("Yangi kuchli parol yaratildi!");
  });

  document.getElementById("pw-toggle").addEventListener("click", () => {
    const isHidden = pwInput.type === "password";
    pwInput.type = isHidden ? "text" : "password";
  });

  document.getElementById("pw-copy").addEventListener("click", () => {
    copyText(pwInput.value, "Parol nusxalandi!");
  });

  analyzePassword();

  /* =========================================================
     8. TOOL 3: CTF ENCODER / DECODER
     ========================================================= */
  const encInput = document.getElementById("enc-input");
  const encOutput = document.getElementById("enc-output");
  const encBadge = document.getElementById("enc-badge");
  const encFormats = document.querySelectorAll("[name=enc-format]");
  const encModes = document.querySelectorAll("[name=enc-mode]");

  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return btoa(bin);
  }

  function base64ToUtf8(b64) {
    const bin = atob(b64.trim());
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  function utf8ToHex(str) {
    return [...new TextEncoder().encode(str)]
      .map((b) => b.toString(16).padStart(2, "0"))
      .join(" ");
  }

  function hexToUtf8(hex) {
    const clean = hex.replace(/[^0-9a-f]/gi, "");
    if (!clean.length || clean.length % 2 !== 0) throw new Error("Hex noto'g'ri");
    const bytes = new Uint8Array(clean.length / 2);
    for (let i = 0; i < clean.length; i += 2) {
      bytes[i / 2] = parseInt(clean.slice(i, i + 2), 16);
    }
    return new TextDecoder().decode(bytes);
  }

  function utf8ToBinary(str) {
    return [...new TextEncoder().encode(str)]
      .map((b) => b.toString(2).padStart(8, "0"))
      .join(" ");
  }

  function binaryToUtf8(bin) {
    const parts = bin.trim().split(/\s+/).filter(Boolean);
    if (!parts.length || parts.some((p) => !/^[01]{1,8}$/.test(p))) {
      throw new Error("Binary noto'g'ri");
    }
    const bytes = new Uint8Array(parts.map((p) => parseInt(p, 2)));
    return new TextDecoder().decode(bytes);
  }

  function updateEncoder() {
    const fmt = document.querySelector("[name=enc-format]:checked").value;
    const mode = document.querySelector("[name=enc-mode]:checked").value;
    const val = encInput.value;

    encBadge.textContent = `${fmt.toUpperCase()} // ${mode === "encode" ? "KODLANGAN" : "DEKODLANGAN"}`;

    if (!val) {
      encOutput.textContent = "—";
      return;
    }

    try {
      let res = "";
      if (fmt === "base64") res = mode === "encode" ? utf8ToBase64(val) : base64ToUtf8(val);
      else if (fmt === "hex") res = mode === "encode" ? utf8ToHex(val) : hexToUtf8(val);
      else if (fmt === "binary") res = mode === "encode" ? utf8ToBinary(val) : binaryToUtf8(val);
      else if (fmt === "rot13") res = caesar(val, 13);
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
    const nextMode = document.querySelector("[name=enc-mode]:checked").value === "encode" ? "decode" : "encode";
    document.querySelector(`[name=enc-mode][value="${nextMode}"]`).checked = true;
    updateEncoder();
    showToast("Natija kirish maydoniga o'tkazildi");
  });

  document.getElementById("copy-enc").addEventListener("click", () => {
    copyText(encOutput.textContent, "Kodlash natijasi nusxalandi!");
  });

  updateEncoder();

  /* =========================================================
     9. SUBTLE HERO NETWORK CANVAS
     ========================================================= */
  const canvas = document.getElementById("net-canvas");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let nodes = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(44, Math.max(18, Math.floor(width / 32)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;

        ctx.beginPath();
        ctx.arc(a.x, a.y, 1.8, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(52, 211, 153, 0.55)";
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 135) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - dist / 135) * 0.16})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize);
    draw();
  }
})();
