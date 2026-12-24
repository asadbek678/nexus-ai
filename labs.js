/* =========================================================
   ADVANCED CYBERSECURITY LABS MODULE
   1. Real AES-256-GCM + PBKDF2 Text & File Encryption (WebCrypto)
   2. LSB Image Steganography (Canvas Bit-Level Hide & Extract)
   3. Interactive SQL Injection Sandbox (Vulnerable vs Prepared)
   4. Full-Screen Matrix Cyber Rain Overlay
   ========================================================= */

/* ---------- helpers ---------- */
function bytesToB64(bytes) {
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function b64ToBytes(b64) {
  const bin = atob(b64.trim());
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function bytesToHex(bytes) {
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/* =========================================================
   1. AES-256-GCM + PBKDF2 (100,000 ITERATIONS)
   ========================================================= */
export function initAesLab({ sfx, showToast, copyText }) {
  const modeRadios = document.querySelectorAll("[name=aes-mode]");
  const passEl = document.getElementById("aes-pass");
  const textEl = document.getElementById("aes-text");
  const runBtn = document.getElementById("aes-run");
  const outEl = document.getElementById("aes-output");
  const saltEl = document.getElementById("aes-salt");
  const ivEl = document.getElementById("aes-iv");
  const tagEl = document.getElementById("aes-tag");
  const swapBtn = document.getElementById("aes-swap");
  const copyBtn = document.getElementById("aes-copy");
  const fileInput = document.getElementById("aes-file-input");
  const fileStatus = document.getElementById("aes-file-status");
  if (!passEl || !textEl || !runBtn) return;

  const isDecrypt = () => document.querySelector("[name=aes-mode]:checked").value === "decrypt";

  async function deriveKey(password, salt) {
    const keyMat = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(password),
      "PBKDF2",
      false,
      ["deriveKey"]
    );
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
      keyMat,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  }

  async function runTextAes() {
    if (!crypto.subtle) {
      outEl.textContent = "[ERR] Web Crypto API faqat HTTPS yoki localhost da ishlaydi.";
      return;
    }
    const pass = passEl.value;
    const raw = textEl.value;
    if (!pass) {
      sfx.playError();
      showToast("PAROL KIRITING!");
      return;
    }
    if (!raw.trim()) {
      outEl.textContent = "—";
      return;
    }

    try {
      if (!isDecrypt()) {
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const key = await deriveKey(pass, salt);
        const cipherBuf = await crypto.subtle.encrypt(
          { name: "AES-GCM", iv },
          key,
          new TextEncoder().encode(raw)
        );
        const cipherBytes = new Uint8Array(cipherBuf);
        const authTag = cipherBytes.slice(-16);

        const packed = `NEXUS1.${bytesToB64(salt)}.${bytesToB64(iv)}.${bytesToB64(cipherBytes)}`;
        outEl.textContent = packed;
        saltEl.textContent = bytesToHex(salt);
        ivEl.textContent = bytesToHex(iv);
        tagEl.textContent = bytesToHex(authTag);
        sfx.playAvalanche();
        showToast("AES-256-GCM SHIFRLANDI!");
      } else {
        const parts = raw.trim().split(".");
        if (parts.length !== 4 || parts[0] !== "NEXUS1") {
          throw new Error("Format NEXUS1.<salt>.<iv>.<cipher> bo'lishi kerak");
        }
        const salt = b64ToBytes(parts[1]);
        const iv = b64ToBytes(parts[2]);
        const cipherBytes = b64ToBytes(parts[3]);
        const key = await deriveKey(pass, salt);
        const plainBuf = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, cipherBytes);
        const plain = new TextDecoder().decode(plainBuf);
        outEl.textContent = plain;
        saltEl.textContent = bytesToHex(salt);
        ivEl.textContent = bytesToHex(iv);
        tagEl.textContent = bytesToHex(cipherBytes.slice(-16));
        sfx.playSuccess();
        showToast("AES-256-GCM MUVAFFAQIYATLI OCHILDI!");
      }
    } catch {
      outEl.textContent = "[ERR] Parol noto'g'ri yoki shifrlangan ma'lumot buzilgan (GCM Auth Tag rad etildi).";
      sfx.playError();
    }
  }

  runBtn.addEventListener("click", runTextAes);
  modeRadios.forEach((r) => r.addEventListener("change", () => {
    runBtn.textContent = isDecrypt() ? "AES-256 OCHISH" : "AES-256 SHIFRLASH";
  }));

  swapBtn.addEventListener("click", () => {
    const out = outEl.textContent;
    if (!out || out === "—" || out.startsWith("[ERR]")) return;
    textEl.value = out;
    const next = isDecrypt() ? "encrypt" : "decrypt";
    document.querySelector(`[name=aes-mode][value="${next}"]`).checked = true;
    runBtn.textContent = next === "decrypt" ? "AES-256 OCHISH" : "AES-256 SHIFRLASH";
    sfx.playTick();
  });

  copyBtn.addEventListener("click", () => copyText(outEl.textContent, "AES NATIJA NUSXALANDI"));

  // Local File Encrypt / Decrypt (.nexus.enc)
  if (fileInput) {
    fileInput.addEventListener("change", async () => {
      const file = fileInput.files[0];
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) {
        fileStatus.textContent = "[ERR] Fayl 5 MB dan kichik bo'lishi kerak.";
        sfx.playError();
        return;
      }
      const pass = passEl.value;
      if (!pass) {
        fileStatus.textContent = "[ERR] Avval parol kiriting.";
        sfx.playError();
        return;
      }
      try {
        const arr = new Uint8Array(await file.arrayBuffer());
        if (!file.name.endsWith(".nexus.enc")) {
          const salt = crypto.getRandomValues(new Uint8Array(16));
          const iv = crypto.getRandomValues(new Uint8Array(12));
          const key = await deriveKey(pass, salt);
          const enc = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, arr));
          const merged = new Uint8Array(4 + 16 + 12 + enc.length);
          merged.set(new TextEncoder().encode("NXF1"), 0);
          merged.set(salt, 4);
          merged.set(iv, 20);
          merged.set(enc, 32);

          const blob = new Blob([merged], { type: "application/octet-stream" });
          const a = document.createElement("a");
          a.href = URL.createObjectURL(blob);
          a.download = `${file.name}.nexus.enc`;
          a.click();
          URL.revokeObjectURL(a.href);
          fileStatus.textContent = `[OK] Shifrlangan fayl yuklandi: ${file.name}.nexus.enc`;
          sfx.playSuccess();
        } else {
          const magic = new TextDecoder().decode(arr.subarray(0, 4));
          if (magic !== "NXF1") throw new Error("Noto'g'ri fayl");
          const salt = arr.subarray(4, 20);
          const iv = arr.subarray(20, 32);
          const enc = arr.subarray(32);
          const key = await deriveKey(pass, salt);
          const dec = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, enc);
          const blob = new Blob([dec]);
          const a = document.createElement("a");
          a.href = URL.createObjectURL(blob);
          a.download = file.name.replace(/\.nexus\.enc$/, "") || "decrypted.bin";
          a.click();
          URL.revokeObjectURL(a.href);
          fileStatus.textContent = `[OK] Fayl muvaffaqiyatli ochildi: ${a.download}`;
          sfx.playSuccess();
        }
      } catch {
        fileStatus.textContent = "[ERR] Faylni ochishda xatolik — parol noto'g'ri bo'lishi mumkin.";
        sfx.playError();
      }
      fileInput.value = "";
    });
  }

  // Run initial sample encryption automatically so visitors see real live AES-256-GCM immediately!
  runTextAes();
}

