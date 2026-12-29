/* ── ZENTREVO CLIENT-SIDE I18N: AUTO-DETECT, STICKY LINKS & TRANSLATOR ── */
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

  // Helper: convert any internal URL to stay within /<currentLang>/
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

    // Capture-phase click interception: guarantees EVERY internal link (including search & dynamic cards) stays in currentLang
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

  // Language Switcher Pill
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
      try { localStorage.setItem('zt_lang', target); } catch (_) {}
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

  // Translate visible text nodes & input placeholders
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

    const toFetch = [];
    const seen = new Set();

    function queueText(t) {
      if (t && !cache[t] && !seen.has(t)) {
        seen.add(t);
        toFetch.push(t);
      }
    }

    nodes.forEach(function (n) {
      const t = n.nodeValue.trim();
      if (cache[t]) n.nodeValue = n.nodeValue.replace(t, cache[t]);
      else queueText(t);
    });

    placeholders.forEach(function (el) {
      const ph = (el.getAttribute('placeholder') || '').trim();
      if (cache[ph]) el.setAttribute('placeholder', cache[ph]);
      else queueText(ph);
    });

    if (document.title) {
      if (cache[document.title]) document.title = cache[document.title];
      else queueText(document.title);
    }

    if (!toFetch.length) return;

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
      placeholders.forEach(function (el) {
        const ph = (el.getAttribute('placeholder') || '').trim();
        if (cache[ph]) el.setAttribute('placeholder', cache[ph]);
      });
      if (cache[document.title]) document.title = cache[document.title];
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
