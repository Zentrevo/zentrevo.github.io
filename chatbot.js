/* ── ZENTREVO FEMALE VOICE TRAVEL GUIDE (KARTHI) + SCROLL REVIEW ── */
(function () {
  if (document.getElementById('zt-bot-root')) return;

  const PERSONAS = {
    en: { name: 'Karthi', bcp: 'en-US', hints: /aria|jenny|sonia|neerja|libby|samantha|victoria|karen|tessa|zira|heera|veena|lekha|female/i,
      greet: (t) => `Hi! I'm Karthi from Zentrevo. Exploring ${t}? Tell me your budget, travel month, or dream destination!`,
      ask: 'Ask Karthi', ph: 'Ask Karthi or tap mic...',
      review: "You've explored the whole page! Please leave a quick review of our website to unlock our Travel Games!" },
    es: { name: 'Sofía', bcp: 'es-ES', hints: /elvira|helena|laura|monica|paulina|sabina|paloma|lucia|sofia|español|female/i,
      greet: (t) => `¡Hola! Soy Sofía de Zentrevo. ¿Explorando ${t}? ¡Cuéntame tu presupuesto, mes de viaje o destino soñado!`,
      ask: 'Pregunta a Sofía', ph: 'Pregunta a Sofía o usa el micrófono...',
      review: '¡Has explorado toda la página! ¡Deja una breve reseña para desbloquear nuestros Juegos de Viaje!' },
    fr: { name: 'Camille', bcp: 'fr-FR', hints: /denise|amelie|hortense|julie|celine|virginie|français|female/i,
      greet: (t) => `Bonjour ! Je suis Camille de Zentrevo. Vous explorez ${t} ? Dites-moi votre budget ou votre destination de rêve !`,
      ask: 'Demander à Camille', ph: 'Demandez à Camille ou parlez...',
      review: 'Vous avez parcouru toute la page ! Laissez un avis rapide pour débloquer nos Jeux de Voyage !' },
    de: { name: 'Hannah', bcp: 'de-DE', hints: /katja|hedda|vicki|anna|petra|marlene|deutsch|female/i,
      greet: (t) => `Hallo! Ich bin Hannah von Zentrevo. Entdecken Sie ${t}? Nennen Sie mir Ihr Budget oder Ihr Traumziel!`,
      ask: 'Frag Hannah', ph: 'Frag Hannah oder nutze das Mikrofon...',
      review: 'Du hast die ganze Seite entdeckt! Hinterlasse eine kurze Bewertung, um unsere Reisespiele freizuschalten!' },
    pt: { name: 'Beatriz', bcp: 'pt-PT', hints: /francisca|raquel|maria|heloisa|leticia|português|female/i,
      greet: (t) => `Olá! Sou a Beatriz da Zentrevo. Explorando ${t}? Conte-me seu orçamento, mês de viagem ou destino dos sonhos!`,
      ask: 'Perguntar à Beatriz', ph: 'Pergunte à Beatriz ou use o microfone...',
      review: 'Você explorou toda a página! Deixe uma avaliação rápida para desbloquear nossos Jogos de Viagem!' },
    ru: { name: 'Alina', bcp: 'ru-RU', hints: /svetlana|irina|dariya|milena|katya|русский|female/i,
      greet: (t) => `Привет! Я Алина из Zentrevo. Изучаете ${t}? Расскажите о вашем бюджете или направлении мечты!`,
      ask: 'Спросить Алину', ph: 'Спросите Алину или нажмите микрофон...',
      review: 'Вы просмотрели всю страницу! Оставьте короткий отзыв, чтобы открыть наши игры для путешественников!' },
    ar: { name: 'Layla', bcp: 'ar-SA', hints: /salma|zariyah|fatima|mariam|laila|naayf|female/i,
      greet: (t) => `مرحباً! أنا ليلى من زينتريفو. هل تستكشف ${t}؟ أخبرني بميزانيتك أو وجهتك المفضلة!`,
      ask: 'اسأل ليلى', ph: 'اسأل ليلى أو استخدم الميكروفون...',
      review: 'لقد تصفحت الصفحة بالكامل! اترك تقييماً سريعاً لفتح ألعاب السفر الخاصة بنا!' },
    bn: { name: 'Ananya', bcp: 'bn-IN', hints: /tanishaa|bashkar|bengali|bangla|female/i,
      greet: (t) => `হ্যালো! আমি জেনট্রেভোর অনন্যা। ${t} দেখছেন? আপনার বাজেট বা পছন্দের গন্তব্য বলুন!`,
      ask: 'অনন্যাকে জিজ্ঞাসা করুন', ph: 'অনন্যাকে জিজ্ঞাসা করুন বা মাইক ব্যবহার করুন...',
      review: 'আপনি পুরো পেজটি দেখেছেন! আমাদের ট্রাভেল গেমস আনলক করতে একটি ছোট রিভিউ দিন!' },
    tr: { name: 'Elif', bcp: 'tr-TR', hints: /emel|seda|yelda|türkçe|female/i,
      greet: (t) => `Merhaba! Ben Zentrevo'dan Elif. ${t} sayfasını mı inceliyorsunuz? Bütçenizi veya hayalinizdeki rotayı söyleyin!`,
      ask: "Elif'e Sor", ph: "Elif'e sor veya mikrofona dokun...",
      review: 'Tüm sayfayı incelediniz! Seyahat oyunlarımızı açmak için kısa bir değerlendirme bırakın!' },
    af: { name: 'Annelize', bcp: 'af-ZA', hints: /adri|afrikaans|female/i,
      greet: (t) => `Hallo! Ek is Annelize van Zentrevo. Verken jy ${t}? Vertel my jou begroting of droombestemming!`,
      ask: 'Vra Annelize', ph: 'Vra Annelize of gebruik die mikrofoon...',
      review: 'Jy het die hele bladsy verken! Laat ’n vinnige resensie om ons Reisspeletjies te ontsluit!' },
    ro: { name: 'Elena', bcp: 'ro-RO', hints: /alina|ioana|română|female/i,
      greet: (t) => `Bună! Sunt Elena de la Zentrevo. Explorezi ${t}? Spune-mi bugetul sau destinația ta de vis!`,
      ask: 'Întreabă pe Elena', ph: 'Întreabă pe Elena sau folosește microfonul...',
      review: 'Ai explorat toată pagina! Lasă o scurtă recenzie pentru a debloca Jocurile noastre de Călătorie!' },
    ms: { name: 'Aisyah', bcp: 'ms-MY', hints: /yasmin|melayu|female/i,
      greet: (t) => `Hai! Saya Aisyah dari Zentrevo. Sedang melihat ${t}? Beritahu saya bajet atau destinasi impian anda!`,
      ask: 'Tanya Aisyah', ph: 'Tanya Aisyah atau tekan mikrofon...',
      review: 'Anda telah meneroka seluruh halaman! Tinggalkan ulasan ringkas untuk membuka Permainan Percutian kami!' }
  };
  const parts = window.location.pathname.split('/').filter(Boolean);
  const currentLang = (parts.length > 0 && PERSONAS[parts[0]]) ? parts[0] : 'en';
  const persona = PERSONAS[currentLang] || PERSONAS.en;
  const bcpLang = persona.bcp;
  const prefix = currentLang === 'en' ? '/' : ('/' + currentLang + '/');
  const isThankYou = window.location.pathname.includes('thank-you.html');

  const h1El = document.querySelector('h1');
  const pageTopic = h1El ? h1El.textContent.trim().replace(/\s+/g, ' ') : 'Zentrevo Travel';
  const normPath = window.location.pathname.replace(/^\/(af|ar|bn|fr|de|pt|ro|ru|es|tr|ms)(?=\/|$)/, '') || '/';

  let indexCache = null;
  let voiceEnabled = localStorage.getItem('zt_voice_muted') !== '1';

  function loadIndex() {
    if (indexCache) return Promise.resolve(indexCache);
    return fetch('/search-index.json')
      .then(r => r.json())
      .then(d => { indexCache = Array.isArray(d) ? d : []; return indexCache; })
      .catch(() => []);
  }

  function pickFemaleVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return null;
    const langPrefix = bcpLang.split('-')[0].toLowerCase();
    const matching = voices.filter(v => (v.lang || '').toLowerCase().startsWith(langPrefix));
    const pool = matching.length ? matching : voices;

    const maleExclude = /\b(male|david|mark|george|daniel|ryan|guy|christopher|eric|jacob|andrew|brian|steffan|roger|pablo|henri|thomas|stefan|ahmet|dmitry|hamed|willem|emil|osman)\b/i;

    return pool.find(v => persona.hints.test(v.name) && !maleExclude.test(v.name)) ||
           pool.find(v => /google|natural|online/i.test(v.name) && !maleExclude.test(v.name)) ||
           pool.find(v => !maleExclude.test(v.name)) ||
           pool[0];
  }

  if ('speechSynthesis' in window && window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = pickFemaleVoice;
  }

  function setSpeaking(active) {
    const r = document.getElementById('zt-bot-root');
    if (r) r.classList.toggle('speaking', !!active);
  }

  function speak(text, onBlocked) {
    if (!voiceEnabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = bcpLang;
      const v = pickFemaleVoice();
      if (v) u.voice = v;
      u.pitch = 1.05;
      u.rate = 1.08;
      u.onstart = () => setSpeaking(true);
      u.onend = () => setSpeaking(false);
      u.onerror = () => { setSpeaking(false); if (onBlocked) onBlocked(); };
      window.speechSynthesis.speak(u);
    } catch (_) {
      setSpeaking(false);
      if (onBlocked) onBlocked();
    }
  }

  const style = document.createElement('style');
  style.textContent = `
    @keyframes ztBotPop {
      0%, 100% { transform: translateY(0); box-shadow: 0 8px 24px rgba(243,112,34,0.35); }
      50% { transform: translateY(-3px); box-shadow: 0 12px 30px rgba(243,112,34,0.5); }
    }
    @keyframes ztCharBob {
      0%, 100% { transform: translateY(0) rotate(0deg); }
      50% { transform: translateY(-1.5px) rotate(1.2deg); }
    }
    @keyframes ztBlink {
      0%, 92%, 100% { transform: scaleY(1); }
      95% { transform: scaleY(0.1); }
    }
    @keyframes ztMouthTalk {
      0%, 100% { transform: scaleY(0.45); }
      50% { transform: scaleY(1.25); }
    }
    @keyframes ztSpeakRing {
      0% { box-shadow: 0 0 0 0 rgba(255,255,255,0.75); }
      70% { box-shadow: 0 0 0 8px rgba(255,255,255,0); }
      100% { box-shadow: 0 0 0 0 rgba(255,255,255,0); }
    }
    @keyframes ztWaPulse {
      0%, 100% { box-shadow: 0 8px 22px rgba(37,211,102,0.36); transform: translateY(0); }
      50% { box-shadow: 0 12px 28px rgba(37,211,102,0.52); transform: translateY(-2px); }
    }
    #zt-wa-left {
      position: fixed;
      left: 18px;
      bottom: 18px;
      z-index: 518;
      background: linear-gradient(135deg, #25D366 0%, #128C7E 100%);
      color: #ffffff;
      border: 2px solid rgba(255,255,255,0.92);
      border-radius: 999px;
      padding: 9px 15px 9px 11px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-family: Inter, system-ui, sans-serif;
      font-size: 13.5px;
      font-weight: 700;
      text-decoration: none;
      animation: ztWaPulse 3.2s ease-in-out infinite;
      transition: transform 0.2s ease;
    }
    #zt-wa-left:hover { transform: scale(1.04); color: #ffffff; }
    @media (max-width: 640px) {
      #zt-wa-left {
        left: 12px;
        bottom: 16px;
        padding: 9px 13px 9px 10px;
        font-size: 12.5px;
      }
    }
    #zt-bot-fab {
      position: fixed;
      right: 22px;
      bottom: 90px;
      z-index: 520;
      background: linear-gradient(135deg, #f37022 0%, #ea580c 100%);
      color: #fff;
      border: 2px solid rgba(255,255,255,0.9);
      border-radius: 999px;
      padding: 6px 16px 6px 6px;
      display: flex;
      align-items: center;
      gap: 9px;
      font-family: Inter, system-ui, sans-serif;
      font-size: 13.5px;
      font-weight: 700;
      cursor: pointer;
      animation: ztBotPop 3.5s ease-in-out infinite;
    }
    .zt-bot-avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      border: 2px solid #ffffff;
      background: #fff4ed;
      overflow: hidden;
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .zt-bot-head-avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: 1.5px solid #f37022;
      background: #fff4ed;
      overflow: hidden;
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .zt-char-svg { width: 100%; height: 100%; display: block; }
    .zt-char-head { transform-box: fill-box; transform-origin: center; animation: ztCharBob 2.6s ease-in-out infinite; }
    .zt-char-eye { transform-box: fill-box; transform-origin: center; animation: ztBlink 4.2s infinite; }
    .zt-char-mouth-talk { display: none; transform-box: fill-box; transform-origin: center; }
    #zt-bot-root.speaking .zt-bot-avatar,
    #zt-bot-root.speaking .zt-bot-head-avatar { animation: ztSpeakRing 1s infinite; }
    #zt-bot-root.speaking .zt-char-mouth-idle { display: none; }
    #zt-bot-root.speaking .zt-char-mouth-talk { display: block; animation: ztMouthTalk 0.28s ease-in-out infinite; }
    #zt-bot-toast {
      position: fixed;
      right: 22px;
      bottom: 146px;
      z-index: 519;
      max-width: 300px;
      background: #111317;
      color: #fff;
      padding: 12px 34px 12px 14px;
      border-radius: 14px;
      font-family: Inter, system-ui, sans-serif;
      font-size: 12.5px;
      line-height: 1.45;
      box-shadow: 0 12px 30px rgba(0,0,0,0.25);
      cursor: pointer;
      display: none;
    }
    #zt-bot-toast-close {
      position: absolute;
      top: 8px;
      right: 8px;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      border: none;
      background: rgba(255,255,255,0.16);
      color: #fff;
      font-size: 12px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    #zt-bot-panel {
      position: fixed;
      right: 22px;
      bottom: 148px;
      width: 360px;
      max-width: calc(100vw - 24px);
      height: 490px;
      max-height: calc(100dvh - 170px);
      background: #ffffff;
      border: 1px solid #e5e7eb;
      border-radius: 20px;
      box-shadow: 0 20px 50px rgba(0,0,0,0.22);
      z-index: 530;
      display: none;
      flex-direction: column;
      overflow: hidden;
      font-family: Inter, system-ui, sans-serif;
    }
    @media (max-width: 640px) {
      #zt-bot-panel {
        left: 10px !important;
        right: 10px !important;
        bottom: 128px !important;
        width: auto !important;
        max-width: none !important;
        height: 68dvh !important;
        max-height: calc(100dvh - 144px) !important;
      }
      #zt-bot-toast {
        left: 12px !important;
        right: 12px !important;
        bottom: 128px !important;
        max-width: none !important;
      }
    }
    #zt-bot-panel.open { display: flex; }
    .zt-bot-head {
      background: linear-gradient(135deg, #111317 0%, #1f2937 100%);
      color: #fff;
      padding: 14px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .zt-bot-title { font-weight: 700; font-size: 14.5px; display: flex; align-items: center; gap: 8px; }
    .zt-bot-dot { width: 8px; height: 8px; border-radius: 50%; background: #22c55e; }
    .zt-bot-actions { display: flex; align-items: center; gap: 6px; }
    .zt-bot-icon-btn {
      background: rgba(255,255,255,0.12);
      border: none;
      color: #fff;
      width: 30px;
      height: 30px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 14px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .zt-bot-msgs {
      flex: 1;
      overflow-y: auto;
      padding: 14px;
      background: #f8f9fb;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .zt-msg {
      max-width: 88%;
      padding: 10px 13px;
      border-radius: 14px;
      font-size: 13px;
      line-height: 1.5;
    }
    .zt-msg.bot {
      align-self: flex-start;
      background: #fff;
      color: #1f2937;
      border: 1px solid #e5e7eb;
      border-bottom-left-radius: 4px;
    }
    .zt-msg.user {
      align-self: flex-end;
      background: #f37022;
      color: #fff;
      border-bottom-right-radius: 4px;
    }
    .zt-bot-links { display: flex; flex-direction: column; gap: 6px; margin-top: 8px; }
    .zt-bot-link {
      display: block;
      padding: 8px 10px;
      background: #fff7f2;
      border: 1px solid rgba(243,112,34,0.3);
      border-radius: 8px;
      color: #111317;
      font-weight: 600;
      font-size: 12.5px;
      text-decoration: none;
    }
    .zt-bot-link:hover { background: #f37022; color: #fff; }
    .zt-rev-box { margin-top: 8px; display: flex; flex-direction: column; gap: 8px; }
    .zt-stars { display: flex; gap: 6px; }
    .zt-star-btn {
      font-size: 22px;
      background: none;
      border: none;
      cursor: pointer;
      color: #d1d5db;
      padding: 0;
    }
    .zt-star-btn.active { color: #f59e0b; }
    .zt-rev-input {
      width: 100%;
      padding: 7px 10px;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      font-size: 12.5px;
    }
    .zt-rev-submit {
      background: #f37022;
      color: #fff;
      border: none;
      border-radius: 8px;
      padding: 8px 12px;
      font-weight: 700;
      font-size: 12.5px;
      cursor: pointer;
    }
    .zt-bot-chips {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      padding: 8px 12px;
      background: #fff;
      border-top: 1px solid #f1f5f9;
    }
    .zt-bot-chip {
      font-size: 11.5px;
      font-weight: 600;
      padding: 5px 10px;
      border-radius: 999px;
      border: 1px solid #e5e7eb;
      background: #f8f9fb;
      color: #1f2937;
      cursor: pointer;
    }
    .zt-bot-chip:hover { border-color: #f37022; color: #f37022; }
    .zt-bot-input-row {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 10px 12px;
      background: #fff;
      border-top: 1px solid #e5e7eb;
    }
    .zt-bot-input {
      flex: 1;
      border: 1px solid #d1d5db;
      border-radius: 999px;
      padding: 8px 14px;
      font-size: 13px;
      outline: none;
    }
    .zt-bot-input:focus { border-color: #f37022; }
    .zt-bot-mic, .zt-bot-send {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      border: none;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .zt-bot-mic { background: #f1f5f9; color: #111317; }
    .zt-bot-mic.listening { background: #dc2626; color: #fff; }
    .zt-bot-send { background: #f37022; color: #fff; font-weight: 700; }
  `;
  document.head.appendChild(style);

  const greetingText = isThankYou
    ? 'Welcome to our Thank You Arcade! Have fun playing our travel mini-games, or ask me where to travel next!'
    : persona.greet(pageTopic);

  const charSvg = `
    <svg class="zt-char-svg" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="32" fill="#ffe8d6"/>
      <g class="zt-char-head">
        <path d="M16 32c0-11 7-19 16-19s16 8 16 19v13c0 2-2 4-5 4H21c-3 0-5-2-5-4V32z" fill="#2d1b18"/>
        <path d="M22 48c0-6 4.5-9 10-9s10 3 10 9v16H22V48z" fill="#f37022"/>
        <rect x="28" y="37" width="8" height="7" rx="3" fill="#f7c8a6"/>
        <ellipse cx="32" cy="29" rx="11.5" ry="12.5" fill="#fbd3b6"/>
        <path d="M20 27c2-7 8-10 14-10 5 0 9 3 10 8-3-3-7-4-12-3-5 1-9 3-12 5z" fill="#2d1b18"/>
        <circle cx="26.5" cy="32.5" r="2" fill="#fca5a5" opacity="0.65"/>
        <circle cx="37.5" cy="32.5" r="2" fill="#fca5a5" opacity="0.65"/>
        <ellipse class="zt-char-eye" cx="27.5" cy="28.5" rx="1.7" ry="2" fill="#1f2937"/>
        <ellipse class="zt-char-eye" cx="36.5" cy="28.5" rx="1.7" ry="2" fill="#1f2937"/>
        <path class="zt-char-mouth-idle" d="M28.5 34.5q3.5 3 7 0" fill="none" stroke="#b91c1c" stroke-width="1.8" stroke-linecap="round"/>
        <ellipse class="zt-char-mouth-talk" cx="32" cy="35" rx="2.8" ry="2.2" fill="#b91c1c"/>
        <path d="M19 29a13 13 0 0 1 26 0" fill="none" stroke="#111317" stroke-width="1.8"/>
        <rect x="17.5" y="27" width="3" height="6" rx="1.5" fill="#f37022"/>
        <path d="M19 33q2 4 9 4.5" fill="none" stroke="#111317" stroke-width="1.3" stroke-linecap="round"/>
      </g>
    </svg>`;
  const waSvg = `<svg width="20" height="20" viewBox="0 0 32 32" fill="#ffffff" aria-hidden="true"><path d="M16 3C8.82 3 3 8.82 3 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.71A12.93 12.93 0 0 0 16 29c7.18 0 13-5.82 13-13S23.18 3 16 3zm7.58 18.42c-.32.9-1.88 1.72-2.6 1.83-.68.1-1.54.15-2.49-.16-.58-.19-1.32-.44-2.27-.85-4-1.73-6.6-5.78-6.8-6.05-.2-.27-1.62-2.16-1.62-4.12 0-1.96 1.02-2.92 1.39-3.32.36-.4.79-.5 1.06-.5.26 0 .53 0 .76.01.24.01.57-.09.89.68.33.79 1.12 2.74 1.22 2.94.1.2.17.43.03.7-.13.27-.2.43-.4.66-.2.23-.42.52-.6.7-.2.2-.4.41-.17.81.23.4 1.02 1.69 2.2 2.74 1.51 1.35 2.78 1.77 3.18 1.97.4.2.63.17.86-.1.23-.27.99-1.16 1.25-1.56.27-.4.53-.33.9-.2.36.13 2.31 1.09 2.71 1.29.4.2.66.3.76.47.1.16.1.96-.22 1.86z"/></svg>`;
  const root = document.createElement('div');
  root.id = 'zt-bot-root';
  root.innerHTML = `
    <a id="zt-wa-left" href="https://wa.me/918619928710" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">
      ${waSvg}
      <span>WhatsApp</span>
    </a>
    <div id="zt-bot-toast">
      <button type="button" id="zt-bot-toast-close" title="Mute voice &amp; dismiss" aria-label="Mute voice and dismiss">✕</button>
      <div style="display:flex;align-items:flex-start;gap:10px">
        <span class="zt-bot-avatar" style="width:34px;height:34px;border-color:#f37022">${charSvg}</span>
        <div><strong>${persona.name}:</strong> ${greetingText}</div>
      </div>
    </div>
    <button id="zt-bot-fab" type="button" aria-label="${persona.ask}">
      <span class="zt-bot-avatar">${charSvg}</span>
      <span>${persona.ask}</span>
    </button>
    <div id="zt-bot-panel" role="dialog" aria-label="${persona.name} — Zentrevo Voice Guide">
      <div class="zt-bot-head">
        <div class="zt-bot-title"><span class="zt-bot-head-avatar">${charSvg}</span><span class="zt-bot-dot"></span> ${persona.name} · Zentrevo Guide</div>
        <div class="zt-bot-actions">
          <button type="button" class="zt-bot-icon-btn" id="zt-bot-voice-toggle" title="Mute / Unmute voice" style="opacity:${voiceEnabled ? '1' : '0.45'}">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
          </button>
          <button type="button" class="zt-bot-icon-btn" id="zt-bot-close" aria-label="Close">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
      </div>
      <div class="zt-bot-msgs" id="zt-bot-msgs">
        <div class="zt-msg bot">${greetingText}</div>
      </div>
      <div class="zt-bot-chips">
        <button type="button" class="zt-bot-chip" data-q="honeymoon">Honeymoon</button>
        <button type="button" class="zt-bot-chip" data-q="visa">Visa Help</button>
        <button type="button" class="zt-bot-chip" data-q="japan">Japan</button>
        <button type="button" class="zt-bot-chip" data-q="maldives">Maldives</button>
        <button type="button" class="zt-bot-chip" data-q="ladakh">Ladakh</button>
      </div>
      <form class="zt-bot-input-row" id="zt-bot-form">
        <button type="button" class="zt-bot-mic" id="zt-bot-mic" title="Speak your question">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/></svg>
        </button>
        <input type="text" class="zt-bot-input" id="zt-bot-input" placeholder="${persona.ph}" autocomplete="off">
        <button type="submit" class="zt-bot-send" aria-label="Send">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
        </button>
      </form>
    </div>
  `;
  document.body.appendChild(root);

  const toast = document.getElementById('zt-bot-toast');
  const fab = document.getElementById('zt-bot-fab');
  const panel = document.getElementById('zt-bot-panel');
  const closeBtn = document.getElementById('zt-bot-close');
  const voiceBtn = document.getElementById('zt-bot-voice-toggle');
  const msgs = document.getElementById('zt-bot-msgs');
  const form = document.getElementById('zt-bot-form');
  const input = document.getElementById('zt-bot-input');
  const micBtn = document.getElementById('zt-bot-mic');

  // Proactive greeting: explain a page ONCE per page, never on reload, and skip if returning from thank-you/review
  const explainedKey = 'zt_explained_' + normPath;
  const returningFromReview = document.referrer.includes('thank-you.html') || localStorage.getItem('zt_review_submitted') === '1';
  if (voiceEnabled && !isThankYou && !returningFromReview && !localStorage.getItem(explainedKey)) {
    localStorage.setItem(explainedKey, '1');
    toast.style.display = 'block';
    setTimeout(() => { toast.style.display = 'none'; }, 9000);

    let spokeGreet = false;
    function triggerGreetVoice() {
      if (spokeGreet || !voiceEnabled) return;
      spokeGreet = true;
      speak(greetingText);
    }
    setTimeout(triggerGreetVoice, 700);
    ['pointerdown', 'keydown'].forEach(ev => {
      window.addEventListener(ev, triggerGreetVoice, { once: true, passive: true });
    });
  }

  document.getElementById('zt-bot-toast-close').addEventListener('click', (e) => {
    e.stopPropagation();
    voiceEnabled = false;
    try { localStorage.setItem('zt_voice_muted', '1'); } catch (_) {}
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    voiceBtn.style.opacity = '0.45';
    toast.style.display = 'none';
  });

  toast.addEventListener('click', () => {
    toast.style.display = 'none';
    panel.classList.add('open');
    loadIndex();
    if (voiceEnabled) speak(greetingText);
  });

  function addMessage(text, who, links) {
    const div = document.createElement('div');
    div.className = 'zt-msg ' + who;
    div.textContent = text;
    if (links && links.length) {
      const box = document.createElement('div');
      box.className = 'zt-bot-links';
      links.forEach(l => {
        const a = document.createElement('a');
        a.className = 'zt-bot-link';
        a.href = l.url.startsWith('http') ? l.url : (prefix + l.url.replace(/^\/+/, ''));
        if (l.url.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener'; }
        a.textContent = l.title + ' →';
        box.appendChild(a);
      });
      div.appendChild(box);
    }
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
  }

  // Scroll-to-bottom review prompt -> redirects to thank-you.html (skip if already reviewed or returning from review)
  if (!isThankYou && localStorage.getItem('zt_review_submitted') !== '1') {
    let reviewPrompted = sessionStorage.getItem('zt_review_prompted') === '1';
    window.addEventListener('scroll', function () {
      if (reviewPrompted) return;
      const docH = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
      if (window.scrollY + window.innerHeight >= docH - 160 && docH > window.innerHeight + 200) {
        reviewPrompted = true;
        sessionStorage.setItem('zt_review_prompted', '1');
        panel.classList.add('open');
        toast.style.display = 'none';

        const promptMsg = persona.review;
        const revDiv = document.createElement('div');
        revDiv.className = 'zt-msg bot';
        revDiv.innerHTML = `
          <div>${promptMsg}</div>
          <div class="zt-rev-box">
            <div class="zt-stars" id="zt-rev-stars">
              <button type="button" class="zt-star-btn active" data-s="1">★</button>
              <button type="button" class="zt-star-btn active" data-s="2">★</button>
              <button type="button" class="zt-star-btn active" data-s="3">★</button>
              <button type="button" class="zt-star-btn active" data-s="4">★</button>
              <button type="button" class="zt-star-btn active" data-s="5">★</button>
            </div>
            <input type="text" class="zt-rev-input" id="zt-rev-name" placeholder="Your name (e.g. Aarav)">
            <input type="text" class="zt-rev-input" id="zt-rev-country" placeholder="Your country (e.g. India)">
            <input type="text" class="zt-rev-input" id="zt-rev-comment" placeholder="Share your experience...">
            <button type="button" class="zt-rev-submit" id="zt-rev-submit">Submit Review &amp; Play Games →</button>
          </div>
        `;
        msgs.appendChild(revDiv);
        msgs.scrollTop = msgs.scrollHeight;
        speak(promptMsg);

        let selectedStars = 5;
        revDiv.querySelectorAll('.zt-star-btn').forEach(sb => {
          sb.addEventListener('click', () => {
            selectedStars = Number(sb.dataset.s);
            revDiv.querySelectorAll('.zt-star-btn').forEach(b => {
              b.classList.toggle('active', Number(b.dataset.s) <= selectedStars);
            });
          });
        });

        revDiv.querySelector('#zt-rev-submit').addEventListener('click', () => {
          try { localStorage.setItem('zt_review_submitted', '1'); } catch (_) {}
          const revName = (revDiv.querySelector('#zt-rev-name').value || '').trim() || 'Verified Traveller';
          const revCountry = (revDiv.querySelector('#zt-rev-country').value || '').trim() || 'Worldwide';
          const revComment = (revDiv.querySelector('#zt-rev-comment').value || '').trim() || 'Smooth, thoughtful travel planning on Zentrevo!';
          const todayStr = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
          // Only store and display good reviews (4 or 5 stars) on the website
          if (selectedStars >= 4) {
            try {
              const list = JSON.parse(localStorage.getItem('zt_user_reviews') || '[]');
              list.unshift({ name: revName, country: revCountry, stars: selectedStars, comment: revComment, date: todayStr, page: pageTopic });
              localStorage.setItem('zt_user_reviews', JSON.stringify(list.slice(0, 12)));
            } catch (_) {}
          }
          try {
            const fd = new FormData();
            fd.append('type', 'Website Review');
            fd.append('name', revName);
            fd.append('country', revCountry);
            fd.append('stars', String(selectedStars));
            fd.append('comment', revComment);
            fd.append('page', pageTopic);
            fetch('https://formspree.io/f/mjybbybr', { method: 'POST', body: fd, headers: { 'Accept': 'application/json' }, keepalive: true }).catch(() => {});
          } catch (_) {}
          window.location.href = prefix + 'thank-you.html?stars=' + selectedStars;
        });
      }
    }, { passive: true });
  }

  async function handleQuery(q) {
    const query = q.trim();
    if (!query) return;
    addMessage(query, 'user');
    try {
      const logs = JSON.parse(localStorage.getItem('zt_admin_queries') || '[]');
      logs.unshift({ date: new Date().toLocaleString(), lang: currentLang, query: query, page: pageTopic });
      localStorage.setItem('zt_admin_queries', JSON.stringify(logs.slice(0, 50)));
    } catch (_) {}
    const ql = query.toLowerCase();

    const data = await loadIndex();
    const terms = ql.split(/\s+/).filter(w => w.length > 2);
    const scored = data.map(item => {
      const hay = (item.title + ' ' + (item.desc || '') + ' ' + item.url).toLowerCase();
      let score = 0;
      if (hay.includes(ql)) score += 10;
      terms.forEach(t => { if (hay.includes(t)) score += 3; });
      return { item, score };
    }).filter(x => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 4).map(x => x.item);

    let replyText = '';
    const links = scored.map(s => ({ title: s.title, url: s.url }));

    if (links.length) {
      replyText = `Here are the best options I found for ${query}. Would you like me to connect you with a specialist on WhatsApp?`;
    } else if (ql.includes('contact') || ql.includes('book') || ql.includes('price') || ql.includes('whatsapp')) {
      replyText = 'You can message our travel specialists directly on WhatsApp or visit our Contact page for a custom quote.';
      links.push({ title: 'Chat on WhatsApp', url: 'https://wa.me/918619928710' });
      links.push({ title: 'Contact Us', url: 'contact.html' });
    } else {
      replyText = `I couldn't find an exact page for ${query}, but you can explore our Tours, Destinations, Visa Services, or chat with us on WhatsApp!`;
      links.push({ title: 'Explore All Tours', url: 'tours.html' });
      links.push({ title: 'Explore Destinations', url: 'destinations.html' });
      links.push({ title: 'Visa Services', url: 'visa.html' });
    }

    addMessage(replyText, 'bot', links);
    speak(replyText);
  }

  fab.addEventListener('click', () => {
    toast.style.display = 'none';
    panel.classList.toggle('open');
    if (panel.classList.contains('open')) {
      loadIndex();
      input.focus();
    }
  });
  closeBtn.addEventListener('click', () => panel.classList.remove('open'));
  voiceBtn.addEventListener('click', () => {
    voiceEnabled = !voiceEnabled;
    try { localStorage.setItem('zt_voice_muted', voiceEnabled ? '0' : '1'); } catch (_) {}
    voiceBtn.style.opacity = voiceEnabled ? '1' : '0.45';
    if (!voiceEnabled && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = input.value;
    input.value = '';
    handleQuery(v);
  });

  root.querySelectorAll('.zt-bot-chip').forEach(c => {
    c.addEventListener('click', () => handleQuery(c.dataset.q));
  });

  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRec) {
    const rec = new SpeechRec();
    rec.lang = bcpLang;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    micBtn.addEventListener('click', () => {
      try {
        micBtn.classList.add('listening');
        rec.start();
      } catch (_) {}
    });
    rec.onresult = e => {
      micBtn.classList.remove('listening');
      handleQuery(e.results[0][0].transcript);
    };
    rec.onerror = () => micBtn.classList.remove('listening');
    rec.onend = () => micBtn.classList.remove('listening');
  } else {
    micBtn.style.display = 'none';
  }
})();