/* =========================================================
   2. LSB IMAGE STEGANOGRAPHY (CANVAS PIXEL BIT-LEVEL)
   ========================================================= */
export function initStegoLab({ sfx, showToast }) {
  const fileEl = document.getElementById("stego-file");
  const sampleBtn = document.getElementById("stego-sample");
  const msgEl = document.getElementById("stego-msg");
  const encodeBtn = document.getElementById("stego-encode");
  const decodeBtn = document.getElementById("stego-decode");
  const downloadBtn = document.getElementById("stego-download");
  const canvas = document.getElementById("stego-canvas");
  const statusEl = document.getElementById("stego-status");
  const capEl = document.getElementById("stego-cap");
  if (!canvas || !encodeBtn) return;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  let hasImage = false;
  let encodedDataUrl = null;
  const MAGIC = [0x4e, 0x58, 0x53, 0x54]; // "NXST"

  function updateCapacity() {
    if (!hasImage) {
      capEl.textContent = "SIG'IM: —";
      return;
    }
    const maxBytes = Math.floor((canvas.width * canvas.height * 3) / 8) - 8;
    const used = new TextEncoder().encode(msgEl.value).length;
    capEl.textContent = `SIG'IM: ${used} / ${maxBytes} BAYT (${canvas.width}×${canvas.height}px)`;
  }

  function loadSampleImage() {
    canvas.width = 480;
    canvas.height = 270;
    const g = ctx.createLinearGradient(0, 0, 480, 270);
    g.addColorStop(0, "#05070e");
    g.addColorStop(0.5, "#0d1b22");
    g.addColorStop(1, "#07140d");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 480, 270);

    // Draw sharp cyber grid & geometric shield emblem
    ctx.strokeStyle = "rgba(200, 255, 0, 0.14)";
    ctx.lineWidth = 1;
    for (let x = 0; x < 480; x += 24) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 270); ctx.stroke();
    }
    for (let y = 0; y < 270; y += 24) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(480, y); ctx.stroke();
    }
    ctx.strokeStyle = "#c8ff00";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(240, 42);
    ctx.lineTo(318, 76);
    ctx.lineTo(318, 145);
    ctx.quadraticCurveTo(318, 202, 240, 232);
    ctx.quadraticCurveTo(162, 202, 162, 145);
    ctx.lineTo(162, 76);
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = "#f4f4f0";
    ctx.font = "bold 20px monospace";
    ctx.textAlign = "center";
    ctx.fillText("ASADBEK // STEGO CARRIER", 240, 142);
    ctx.fillStyle = "#c8ff00";
    ctx.font = "12px monospace";
    ctx.fillText("LSB RGB PIXEL CONTAINER · 480x270 PNG", 240, 168);

    hasImage = true;
    encodedDataUrl = null;
    downloadBtn.disabled = true;
    updateCapacity();
    statusEl.textContent = "[OK] Namuna rasm yaratildi — maxfiy matn yozib 'RASMGA YASHIRISH' ni bosing.";
  }

  function loadImageFile(file) {
    const img = new Image();
    img.onload = () => {
      const maxDim = 900;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      canvas.width = Math.max(16, Math.round(img.width * scale));
      canvas.height = Math.max(16, Math.round(img.height * scale));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      hasImage = true;
      encodedDataUrl = null;
      downloadBtn.disabled = true;
      updateCapacity();
      statusEl.textContent = `[OK] Rasm yuklandi (${canvas.width}×${canvas.height}). Yashirish yoki o'qish mumkin.`;
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(file);
  }

  fileEl.addEventListener("change", () => {
    if (fileEl.files[0]) loadImageFile(fileEl.files[0]);
  });
  sampleBtn.addEventListener("click", () => { sfx.playTick(); loadSampleImage(); });
  msgEl.addEventListener("input", updateCapacity);

  encodeBtn.addEventListener("click", () => {
    if (!hasImage) loadSampleImage();
    const payload = new TextEncoder().encode(msgEl.value);
    const maxBytes = Math.floor((canvas.width * canvas.height * 3) / 8) - 8;
    if (!payload.length) {
      statusEl.textContent = "[ERR] Yashirish uchun matn kiriting.";
      sfx.playError();
      return;
    }
    if (payload.length > maxBytes) {
      statusEl.textContent = "[ERR] Matn rasm sig'imidan katta.";
      sfx.playError();
      return;
    }

    const header = new Uint8Array(8 + payload.length);
    header.set(MAGIC, 0);
    const view = new DataView(header.buffer);
    view.setUint32(4, payload.length, false);
    header.set(payload, 8);

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const px = imgData.data;
    let bitIdx = 0;
    const totalBits = header.length * 8;

    for (let i = 0; i < px.length && bitIdx < totalBits; i += 4) {
      for (let ch = 0; ch < 3 && bitIdx < totalBits; ch++) {
        const byteVal = header[bitIdx >> 3];
        const bit = (byteVal >> (7 - (bitIdx & 7))) & 1;
        px[i + ch] = (px[i + ch] & 0xfe) | bit;
        bitIdx++;
      }
    }

    ctx.putImageData(imgData, 0, 0);
    encodedDataUrl = canvas.toDataURL("image/png");
    downloadBtn.disabled = false;
    statusEl.textContent = `[OK] ${payload.length} bayt (${totalBits} bit) rasm piksellariga ko'rinmas qilib yashirildi! PNG yuklab olishingiz yoki 'O'QISH' bilan tekshirishingiz mumkin.`;
    sfx.playSuccess();
    showToast("LSB STEGANOGRAFIYA: XABAR YASHIRILDI!");
  });

  decodeBtn.addEventListener("click", () => {
    if (!hasImage) {
      statusEl.textContent = "[ERR] Avval rasm yuklang.";
      sfx.playError();
      return;
    }
    const px = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    function readBytes(startBit, count) {
      const out = new Uint8Array(count);
      let bIdx = 0;
      let curBit = 0;
      const endBit = startBit + count * 8;
      for (let i = 0; i < px.length && curBit < endBit; i += 4) {
        for (let ch = 0; ch < 3 && curBit < endBit; ch++) {
          if (curBit >= startBit) {
            const bit = px[i + ch] & 1;
            out[bIdx >> 3] = (out[bIdx >> 3] << 1) | bit;
            bIdx++;
          }
          curBit++;
        }
      }
      return out;
    }

    const head = readBytes(0, 8);
    if (head[0] !== MAGIC[0] || head[1] !== MAGIC[1] || head[2] !== MAGIC[2] || head[3] !== MAGIC[3]) {
      statusEl.textContent = "[INFO] Ushbu rasmda yashirin NXST stego-xabar topilmadi.";
      sfx.playError();
      return;
    }
    const len = new DataView(head.buffer).getUint32(4, false);
    const maxBytes = Math.floor((canvas.width * canvas.height * 3) / 8) - 8;
    if (len <= 0 || len > maxBytes) {
      statusEl.textContent = "[ERR] Stego sarlavhasi buzilgan.";
      sfx.playError();
      return;
    }
    const secretBytes = readBytes(64, len);
    const secretText = new TextDecoder().decode(secretBytes);
    msgEl.value = secretText;
    statusEl.textContent = `[EXTRACTED] Yashirin xabar topildi (${len} bayt): "${secretText}"`;
    sfx.playSuccess();
    showToast("YASHIRIN XABAR CHIQARIB OLINDI!");
  });

  downloadBtn.addEventListener("click", () => {
    if (!encodedDataUrl) return;
    const a = document.createElement("a");
    a.href = encodedDataUrl;
    a.download = "asadbek-stego-secret.png";
    a.click();
    sfx.playTick();
    showToast("STEGO PNG YUKLAB OLINDI");
  });

  loadSampleImage();
}

