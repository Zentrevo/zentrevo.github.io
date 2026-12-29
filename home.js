/* ── ZENTREVO HOMEPAGE INTERACTIVITY ── */
(function () {
  // 1. Live Countdown Timers
  function startCountdown(elId, initialSeconds, formatFn) {
    const el = document.getElementById(elId);
    if (!el) return;
    let remaining = initialSeconds;
    function render() {
      if (remaining < 0) remaining = initialSeconds;
      const d = Math.floor(remaining / 86400);
      const h = Math.floor((remaining % 86400) / 3600);
      const m = Math.floor((remaining % 3600) / 60);
      const s = remaining % 60;
      const pad = n => String(n).padStart(2, '0');
      el.textContent = formatFn(pad(d), pad(h), pad(m), pad(s));
      remaining--;
    }
    render();
    setInterval(render, 1000);
  }

  startCountdown('promo-timer', 2 * 86400 + 8 * 3600 + 21 * 60 + 38, (d, h, m, s) =>
    `${d}d : ${h}h : ${m}m : ${s}s`
  );
  startCountdown('offer-timer', 1 * 86400 + 0 * 3600 + 23 * 60 + 45, (d, h, m, s) =>
    `OFFER ENDS IN ${d} Day : ${h} Hrs : ${m} Mins : ${s} Sec`
  );

  // 2. Animated Hero Search Placeholder
  const heroInput = document.getElementById('hero-search-input');
  if (heroInput) {
    const phrases = [
      'Search for North East Family Itinerary',
      'Search for Bali Honeymoon',
      'Search for Japan Heritage Journey',
      'Search for Maldives Overwater Escape',
      'Search for Ladakh Bike Trip'
    ];
    let pIdx = 0, cIdx = 0, deleting = false;
    function typeLoop() {
      if (document.activeElement === heroInput || heroInput.value.length > 0) {
        setTimeout(typeLoop, 1000);
        return;
      }
      const word = phrases[pIdx];
      heroInput.placeholder = word.slice(0, cIdx);
      if (!deleting) {
        cIdx++;
        if (cIdx > word.length) {
          deleting = true;
          setTimeout(typeLoop, 1800);
          return;
        }
        setTimeout(typeLoop, 55);
      } else {
        cIdx--;
        if (cIdx === 0) {
          deleting = false;
          pIdx = (pIdx + 1) % phrases.length;
          setTimeout(typeLoop, 400);
          return;
        }
        setTimeout(typeLoop, 30);
      }
    }
    typeLoop();
  }

  // 3. Hero Search against search-index.json
  const heroDropdown = document.getElementById('hero-search-dropdown');
  const heroSearchBtn = document.getElementById('hero-search-btn');
  let searchCache = null;

  function fetchIndex() {
    if (searchCache) return Promise.resolve(searchCache);
    return fetch('search-index.json')
      .then(r => r.json())
      .then(d => { searchCache = d; return d; })
      .catch(() => []);
  }

  if (heroInput && heroDropdown) {
    heroInput.addEventListener('input', () => {
      const q = heroInput.value.trim().toLowerCase();
      if (q.length < 2) {
        heroDropdown.classList.remove('open');
        heroDropdown.innerHTML = '';
        return;
      }
      fetchIndex().then(items => {
        const matches = items
          .filter(it => it.title.toLowerCase().includes(q) || (it.desc || '').toLowerCase().includes(q))
          .slice(0, 7);
        if (!matches.length) {
          heroDropdown.innerHTML = '<div class="hero-search-item"><strong>No matching trips found — try "Japan", "Maldives", or "Visa"</strong></div>';
        } else {
          heroDropdown.innerHTML = matches.map(m =>
            `<a class="hero-search-item" href="${m.url}"><strong>${m.title}</strong><span>${m.type || 'page'}</span></a>`
          ).join('');
        }
        heroDropdown.classList.add('open');
      });
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.hero-search-box')) heroDropdown.classList.remove('open');
    });

    if (heroSearchBtn) {
      heroSearchBtn.addEventListener('click', () => {
        const first = heroDropdown.querySelector('a.hero-search-item');
        if (first) {
          window.location.href = first.getAttribute('href');
        } else if (heroInput.value.trim()) {
          heroInput.dispatchEvent(new Event('input'));
        } else {
          window.location.href = 'tours.html';
        }
      });
    }
  }

  // Hero mode pills (Search vs Chat)
  document.querySelectorAll('.mode-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.dataset.mode === 'chat') {
        openCallbackModal('Custom Trip Plan via Chat');
        return;
      }
      document.querySelectorAll('.mode-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // 4. Horizontal Carousels
  document.querySelectorAll('[data-carousel-prev], [data-carousel-next]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.carouselPrev || btn.dataset.carouselNext;
      const track = document.getElementById(targetId);
      if (!track) return;
      const dir = btn.dataset.carouselPrev ? -1 : 1;
      track.scrollBy({ left: dir * 310, behavior: 'smooth' });
    });
  });

  // 5. Currency Switcher
  const rates = {
    INR: { symbol: '₹', factor: 1 },
    USD: { symbol: '$', factor: 0.012 },
    EUR: { symbol: '€', factor: 0.011 },
    GBP: { symbol: '£', factor: 0.0095 }
  };
  const currencySel = document.getElementById('currency-select');
  if (currencySel) {
    currencySel.addEventListener('change', () => {
      const cur = rates[currencySel.value] || rates.INR;
      document.querySelectorAll('[data-price-inr]').forEach(el => {
        const inr = Number(el.dataset.priceInr);
        if (!Number.isFinite(inr)) return;
        const val = Math.round(inr * cur.factor);
        el.textContent = cur.symbol + val.toLocaleString('en-IN');
      });
    });
  }

  // 6. Plan & Mood Filter Tabs
  function bindFilterTabs(tabGroupAttr, gridId) {
    const buttons = document.querySelectorAll(`[${tabGroupAttr}]`);
    const grid = document.getElementById(gridId);
    if (!buttons.length || !grid) return;

    function applyFilter(val) {
      grid.querySelectorAll('[data-category]').forEach(card => {
        const cats = card.dataset.category.split(',');
        card.style.display = cats.includes(val) ? 'flex' : 'none';
      });
    }

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        applyFilter(btn.getAttribute(tabGroupAttr));
      });
    });

    const active = document.querySelector(`[${tabGroupAttr}].active`);
    if (active) applyFilter(active.getAttribute(tabGroupAttr));
  }

  bindFilterTabs('data-plan-tab', 'plan-grid');
  bindFilterTabs('data-mood-tab', 'mood-grid');

  // 7. Partner Promo Carousel
  const slides = document.querySelectorAll('.promo-slide');
  const dots = document.querySelectorAll('.promo-dot');
  let slideIdx = 0;
  function showSlide(i) {
    if (!slides.length) return;
    slideIdx = (i + slides.length) % slides.length;
    slides.forEach((s, idx) => s.classList.toggle('active', idx === slideIdx));
    dots.forEach((d, idx) => d.classList.toggle('active', idx === slideIdx));
  }
  if (slides.length) {
    setInterval(() => showSlide(slideIdx + 1), 4500);
    dots.forEach((d, idx) => d.addEventListener('click', () => showSlide(idx)));
    const pPrev = document.getElementById('promo-prev');
    const pNext = document.getElementById('promo-next');
    if (pPrev) pPrev.addEventListener('click', () => showSlide(slideIdx - 1));
    if (pNext) pNext.addEventListener('click', () => showSlide(slideIdx + 1));
  }

  // 8. Callback Modal + WhatsApp Handoff
  const modal = document.getElementById('cb-modal');
  const cbTripInput = document.getElementById('cb-trip');
  const cbTitle = document.getElementById('cb-modal-title');
  const cbForm = document.getElementById('cb-form');

  function openCallbackModal(tripName) {
    if (!modal) return;
    if (cbTripInput) cbTripInput.value = tripName || 'Custom Holiday Package';
    if (cbTitle) cbTitle.textContent = tripName ? `Get Callback: ${tripName}` : 'Request a Free Callback';
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeCallbackModal() {
    if (!modal) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-callback]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openCallbackModal(btn.dataset.callback);
    });
  });

  if (modal) {
    modal.querySelectorAll('[data-cb-close]').forEach(el =>
      el.addEventListener('click', closeCallbackModal)
    );
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeCallbackModal();
    });
  }

  if (cbForm) {
    cbForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('cb-name').value.trim();
      const phone = document.getElementById('cb-phone').value.trim();
      const trip = cbTripInput ? cbTripInput.value.trim() : 'Zentrevo Tour';
      const date = document.getElementById('cb-date').value.trim();
      const msg = `Hi Zentrevo! I'd like a callback for: ${trip}.%0AName: ${name}%0APhone: ${phone}${date ? '%0ATravel Month: ' + date : ''}`;
      window.open(`https://wa.me/918619928710?text=${msg}`, '_blank', 'noopener');
      closeCallbackModal();
    });
  }

  // 9. Mobile Menu Toggle & Mega-Menu Tap Accordion
  const mobBtn = document.getElementById('mobile-menu-btn');
  const navMenu = document.getElementById('nav-menu');
  if (mobBtn && navMenu) {
    mobBtn.addEventListener('click', () => {
      navMenu.classList.toggle('mobile-open');
    });
    navMenu.querySelectorAll('.nav-item > button.nav-link').forEach(btn => {
      btn.addEventListener('click', (e) => {
        if (window.innerWidth <= 900) {
          e.preventDefault();
          const item = btn.closest('.nav-item');
          const wasOpen = item.classList.contains('open');
          navMenu.querySelectorAll('.nav-item.open').forEach(x => x.classList.remove('open'));
          if (!wasOpen) item.classList.add('open');
        }
      });
    });
  }
})();

// 10. Render Good User-Submitted Reviews (4-5 stars) on Homepage (.reviews-grid)
(function () {
  try {
    const userReviews = JSON.parse(localStorage.getItem('zt_user_reviews') || '[]').filter(r => (r.stars || 0) >= 4);
    if (!userReviews.length) return;
    const grid = document.querySelector('.reviews-grid');
    if (!grid) return;
    userReviews.slice(0, 3).reverse().forEach(r => {
      const card = document.createElement('div');
      card.className = 'review-card';
      card.innerHTML = `
        <div class="rev-head">
          <img class="rev-avatar" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&q=70&auto=format&fm=webp" alt="${r.name}" loading="lazy" decoding="async">
          <div>
            <div class="rev-name">${r.name}${r.country ? ' · ' + r.country : ''}</div>
            <div class="rev-stars">${'★'.repeat(r.stars)} ${r.stars}/5 · ${r.date || 'Recent'}</div>
          </div>
        </div>
        <p class="rev-quote">“${r.comment}”</p>
        <a href="tours.html" class="rev-foot">Reviewed: ${r.page || 'Zentrevo'} →</a>
      `;
      grid.insertBefore(card, grid.firstChild);
    });
  } catch (_) {}
})();