// Show latest good review (4-5 stars) as a side live-user popup for 20 seconds only
(function () {
  try {
    const list = JSON.parse(localStorage.getItem('zt_user_reviews') || '[]').filter(r => (r.stars || 0) >= 4);
    if (!list.length || document.getElementById('zt-side-review-toast')) return;
    const latest = list[0];
    const box = document.createElement('div');
    box.id = 'zt-side-review-toast';
    box.style.cssText = 'position:fixed;left:18px;bottom:76px;z-index:515;max-width:300px;background:#ffffff;border:1px solid #e5e7eb;border-left:4px solid #f37022;border-radius:14px;padding:12px 14px;box-shadow:0 14px 34px rgba(0,0,0,0.16);font-family:Inter,system-ui,sans-serif;transition:opacity 0.4s ease;';
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
        <span style="color:#f59e0b;font-size:13px;letter-spacing:1px">${'★'.repeat(latest.stars)}</span>
        <button type="button" aria-label="Close" style="background:none;border:none;color:#9ca3af;font-size:14px;cursor:pointer;line-height:1">✕</button>
      </div>
      <div style="font-size:12.5px;font-weight:700;color:#111317;margin-bottom:3px">${latest.name}${latest.country ? ' · ' + latest.country : ''}</div>
      <div style="font-size:12.5px;color:#4b5563;line-height:1.45">“${latest.comment}”</div>
    `;
    document.body.appendChild(box);
    box.querySelector('button').addEventListener('click', () => box.remove());
    setTimeout(() => {
      box.style.opacity = '0';
      setTimeout(() => { if (box.parentNode) box.remove(); }, 450);
    }, 20000);
  } catch (_) {}
})();