/* =========================================================
   3. INTERACTIVE SQL INJECTION SANDBOX (ATTACK VS DEFENSE)
   ========================================================= */
export function initSqliLab({ sfx, showToast }) {
  const userEl = document.getElementById("sqli-user");
  const passEl = document.getElementById("sqli-pass");
  const formEl = document.getElementById("sqli-form");
  const queryEl = document.getElementById("sqli-query");
  const resultEl = document.getElementById("sqli-result");
  const defenseEl = document.getElementById("sqli-defense");
  const modeBadge = document.getElementById("sqli-mode-badge");
  if (!formEl || !queryEl) return;

  function escHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function isInjectionPayload(u, p) {
    const combined = `${u} ${p}`;
    return /('\s*or\s*['"]?\d+['"]?\s*=\s*['"]?\d+|'\s*--|'\s*#|union\s+select)/i.test(combined);
  }

  function renderQueryPreview() {
    const u = userEl.value;
    const p = passEl.value;
    const safe = defenseEl.checked;
    modeBadge.textContent = safe ? "PREPARED STATEMENT (XAVFSIZ)" : "STRING CONCAT (ZAIF!)";
    modeBadge.classList.toggle("sqli-safe", safe);

    if (safe) {
      queryEl.innerHTML =
        `<span class="sql-kw">SELECT</span> id, username, role <span class="sql-kw">FROM</span> users\n` +
        `<span class="sql-kw">WHERE</span> username = <span class="sql-param">$1</span> <span class="sql-kw">AND</span> password = <span class="sql-param">$2</span>;\n\n` +
        `<span class="sql-dim">-- Bound params (kod sifatida emas, oddiy matn sifatida uzatiladi):</span>\n` +
        `<span class="sql-param">$1</span> = ${escHtml(JSON.stringify(u))}\n` +
        `<span class="sql-param">$2</span> = ${escHtml(JSON.stringify(p))}`;
    } else {
      const injected = isInjectionPayload(u, p);
      const uHtml = injected ? `<span class="sql-inj">${escHtml(u)}</span>` : `<span class="sql-str">${escHtml(u)}</span>`;
      const pHtml = `<span class="sql-str">${escHtml(p)}</span>`;
      queryEl.innerHTML =
        `<span class="sql-kw">SELECT</span> id, username, role <span class="sql-kw">FROM</span> users\n` +
        `<span class="sql-kw">WHERE</span> username = '${uHtml}' <span class="sql-kw">AND</span> password = '${pHtml}';`;
    }
  }

  function runLogin(e) {
    if (e) e.preventDefault();
    const u = userEl.value;
    const p = passEl.value;
    const safe = defenseEl.checked;
    const injected = isInjectionPayload(u, p);
    renderQueryPreview();

    if (safe) {
      if (u === "asadbek" && p === "cyber2026") {
        resultEl.className = "sqli-result is-ok";
        resultEl.textContent = "[200 OK] Qonuniy kirish: asadbek (role: learner). Prepared Statement faol.";
        sfx.playSuccess();
      } else if (injected) {
        resultEl.className = "sqli-result is-blocked";
        resultEl.textContent =
          "[403 BLOCKED] SQL INJECTION TO'SILDI!\nPrepared Statement ($1, $2) kiritilgan payloadni SQL buyrug'i emas, oddiy qator sifatida qayta ishladi.";
        sfx.playShieldHit();
        showToast("PREPARED STATEMENT HUJUMNI TO'SDI!");
      } else {
        resultEl.className = "sqli-result";
        resultEl.textContent = "[401 DENIED] Foydalanuvchi nomi yoki parol noto'g'ri.";
        sfx.playTick();
      }
    } else {
      if (injected) {
        resultEl.className = "sqli-result is-breach";
        resultEl.textContent =
          "[BREACH! AUTH BYPASSED] ZAIF SO'ROV BUZILDI!\nNatija: { id: 1, username: 'admin', role: 'SUPERUSER' }\nSabab: Kiritilgan tirnoq (') SQL mantiqini o'zgartirdi! Endi 'PREPARED STATEMENT' ni yoqib qayta sinang.";
        sfx.playError();
        showToast("SQL INJECTION MUVAFFAQIYATLI O'TDI (ZAIF REJIM)");
      } else if (u === "asadbek" && p === "cyber2026") {
        resultEl.className = "sqli-result is-ok";
        resultEl.textContent = "[200 OK] Oddiy kirish: asadbek.";
        sfx.playSuccess();
      } else {
        resultEl.className = "sqli-result";
        resultEl.textContent = "[401 DENIED] Login noto'g'ri. Yuqoridagi SQLi payloadlardan birini sinab ko'ring.";
        sfx.playTick();
      }
    }
  }

  userEl.addEventListener("input", renderQueryPreview);
  passEl.addEventListener("input", renderQueryPreview);
  defenseEl.addEventListener("change", () => { sfx.playTick(); runLogin(); });
  formEl.addEventListener("submit", runLogin);

  document.querySelectorAll("[data-sqli-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = btn.dataset.sqliPreset;
      if (p === "or") { userEl.value = "' OR '1'='1' --"; passEl.value = "anything"; }
      else if (p === "admin") { userEl.value = "admin' --"; passEl.value = ""; }
      else { userEl.value = "asadbek"; passEl.value = "cyber2026"; }
      runLogin();
    });
  });

  renderQueryPreview();
}

