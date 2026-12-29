/* ── ZENTREVO CLIENT-SIDE I18N TRANSLATOR & LANGUAGE SWITCHER ── */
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
  const currentLang = (parts.length > 0 && LANGS[parts[0]]) ? parts[0] : 'en';

  // Keep internal navigation inside the active language prefix
  if (currentLang !== 'en') {
    document.documentElement.lang = currentLang;
    if (currentLang === 'ar') document.documentElement.dir = 'rtl';

    document.addEventListener('DOMContentLoaded', function () {
      document.querySelectorAll('a[href]').forEach(function (a) {
        const href = a.getAttribute('href');
        if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
        // Normalize relative link to root path, then prefix with /<lang>/
        try {
          const u = new URL(href, window.location.href);
          if (u.origin === window.location.origin && !u.pathname.startsWith('/' + currentLang + '/')) {
            const cleanPath = u.pathname.replace(/^\/+/, '');
            a.setAttribute('href', '/' + currentLang + '/' + cleanPath + u.search + u.hash);
          }
        } catch (_) {}
      });
    });
  }

  // Inject floating / footer-adjacent language switcher
  function mountSwitcher() {
    if (document.getElementById('zt-lang-switcher')) return;
    const sw = document.createElement('div');
    sw.id = 'zt-lang-switcher';
    sw.style.cssText = 'position:fixed;left:18px;bottom:22px;z-index:500;background:#fff;border:1px solid #e5e7eb;border-radius:999px;padding:6px 12px;box-shadow:0 6px 20px rgba(0,0,0,0.12);display:flex;align-items:center;gap:6px;font-family:Inter,system-ui,sans-serif;font-size:12.5px;';
    const select = document.createElement('select');
    select.setAttribute('aria-label', 'Select language');
    select.style.cssText = 'border:none;background:transparent;font-weight:600;color:#111317;cursor:pointer;outline:none;font-size:12.5px;';
    Object.keys(LANGS).forEach(function (code) {
      const opt = document.createElement('option');
      opt.value = code;
      opt.textContent = '🌐 ' + LANGS[code];
      if (code === currentLang) opt.selected = true;
      select.appendChild(opt);
    });
    select.addEventListener('change', function () {
      const target = select.value;
      let path = window.location.pathname;
      if (currentLang !== 'en') {
        path = path.replace(new RegExp('^/' + currentLang + '(?=/|$)'), '') || '/';
      }
      if (!path.startsWith('/')) path = '/' + path;
      window.location.href = (target === 'en') ? path : ('/' + target + path);
    });
    sw.appendChild(select);
    document.body.appendChild(sw);
  }

  // Translate visible text nodes for non-English pages with localStorage cache
  async function translatePage() {
    if (currentLang === 'en') return;

    const cacheKey = 'zt_i18n_' + currentLang + '_v1';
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

    const toFetch = [];
    const seen = new Set();
    nodes.forEach(function (n) {
      const t = n.nodeValue.trim();
      if (cache[t]) {
        n.nodeValue = n.nodeValue.replace(t, cache[t]);
      } else if (!seen.has(t)) {
        seen.add(t);
        toFetch.push(t);
      }
    });

    if (!toFetch.length) return;

    // Batch translate in parallel chunks of 12
    async function fetchOne(text) {
      try {
        const url = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=' +
          encodeURIComponent(currentLang) + '&dt=t&q=' + encodeURIComponent(text);
        const res = await fetch(url);
        if (!res.ok) return null;
        const data = await res.json();
        if (Array.isArray(data) && Array.isArray(data[0])) {
          return data[0].map(function (seg) { return seg[0]; }).join('');
        }
      } catch (_) {}
      return null;
    }

    const BATCH = 12;
    for (let i = 0; i < toFetch.length; i += BATCH) {
      const slice = toFetch.slice(i, i + BATCH);
      const results = await Promise.all(slice.map(fetchOne));
      slice.forEach(function (orig, idx) {
        if (results[idx]) cache[orig] = results[idx];
      });
      nodes.forEach(function (n) {
        const t = n.nodeValue.trim();
        if (cache[t]) n.nodeValue = n.nodeValue.replace(t, cache[t]);
      });
    }

    try { localStorage.setItem(cacheKey, JSON.stringify(cache)); } catch (_) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      mountSwitcher();
      translatePage();
    });
  } else {
    mountSwitcher();
    translatePage();
  }
})();
