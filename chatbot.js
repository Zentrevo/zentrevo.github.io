/* ── ZENTREVO VOICE & CHAT TRAVEL GUIDE BOT ── */
(function () {
  if (document.getElementById('zt-bot-root')) return;

  const LANG_MAP = {
    en: 'en-US', es: 'es-ES', fr: 'fr-FR', de: 'de-DE', pt: 'pt-PT',
    ru: 'ru-RU', ar: 'ar-SA', bn: 'bn-IN', tr: 'tr-TR', af: 'af-ZA', ro: 'ro-RO', ms: 'ms-MY'
  };
  const parts = window.location.pathname.split('/').filter(Boolean);
  const currentLang = (parts.length > 0 && LANG_MAP[parts[0]]) ? parts[0] : 'en';
  const bcpLang = LANG_MAP[currentLang] || 'en-US';
  const prefix = currentLang === 'en' ? '/' : ('/' + currentLang + '/');

  let indexCache = null;
  let voiceEnabled = true;

  function loadIndex() {
    if (indexCache) return Promise.resolve(indexCache);
    return fetch('/search-index.json')
      .then(r => r.json())
      .then(d => { indexCache = Array.isArray(d) ? d : []; return indexCache; })
      .catch(() => []);
  }

  // Inject styles
  const style = document.createElement('style');
  style.textContent = `
    @keyframes ztBotPop {
      0%, 100% { transform: translateY(0); box-shadow: 0 8px 24px rgba(243,112,34,0.35); }
      50% { transform: translateY(-3px); box-shadow: 0 12px 30px rgba(243,112,34,0.5); }
    }
    #zt-bot-fab {
      position: fixed;
      right: 22px;
      bottom: 90px;
      z-index: 520;
      background: linear-gradient(135deg, #f37022 0%, #ea580c 100%);
      color: #fff;
      border: none;
      border-radius: 999px;
      padding: 11px 18px;
      display: flex;
      align-items: center;
      gap: 8px;
      font-family: Inter, system-ui, sans-serif;
      font-size: 13.5px;
      font-weight: 700;
      cursor: pointer;
      animation: ztBotPop 3.5s ease-in-out infinite;
    }
    #zt-bot-panel {
      position: fixed;
      right: 22px;
      bottom: 148px;
      width: 360px;
      max-width: calc(100vw - 28px);
      height: 490px;
      max-height: calc(100vh - 170px);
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
      max-width: 86%;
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

  const root = document.createElement('div');
  root.id = 'zt-bot-root';
  root.innerHTML = `
    <button id="zt-bot-fab" type="button" aria-label="Open Zentrevo Travel Guide">
      <span>🎙</span><span>Ask Zentrevo</span>
    </button>
    <div id="zt-bot-panel" role="dialog" aria-label="Zentrevo Travel Guide">
      <div class="zt-bot-head">
        <div class="zt-bot-title"><span class="zt-bot-dot"></span> Zentrevo Travel Guide</div>
        <div class="zt-bot-actions">
          <button type="button" class="zt-bot-icon-btn" id="zt-bot-voice-toggle" title="Toggle voice reply">🔊</button>
          <button type="button" class="zt-bot-icon-btn" id="zt-bot-close" aria-label="Close">✕</button>
        </div>
      </div>
      <div class="zt-bot-msgs" id="zt-bot-msgs">
        <div class="zt-msg bot">Hi! I'm your Zentrevo Travel Guide. Tell me or speak what you're looking for — destinations, honeymoon tours, visas, or travel tips!</div>
      </div>
      <div class="zt-bot-chips">
        <button type="button" class="zt-bot-chip" data-q="honeymoon">Honeymoon</button>
        <button type="button" class="zt-bot-chip" data-q="visa">Visa Help</button>
        <button type="button" class="zt-bot-chip" data-q="japan">Japan</button>
        <button type="button" class="zt-bot-chip" data-q="maldives">Maldives</button>
        <button type="button" class="zt-bot-chip" data-q="ladakh">Ladakh</button>
      </div>
      <form class="zt-bot-input-row" id="zt-bot-form">
        <button type="button" class="zt-bot-mic" id="zt-bot-mic" title="Speak your question">🎙</button>
        <input type="text" class="zt-bot-input" id="zt-bot-input" placeholder="Ask or tap mic..." autocomplete="off">
        <button type="submit" class="zt-bot-send" aria-label="Send">➤</button>
      </form>
    </div>
  `;
  document.body.appendChild(root);

  const fab = document.getElementById('zt-bot-fab');
  const panel = document.getElementById('zt-bot-panel');
  const closeBtn = document.getElementById('zt-bot-close');
  const voiceBtn = document.getElementById('zt-bot-voice-toggle');
  const msgs = document.getElementById('zt-bot-msgs');
  const form = document.getElementById('zt-bot-form');
  const input = document.getElementById('zt-bot-input');
  const micBtn = document.getElementById('zt-bot-mic');

  function speak(text) {
    if (!voiceEnabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = bcpLang;
      u.rate = 1.02;
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }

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

  async function handleQuery(q) {
    const query = q.trim();
    if (!query) return;
    addMessage(query, 'user');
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
      replyText = `Here are the best matches for "${query}":`;
    } else if (ql.includes('contact') || ql.includes('book') || ql.includes('price') || ql.includes('whatsapp')) {
      replyText = 'You can message our travel specialists directly on WhatsApp or visit our Contact page for a custom quote.';
      links.push({ title: 'Chat on WhatsApp', url: 'https://wa.me/918619928710' });
      links.push({ title: 'Contact Us', url: 'contact.html' });
    } else {
      replyText = `I couldn't find an exact page for "${query}", but you can browse our Tours, Destinations, Visa Services, or chat with us on WhatsApp!`;
      links.push({ title: 'Explore All Tours', url: 'tours.html' });
      links.push({ title: 'Explore Destinations', url: 'destinations.html' });
      links.push({ title: 'Visa Services', url: 'visa.html' });
    }

    addMessage(replyText, 'bot', links);
    speak(replyText);
  }

  fab.addEventListener('click', () => {
    panel.classList.toggle('open');
    if (panel.classList.contains('open')) {
      loadIndex();
      input.focus();
    }
  });
  closeBtn.addEventListener('click', () => panel.classList.remove('open'));
  voiceBtn.addEventListener('click', () => {
    voiceEnabled = !voiceEnabled;
    voiceBtn.textContent = voiceEnabled ? '🔊' : '🔇';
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

  // Web Speech API Voice Recognition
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
      const transcript = e.results[0][0].transcript;
      handleQuery(transcript);
    };
    rec.onerror = () => micBtn.classList.remove('listening');
    rec.onend = () => micBtn.classList.remove('listening');
  } else {
    micBtn.style.display = 'none';
  }
})();
