/* ── ZENTREVO CLIENT-SIDE I18N: FAST BULK TRANSLATOR, AUTO-DETECT & STICKY LINKS ── */
(function () {
  const LANGS = {
    en: 'English',
    es: 'Español',
    fr: 'Français',
    de: 'Deutsch',
    pt: 'Português',
    ru: 'Русский',
    ar: 'العربية',
    bn: 'বাংলা',
    tr: 'Türkçe',
    af: 'Afrikaans',
    ro: 'Română',
    ms: 'Bahasa Melayu'
  };

  const parts = window.location.pathname.split('/').filter(Boolean);
  const urlLang = (parts.length > 0 && LANGS[parts[0]]) ? parts[0] : null;
  const savedLang = (function () {
    try { return localStorage.getItem('zt_lang'); } catch (_) { return null; }
  })();

  // 1. Auto-redirect to user's native browser language on English URLs (unless user explicitly chose 'en')
  if (!urlLang && savedLang !== 'en') {
    let targetLang = (savedLang && LANGS[savedLang]) ? savedLang : null;
    if (!targetLang) {
      const browserLangs = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || 'en'];
      for (let i = 0; i < browserLangs.length; i++) {
        const code = String(browserLangs[i] || '').toLowerCase().split('-')[0];
        if (code && code !== 'en' && LANGS[code]) {
          targetLang = code;
          break;
        }
      }
    }
    if (targetLang && targetLang !== 'en') {
      try { localStorage.setItem('zt_lang', targetLang); } catch (_) {}
      const cleanPath = window.location.pathname.startsWith('/') ? window.location.pathname : ('/' + window.location.pathname);
      window.location.replace('/' + targetLang + cleanPath + window.location.search + window.location.hash);
      return;
    }
  }

  const currentLang = urlLang || 'en';
  if (urlLang) {
    try { localStorage.setItem('zt_lang', urlLang); } catch (_) {}
  }

  function localizeUrl(rawHref) {
    if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:') || rawHref.startsWith('javascript:')) {
      return rawHref;
    }
    try {
      const u = new URL(rawHref, window.location.href);
      if (u.origin !== window.location.origin) return rawHref;
      let p = u.pathname.replace(/^\/+/, '');
      const firstSeg = p.split('/')[0];
      if (LANGS[firstSeg]) p = p.slice(firstSeg.length).replace(/^\/+/, '');
      return '/' + currentLang + '/' + p + u.search + u.hash;
    } catch (_) {
      return rawHref;
    }
  }

  function rewriteLinks(root) {
    if (currentLang === 'en') return;
    (root || document).querySelectorAll('a[href]').forEach(function (a) {
      const h = a.getAttribute('href');
      const next = localizeUrl(h);
      if (next !== h) a.setAttribute('href', next);
    });
  }

  if (currentLang !== 'en') {
    document.documentElement.lang = currentLang;
    if (currentLang === 'ar') document.documentElement.dir = 'rtl';

    // Capture-phase click interception keeps EVERY link inside /<currentLang>/
    document.addEventListener('click', function (e) {
      const a = e.target.closest('a[href]');
      if (!a) return;
      const h = a.getAttribute('href');
      if (!h || h.startsWith('#') || h.startsWith('mailto:') || h.startsWith('tel:')) return;
      try {
        const u = new URL(h, window.location.href);
        if (u.origin === window.location.origin) {
          const next = localizeUrl(h);
          if (u.pathname + u.search + u.hash !== next) {
            e.preventDefault();
            window.location.href = next;
          }
        }
      } catch (_) {}
    }, true);

    document.addEventListener('DOMContentLoaded', function () {
      rewriteLinks(document);
      const obs = new MutationObserver(function (muts) {
        muts.forEach(function (m) {
          m.addedNodes.forEach(function (node) {
            if (node.nodeType === 1) {
              if (node.tagName === 'A') rewriteLinks(node.parentElement || document);
              else if (node.querySelectorAll) rewriteLinks(node);
            }
          });
        });
      });
      obs.observe(document.body, { childList: true, subtree: true });
    });
  }

  function mountSwitcher() {
    if (document.getElementById('zt-nav-lang-pill')) return;
    if (!document.getElementById('zt-lang-anim-style')) {
      const st = document.createElement('style');
      st.id = 'zt-lang-anim-style';
      st.textContent = `
        @keyframes ztPillPulse {
          0%, 100% { box-shadow: 0 3px 10px rgba(243,112,34,0.14); }
          50% { box-shadow: 0 6px 16px rgba(243,112,34,0.28); }
        }
        @keyframes ztDotSpin {
          0% { transform: scale(1) rotate(0deg); }
          50% { transform: scale(1.2) rotate(180deg); }
          100% { transform: scale(1) rotate(360deg); }
        }
        .zt-nav-lang-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: #ffffff;
          border: 1.5px solid rgba(243,112,34,0.38);
          border-radius: 999px;
          padding: 5px 11px;
          animation: ztPillPulse 3.6s ease-in-out infinite;
          flex-shrink: 0;
        }
        .zt-nav-lang-pill .zt-anim-badge {
          width: 13px;
          height: 13px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: #f37022;
          animation: ztDotSpin 5s linear infinite;
          flex-shrink: 0;
        }
        .zt-nav-lang-pill select {
          border: none;
          background: transparent;
          font-family: 'Playfair Display', Georgia, serif;
          font-weight: 700;
          font-size: 13px;
          color: #111317;
          cursor: pointer;
          outline: none;
          padding-right: 2px;
        }
        @media (max-width: 768px) {
          .zt-nav-lang-pill { padding: 4px 7px; gap: 4px; }
          .zt-nav-lang-pill select { font-size: 11.5px; max-width: 68px; }
        }
      `;
      document.head.appendChild(st);
    }

    const navActions = document.querySelector('.site-header .nav-actions, header .nav-actions');
    if (!navActions) return;

    const pill = document.createElement('div');
    pill.id = 'zt-nav-lang-pill';
    pill.className = 'zt-nav-lang-pill';
    pill.innerHTML = '<span class="zt-anim-badge" aria-hidden="true"><svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z"/></svg></span>';

    const select = document.createElement('select');
    select.setAttribute('aria-label', 'Select language');
    Object.keys(LANGS).forEach(function (code) {
      const opt = document.createElement('option');
      opt.value = code;
      opt.textContent = LANGS[code];
      if (code === currentLang) opt.selected = true;
      select.appendChild(opt);
    });
    select.addEventListener('change', function () {
      const target = select.value;
      try { localStorage.setItem('zt_lang', target); } catch (_) {}
      let path = window.location.pathname;
      if (currentLang !== 'en') {
        path = path.replace(new RegExp('^/' + currentLang + '(?=/|$)'), '') || '/';
      }
      if (!path.startsWith('/')) path = '/' + path;
      window.location.href = (target === 'en') ? path : ('/' + target + path);
    });
    pill.appendChild(select);
    navActions.insertBefore(pill, navActions.firstChild);
  }

  // Fast bulk translator: packs up to 1,600 chars per HTTP request with separator
  async function translatePage() {
    if (currentLang === 'en') return;

    const cacheKey = 'zt_i18n_' + currentLang + '_v2';
    let cache = {};
    try { cache = JSON.parse(localStorage.getItem(cacheKey) || '{}'); } catch (_) {}

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        const p = node.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        const tag = p.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || p.closest('#zt-lang-switcher')) {
          return NodeFilter.FILTER_REJECT;
        }
        const txt = node.nodeValue.trim();
        if (txt.length < 2 || /^[\d\s₹$€£★•✓→‹›×+.,:/%-]+$/.test(txt)) return NodeFilter.FILTER_REJECT;
        if (txt === 'ZENTR' || txt === 'EVO' || txt === 'ZENTREV') return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const placeholders = Array.from(document.querySelectorAll('input[placeholder], textarea[placeholder]'));

    // Prioritize above-the-fold nodes first for instant perceived load
    const vh = window.innerHeight || 800;
    nodes.sort(function (a, b) {
      const ay = a.parentElement ? a.parentElement.getBoundingClientRect().top : 9999;
      const by = b.parentElement ? b.parentElement.getBoundingClientRect().top : 9999;
      return (ay < vh ? 0 : 1) - (by < vh ? 0 : 1);
    });

    const toFetch = [];
    const seen = new Set();
    function queueText(t) {
      if (t && !cache[t] && !seen.has(t)) {
        seen.add(t);
        toFetch.push(t);
      }
    }

    function applyCache() {
      nodes.forEach(function (n) {
        const t = n.nodeValue.trim();
        if (cache[t]) n.nodeValue = n.nodeValue.replace(t, cache[t]);
      });
      placeholders.forEach(function (el) {
        const ph = (el.getAttribute('placeholder') || '').trim();
        if (cache[ph]) el.setAttribute('placeholder', cache[ph]);
      });
      if (document.title && cache[document.title]) document.title = cache[document.title];
    }

    nodes.forEach(function (n) {
      const t = n.nodeValue.trim();
      if (!cache[t]) queueText(t);
    });
    placeholders.forEach(function (el) {
      const ph = (el.getAttribute('placeholder') || '').trim();
      if (!cache[ph]) queueText(ph);
    });
    if (document.title && !cache[document.title]) queueText(document.title);

    applyCache();
    if (!toFetch.length) return;

    // Pack strings into bulk chunks (~1,400 chars max per request)
    const SEP = '\n@@ZT@@\n';
    const chunks = [];
    let current = [];
    let currentLen = 0;
    for (let i = 0; i < toFetch.length; i++) {
      const s = toFetch[i];
      if (current.length > 0 && (currentLen + s.length + SEP.length > 1400 || current.length >= 25)) {
        chunks.push(current);
        current = [s];
        currentLen = s.length;
      } else {
        current.push(s);
        currentLen += s.length + SEP.length;
      }
    }
    if (current.length) chunks.push(current);

    async function fetchChunk(arr) {
      try {
        const joined = arr.join(SEP);
        const url = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=' +
          encodeURIComponent(currentLang) + '&dt=t&q=' + encodeURIComponent(joined);
        const res = await fetch(url);
        if (!res.ok) return;
        const data = await res.json();
        if (!Array.isArray(data) || !Array.isArray(data[0])) return;
        const fullTranslated = data[0].map(function (seg) { return seg[0]; }).join('');
        const partsOut = fullTranslated.split(/\s*@@ZT@@\s*/);
        if (partsOut.length === arr.length) {
          arr.forEach(function (orig, idx) {
            if (partsOut[idx]) cache[orig] = partsOut[idx].trim();
          });
        } else {
          // Fallback to single-item fetch if delimiter shifted
          await Promise.all(arr.map(async function (orig) {
            try {
              const r = await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=' +
                encodeURIComponent(currentLang) + '&dt=t&q=' + encodeURIComponent(orig));
              const d = await r.json();
              if (Array.isArray(d) && Array.isArray(d[0])) {
                cache[orig] = d[0].map(function (s) { return s[0]; }).join('');
              }
            } catch (_) {}
          }));
        }
      } catch (_) {}
    }

    // Run up to 4 bulk chunks in parallel for near-instant load
    for (let i = 0; i < chunks.length; i += 4) {
      await Promise.all(chunks.slice(i, i + 4).map(fetchChunk));
      applyCache();
    }

    try { localStorage.setItem(cacheKey, JSON.stringify(cache)); } catch (_) {}
  }

  function mountUnifiedNavbar() {
    const p = window.location.pathname.replace(/^\/(af|ar|bn|fr|de|pt|ro|ru|es|tr|ms)(?=\/|$)/, '') || '/';
    if (p === '/' || p === '/index.html') return;

    const existingHeader = document.querySelector('header.site-header');
    const existingNav = document.querySelector('body > nav, .page-content > nav');
    const target = existingHeader || existingNav;
    if (!target || target.dataset.ztUnified === '1') return;

    const prefix = currentLang === 'en' ? '/' : ('/' + currentLang + '/');
    const header = document.createElement('header');
    header.className = 'site-header';
    header.dataset.ztUnified = '1';
    header.innerHTML = `
      <div class="nav-inner">
        <a href="${prefix}index.html" class="brand-logo">
          <img src="/logo-icon.png" alt="Zentrevo logo">
          ZENTR<span>EVO</span>
        </a>
        <ul class="nav-menu" id="zt-nav-menu">
          <li class="nav-item">
            <button class="nav-link" type="button">India Packages <svg class="nav-caret" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>
            <div class="mega-menu">
              <div class="mega-col">
                <h6>Popular Destinations</h6>
                <ul>
                  <li><a href="${prefix}destinations/ladakh.html">Ladakh Tour Packages</a></li>
                  <li><a href="${prefix}destinations/kerala-backwaters.html">Kerala Tour Packages</a></li>
                  <li><a href="${prefix}destinations/goa.html">Goa Tour Packages</a></li>
                  <li><a href="${prefix}destinations/jaipur.html">Rajasthan Tour Packages</a></li>
                  <li><a href="${prefix}destinations/andaman-islands.html">Andaman Tour Packages</a></li>
                </ul>
              </div>
              <div class="mega-col">
                <h6>Honeymoon</h6>
                <ul>
                  <li><a href="${prefix}destinations/kerala-backwaters.html">Kerala Honeymoon</a></li>
                  <li><a href="${prefix}destinations/andaman-islands.html">Andaman Honeymoon</a></li>
                  <li><a href="${prefix}destinations/udaipur.html">Udaipur Honeymoon</a></li>
                  <li><a href="${prefix}destinations/munnar.html">Munnar Honeymoon</a></li>
                </ul>
              </div>
              <div class="mega-col">
                <h6>Family &amp; Heritage</h6>
                <ul>
                  <li><a href="${prefix}destinations/agra.html">Golden Triangle</a></li>
                  <li><a href="${prefix}destinations/varanasi.html">Varanasi Heritage</a></li>
                  <li><a href="${prefix}destinations/rishikesh.html">Rishikesh Retreat</a></li>
                </ul>
              </div>
              <div class="mega-col">
                <h6>Explore All</h6>
                <ul>
                  <li><a href="${prefix}destinations.html">All Destinations →</a></li>
                  <li><a href="${prefix}tours.html">All Curated Tours →</a></li>
                </ul>
              </div>
            </div>
          </li>
          <li class="nav-item">
            <button class="nav-link" type="button">International Packages <svg class="nav-caret" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>
            <div class="mega-menu">
              <div class="mega-col">
                <h6>Long Breaks</h6>
                <ul>
                  <li><a href="${prefix}tours/swiss-alps-retreat.html">Switzerland Packages</a></li>
                  <li><a href="${prefix}tours/japan-heritage-journey.html">Japan Tour Packages</a></li>
                  <li><a href="${prefix}tours/australia-outback-reef.html">Australia Packages</a></li>
                  <li><a href="${prefix}tours/iceland-northern-lights-tour.html">Iceland Northern Lights</a></li>
                </ul>
              </div>
              <div class="mega-col">
                <h6>Short Breaks</h6>
                <ul>
                  <li><a href="${prefix}tours/dubai-city-desert-escape.html">Dubai Packages</a></li>
                  <li><a href="${prefix}tours/thailand-island-hopping.html">Thailand Packages</a></li>
                  <li><a href="${prefix}tours/bali-cultural-retreat.html">Bali Packages</a></li>
                  <li><a href="${prefix}tours/vietnam-discovery-journey.html">Vietnam Packages</a></li>
                </ul>
              </div>
              <div class="mega-col">
                <h6>Honeymoon</h6>
                <ul>
                  <li><a href="${prefix}tours/maldives-overwater-escape.html">Maldives Honeymoon</a></li>
                  <li><a href="${prefix}tours/santorini-honeymoon.html">Santorini Honeymoon</a></li>
                  <li><a href="${prefix}tours/paris-romantic-getaway.html">Paris Honeymoon</a></li>
                  <li><a href="${prefix}tours/mauritius-beach-bliss.html">Mauritius Honeymoon</a></li>
                </ul>
              </div>
              <div class="mega-col">
                <h6>Adventure</h6>
                <ul>
                  <li><a href="${prefix}tours/east-africa-safari-trail.html">East Africa Safari</a></li>
                  <li><a href="${prefix}tours/peru-machu-picchu-trek.html">Peru Machu Picchu</a></li>
                  <li><a href="${prefix}tours/patagonia-trekking-expedition.html">Patagonia Trek</a></li>
                </ul>
              </div>
            </div>
          </li>
          <li class="nav-item">
            <button class="nav-link" type="button">Visa <svg class="nav-caret" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>
            <div class="mega-menu mega-3">
              <div class="mega-col">
                <h6>Popular Visas</h6>
                <ul>
                  <li><a href="${prefix}visa/schengen-europe-visa.html">Schengen Europe Visa</a></li>
                  <li><a href="${prefix}visa/usa-visa.html">USA Visa</a></li>
                  <li><a href="${prefix}visa/uk-visa.html">UK Visa</a></li>
                  <li><a href="${prefix}visa/japan-visa.html">Japan Visa</a></li>
                </ul>
              </div>
              <div class="mega-col">
                <h6>Asia &amp; Middle East</h6>
                <ul>
                  <li><a href="${prefix}visa/uae-dubai-visa.html">UAE / Dubai Visa</a></li>
                  <li><a href="${prefix}visa/singapore-visa.html">Singapore Visa</a></li>
                  <li><a href="${prefix}visa/australia-visa.html">Australia Visa</a></li>
                </ul>
              </div>
              <div class="mega-col">
                <h6>Visa Types</h6>
                <ul>
                  <li><a href="${prefix}visa/tourist-visa.html">Tourist Visa</a></li>
                  <li><a href="${prefix}visa/business-visa.html">Business Visa</a></li>
                  <li><a href="${prefix}visa.html">All Visa Services →</a></li>
                </ul>
              </div>
            </div>
          </li>
          <li class="nav-item"><a class="nav-link" href="${prefix}blog.html">Blog</a></li>
          <li class="nav-item"><a class="nav-link" href="${prefix}about.html">About</a></li>
          <li class="nav-item"><a class="nav-link" href="${prefix}contact.html">Contact</a></li>
        </ul>
        <div class="nav-actions">
          <button class="icon-btn" id="zt-nav-search" type="button" aria-label="Search site">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          </button>
          <a href="${prefix}contact.html" class="btn-nav-cta">Plan Trip</a>
          <button class="mobile-menu-btn" id="zt-mob-btn" type="button" aria-label="Open menu">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
          </button>
        </div>
      </div>
    `;

    target.parentNode.replaceChild(header, target);

    const mobBtn = document.getElementById('zt-mob-btn');
    const menu = document.getElementById('zt-nav-menu');
    if (mobBtn && menu) {
      mobBtn.addEventListener('click', () => menu.classList.toggle('mobile-open'));
      menu.querySelectorAll('.nav-item > button.nav-link').forEach(btn => {
        btn.addEventListener('click', (e) => {
          if (window.innerWidth <= 900) {
            e.preventDefault();
            const item = btn.closest('.nav-item');
            const wasOpen = item.classList.contains('open');
            menu.querySelectorAll('.nav-item.open').forEach(x => x.classList.remove('open'));
            if (!wasOpen) item.classList.add('open');
          }
        });
      });
    }
    const navSearch = document.getElementById('zt-nav-search');
    if (navSearch) {
      navSearch.addEventListener('click', () => {
        const fab = document.getElementById('zt-bot-fab');
        const overlayToggle = document.querySelector('.search-toggle');
        if (overlayToggle) overlayToggle.click();
        else if (fab) fab.click();
      });
    }
  }

  function mountAnimatedFooter() {
    const oldFooter = document.querySelector('footer, .site-footer');
    if (!oldFooter || oldFooter.classList.contains('zt-anim-footer')) return;

    const prefix = currentLang === 'en' ? '/' : ('/' + currentLang + '/');
    const footer = document.createElement('footer');
    footer.className = 'zt-anim-footer';

    let langOptions = '';
    Object.keys(LANGS).forEach(function (code) {
      langOptions += `<option value="${code}"${code === currentLang ? ' selected' : ''}>${LANGS[code]}</option>`;
    });

    footer.innerHTML = `
      <div class="zt-f-inner">
        <div class="zt-f-hero-brand">
          <img src="/logo-icon.png" alt="Zentrevo logo">
          <div class="zt-f-wordmark">ZENTREVO</div>
        </div>
        <div class="zt-f-meta-bar">
          <div class="zt-f-tagline">Curated Travel Made Easy — Personalized Luxury Journeys &amp; Visa Assistance Worldwide</div>
          <div class="zt-f-address">+91 8619928710 &nbsp;·&nbsp; zentrevo.official@outlook.com</div>
          <div class="zt-f-lang-box">
            <span>Language</span>
            <div class="zt-nav-lang-pill">
              <span class="zt-anim-badge" aria-hidden="true"><svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z"/></svg></span>
              <select class="zt-f-lang-select" aria-label="Footer language selector">${langOptions}</select>
            </div>
          </div>
        </div>
        <div class="zt-f-cols">
          <div class="zt-f-col">
            <h5>Tours</h5>
            <ul>
              <li><a href="${prefix}tours.html">All Curated Tours</a></li>
              <li><a href="${prefix}tours/maldives-overwater-escape.html">Maldives Overwater Escape</a></li>
              <li><a href="${prefix}tours/japan-heritage-journey.html">Japan Heritage Journey</a></li>
              <li><a href="${prefix}tours/swiss-alps-retreat.html">Swiss Alps Retreat</a></li>
              <li><a href="${prefix}tours/dubai-city-desert-escape.html">Dubai City &amp; Desert</a></li>
              <li><a href="${prefix}tours/bali-cultural-retreat.html">Bali Cultural Retreat</a></li>
              <li><a href="${prefix}tours/santorini-honeymoon.html">Santorini Honeymoon</a></li>
              <li><a href="${prefix}tours/iceland-northern-lights-tour.html">Iceland Northern Lights</a></li>
            </ul>
          </div>
          <div class="zt-f-col">
            <h5>Destinations</h5>
            <ul>
              <li><a href="${prefix}destinations.html">All Destinations</a></li>
              <li><a href="${prefix}destinations/ladakh.html">Ladakh</a></li>
              <li><a href="${prefix}destinations/kerala-backwaters.html">Kerala Backwaters</a></li>
              <li><a href="${prefix}destinations/paris.html">Paris</a></li>
              <li><a href="${prefix}destinations/dubai.html">Dubai</a></li>
              <li><a href="${prefix}destinations/tokyo.html">Tokyo</a></li>
              <li><a href="${prefix}destinations/maldives.html">Maldives</a></li>
              <li><a href="${prefix}destinations/goa.html">Goa</a></li>
            </ul>
          </div>
          <div class="zt-f-col">
            <h5>Visa &amp; Resources</h5>
            <ul>
              <li><a href="${prefix}visa.html">All Visa Services</a></li>
              <li><a href="${prefix}visa/schengen-europe-visa.html">Schengen Europe Visa</a></li>
              <li><a href="${prefix}visa/usa-visa.html">USA Visa</a></li>
              <li><a href="${prefix}visa/uk-visa.html">UK Visa</a></li>
              <li><a href="${prefix}visa/japan-visa.html">Japan Visa</a></li>
              <li><a href="${prefix}visa/uae-dubai-visa.html">UAE / Dubai Visa</a></li>
              <li><a href="${prefix}blog.html">Travel Blog</a></li>
              <li><a href="${prefix}faq.html">FAQs</a></li>
            </ul>
          </div>
          <div class="zt-f-col">
            <h5>Company &amp; Social</h5>
            <ul>
              <li><a href="${prefix}index.html">Home</a></li>
              <li><a href="${prefix}about.html">About Us</a></li>
              <li><a href="${prefix}contact.html">Contact Us</a></li>
              <li><a href="${prefix}privacy-policy.html">Privacy Policy</a></li>
              <li><a href="${prefix}terms.html">Terms &amp; Conditions</a></li>
              <li><a href="${prefix}sitemap.html">Sitemap</a></li>
              <li><a href="https://www.instagram.com/zentrevo_travel/" target="_blank" rel="noopener me">Instagram</a></li>
              <li><a href="https://www.youtube.com/@zentrevo_travel" target="_blank" rel="noopener me">YouTube</a></li>
            </ul>
          </div>
        </div>
        <div class="zt-f-bottom">
          <span>© 2026 Zentrevo. All rights reserved.</span>
          <span>Crafted with care for curious travellers worldwide.</span>
        </div>
      </div>
    `;

    oldFooter.parentNode.replaceChild(footer, oldFooter);

    const fSel = footer.querySelector('.zt-f-lang-select');
    if (fSel) {
      fSel.addEventListener('change', function () {
        const target = fSel.value;
        try { localStorage.setItem('zt_lang', target); } catch (_) {}
        let path = window.location.pathname;
        if (currentLang !== 'en') {
          path = path.replace(new RegExp('^/' + currentLang + '(?=/|$)'), '') || '/';
        }
        if (!path.startsWith('/')) path = '/' + path;
        window.location.href = (target === 'en') ? path : ('/' + target + path);
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      mountUnifiedNavbar();
      mountAnimatedFooter();
      mountSwitcher();
      translatePage();
      const cs = document.createElement('script');
      cs.src = '/chatbot.js';
      cs.defer = true;
      document.body.appendChild(cs);
    });
  } else {
    mountUnifiedNavbar();
    mountAnimatedFooter();
    mountSwitcher();
    translatePage();
    const cs = document.createElement('script');
    cs.src = '/chatbot.js';
    cs.defer = true;
    document.body.appendChild(cs);
  }
})();