/* =========================================================
   4. FULL-SCREEN MATRIX RAIN & CYBER SCAN OVERLAY
   ========================================================= */
export function initMatrixOverlay({ sfx }) {
  const overlay = document.getElementById("matrix-overlay");
  const canvas = document.getElementById("matrix-canvas");
  const closeBtn = document.getElementById("matrix-close");
  if (!overlay || !canvas) return { open() {}, close() {} };

  const ctx = canvas.getContext("2d");
  const CHARS = "01アイウエオカキクケコサシスセソASADBEKSEC#$%@0123456789";
  let rafId = null;
  let cols = [];
  const fontSize = 15;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const count = Math.ceil(canvas.width / fontSize);
    cols = Array.from({ length: count }, () => Math.floor(Math.random() * -40));
  }

  function frame() {
    const rgb = getComputedStyle(document.documentElement).getPropertyValue("--accent-rgb").trim() || "200, 255, 0";
    ctx.fillStyle = "rgba(3, 3, 5, 0.08)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.font = `600 ${fontSize}px "JetBrains Mono", monospace`;
    for (let i = 0; i < cols.length; i++) {
      const ch = CHARS[Math.floor(Math.random() * CHARS.length)];
      const x = i * fontSize;
      const y = cols[i] * fontSize;
      ctx.fillStyle = Math.random() > 0.94 ? "#ffffff" : `rgba(${rgb}, 0.85)`;
      ctx.fillText(ch, x, y);
      if (y > canvas.height && Math.random() > 0.975) cols[i] = 0;
      else cols[i]++;
    }
    rafId = requestAnimationFrame(frame);
  }

  function open() {
    overlay.hidden = false;
    resize();
    ctx.fillStyle = "#030305";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(frame);
    sfx.playBoot();
  }

  function close() {
    overlay.hidden = true;
    cancelAnimationFrame(rafId);
    rafId = null;
  }

  closeBtn.addEventListener("click", close);
  window.addEventListener("resize", () => { if (!overlay.hidden) resize(); });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !overlay.hidden) close();
  });

  return { open, close };
}
