/* =========================================================
   TRILINGUAL I18N ENGINE (UZ / EN / RU)
   ========================================================= */

export const TRANSLATIONS = {
  uz: {
    nav_radar: "3D Radar",
    nav_ctf: "CTF",
    nav_crypto: "Kripto",
    nav_shell: "Shell",
    nav_projects: "Loyihalar",
    hero_kicker: "[ KIBERXAVFSIZLIK MUHANDISLIGI // INTERAKTIV 3D LABORATORIYA ]",
    hero_stmt:
      "Sichqoncha bilan <strong>3D Kiber-Qalqonni 360° aylantiring</strong>: <strong>SIMULATE ATTACK</strong> bosib GLSL energiya to'lqinini ko'ring, <strong>EXPLODE CORE</strong> bilan qulfni oching yoki <strong>3 bosqichli Mini CTF</strong> ni yechib <code>ROOT ACCESS</code> ni qo'lga kiriting!",
    s1_title: "3D GLOBAL THREAT GLOBE",
    s1_desc:
      "Nuqtali qit'alar matritsasi, <strong>Toshkent mayog'i</strong> va shaharlararo real vaqtda uchuvchi 3D lazer hujum traektoriyalari. Globusni sichqoncha bilan 360° aylantiring.",
    s2_title: "HACK THIS PORTFOLIO",
    s3_title: "KRIPTO ENGINE",
    s3_desc:
      "8 ta real kiberxavfsizlik moduli: AES-256-GCM, SHA-256 Avalanche, LSB Steganografiya, SQL Injection Sandbox, Sezar kriptoanalizi, JWT X-Ray, CSPRNG parol va CTF Codec.",
    s4_title: "SHELL & TELEMETRIYA",
    s4_desc:
      "Terminaldan 3D Vaultni boshqaring (<code>attack</code>, <code>explode</code>), <code>matrix</code> rejimini yoqing yoki <code>unlock FLAG{...}</code> bilan CTF flaglarni topshiring.",
    s5_title: "O'RGANISH REJAM",
    s6_title: "LOYIHALAR & ALOQA",
    s6_desc:
      "Ochiq manbali xavfsizlik vositalari, stajirovka/hamkorlik uchun aloqa va 1 bosishda chop etishga tayyor PDF CV.",
    cv_btn: "PDF CV CHOP ETISH",
  },
  en: {
    nav_radar: "3D Radar",
    nav_ctf: "CTF",
    nav_crypto: "Crypto",
    nav_shell: "Shell",
    nav_projects: "Projects",
    hero_kicker: "[ CYBERSECURITY ENGINEERING // INTERACTIVE 3D LABORATORY ]",
    hero_stmt:
      "Drag to <strong>orbit the 3D Cyber Shield 360°</strong>: hit <strong>SIMULATE ATTACK</strong> to trigger GLSL shockwave ripples, <strong>EXPLODE CORE</strong> to inspect the vault layers, or solve the <strong>3-Stage Mini CTF</strong> for <code>ROOT ACCESS</code>!",
    s1_title: "3D GLOBAL THREAT GLOBE",
    s1_desc:
      "Dot-matrix continents, a live <strong>Tashkent beacon</strong>, and real-time 3D laser attack arcs flying between global hubs. Drag to orbit 360°.",
    s2_title: "HACK THIS PORTFOLIO",
    s3_title: "CRYPTO ENGINE",
    s3_desc:
      "8 client-side security modules: real AES-256-GCM, SHA-256 Avalanche, LSB Image Steganography, SQL Injection Sandbox, Caesar Frequency Analysis, JWT X-Ray, CSPRNG Entropy & CTF Codec.",
    s4_title: "SHELL & TELEMETRY",
    s4_desc:
      "Control the 3D Vault from ZSH (<code>attack</code>, <code>explode</code>), launch full-screen <code>matrix</code> rain, or submit CTF flags via <code>unlock FLAG{...}</code>.",
    s5_title: "LEARNING ROADMAP",
    s6_title: "PROJECTS & CONTACT",
    s6_desc:
      "Open-source security experiments, direct contact for collaborations/internships, and a 1-click print-ready PDF Resume.",
    cv_btn: "PRINT PDF RESUME",
  },
  ru: {
    nav_radar: "3D Радар",
    nav_ctf: "CTF",
    nav_crypto: "Крипто",
    nav_shell: "Терминал",
    nav_projects: "Проекты",
    hero_kicker: "[ КИБЕРБЕЗОПАСНОСТЬ // ИНТЕРАКТИВНАЯ 3D ЛАБОРАТОРИЯ ]",
    hero_stmt:
      "Вращайте <strong>3D Кибер-Щит на 360°</strong>: нажмите <strong>SIMULATE ATTACK</strong> для GLSL-волн удара, <strong>EXPLODE CORE</strong> чтобы раскрыть слои хранилища, или пройдите <strong>Мини-CTF из 3 этапов</strong> ради <code>ROOT ACCESS</code>!",
    s1_title: "3D ГЛОБУС КИБЕРУГРОЗ",
    s1_desc:
      "Точечная матрица континентов, <strong>маяк Ташкента</strong> и 3D-лазерные дуги атак в реальном времени. Вращайте глобус мышью на 360°.",
    s2_title: "ВЗЛОМАЙ ПОРТФОЛИО",
    s3_title: "КРИПТО-ДВИЖОК",
    s3_desc:
      "8 реальных модулей: AES-256-GCM, SHA-256 Avalanche, LSB-стеганография, песочница SQL-инъекций, криптоанализ Цезаря, JWT X-Ray, энтропия паролей и CTF-кодек.",
    s4_title: "ZSH И ТЕЛЕМЕТРИЯ",
    s4_desc:
      "Управляйте 3D-хранилищем из терминала (<code>attack</code>, <code>explode</code>), запускайте режим <code>matrix</code> или сдавайте флаги командой <code>unlock FLAG{...}</code>.",
    s5_title: "ПЛАН ОБУЧЕНИЯ",
    s6_title: "ПРОЕКТЫ И КОНТАКТЫ",
    s6_desc:
      "Инструменты с открытым исходным кодом, контакты для стажировок и мгновенный экспорт резюме в PDF.",
    cv_btn: "ПЕЧАТЬ PDF РЕЗЮМЕ",
  },
};

export function initI18n({ sfx, showToast }) {
  const btns = [...document.querySelectorAll("[data-lang]")];

  function applyLang(lang, announce = false) {
    const dict = TRANSLATIONS[lang];
    if (!dict) return;
    document.documentElement.lang = lang;
    try { localStorage.setItem("asadbek-v5-lang", lang); } catch {}
    btns.forEach((b) => b.classList.toggle("is-active", b.dataset.lang === lang));

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      if (dict[key]) el.textContent = dict[key];
    });
    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.dataset.i18nHtml;
      if (dict[key]) el.innerHTML = dict[key];
    });

    if (announce) {
      sfx.playTick();
      showToast(`LANG: ${lang.toUpperCase()}`);
    }
  }

  try {
    const saved = localStorage.getItem("asadbek-v5-lang");
    if (saved && TRANSLATIONS[saved]) applyLang(saved, false);
  } catch {}

  btns.forEach((b) => b.addEventListener("click", () => applyLang(b.dataset.lang, true)));

  return { applyLang };
}
