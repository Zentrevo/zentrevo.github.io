/* ── ZENTREVO UNIVERSAL ENQUIRY FORM & UX ENHANCER ── */
(function () {
  if (document.getElementById('zt-inline-form')) return;
  const footer = document.querySelector('footer, .site-footer');
  if (!footer) return;

  const h1 = document.querySelector('h1');
  const pageTopic = h1 ? h1.textContent.trim() : document.title.split('—')[0].trim();

  const wrap = document.createElement('section');
  wrap.className = 'zt-inline-form-wrap';
  wrap.id = 'zt-inline-form';
  wrap.innerHTML = `
    <div class="zt-inline-form-card">
      <div>
        <span class="zt-form-eyebrow">Free Custom Quote</span>
        <h2 class="zt-form-title">Plan Your Trip With Zentrevo</h2>
        <p class="zt-form-desc">Have questions about <strong>${pageTopic}</strong>? Share your details and our travel specialists will send a tailored itinerary &amp; pricing within 24 hours.</p>
        <ul class="zt-form-perks">
          <li>✓ 100% Personalized Itinerary &amp; Transparent Pricing</li>
          <li>✓ Flights, Stays, Transfers &amp; Visa Assistance</li>
          <li>✓ 24/7 WhatsApp &amp; Dedicated Trip Specialist</li>
        </ul>
      </div>
      <div>
        <form id="zt-page-form">
          <input type="hidden" name="page_topic" value="${pageTopic.replace(/"/g, '&quot;')}">
          <div class="zt-form-grid">
            <div class="zt-field">
              <label for="zt-name">Your Name</label>
              <input id="zt-name" name="name" type="text" placeholder="e.g. Aarav Sharma" required>
            </div>
            <div class="zt-field">
              <label for="zt-phone">Phone / WhatsApp</label>
              <input id="zt-phone" name="phone" type="tel" placeholder="+91 98765 43210" required>
            </div>
          </div>
          <div class="zt-form-grid">
            <div class="zt-field">
              <label for="zt-email">Email</label>
              <input id="zt-email" name="email" type="email" placeholder="you@example.com" required>
            </div>
            <div class="zt-field">
              <label for="zt-travelers">Travelers</label>
              <select id="zt-travelers" name="travelers">
                <option>2 Travelers (Couple)</option>
                <option>1 Traveler (Solo)</option>
                <option>3–5 Travelers (Family/Friends)</option>
                <option>6+ Travelers (Group)</option>
              </select>
            </div>
          </div>
          <div class="zt-field">
            <label for="zt-notes">Destination / Travel Dates / Notes</label>
            <textarea id="zt-notes" name="message" rows="2" placeholder="Tell us your preferred travel month or any special requests..."></textarea>
          </div>
          <div class="zt-form-actions">
            <button type="submit" class="zt-btn-submit" id="zt-submit-btn">Send Enquiry ✈</button>
            <a class="zt-btn-wa" target="_blank" rel="noopener" href="https://wa.me/918619928710?text=${encodeURIComponent('Hi Zentrevo! I would like to plan a trip related to: ' + pageTopic)}">WhatsApp Us</a>
          </div>
          <div id="zt-form-status" style="margin-top:10px;font-size:13px;font-weight:600;display:none"></div>
        </form>
      </div>
    </div>
  `;

  footer.parentNode.insertBefore(wrap, footer);

  const form = document.getElementById('zt-page-form');
  const btn = document.getElementById('zt-submit-btn');
  const status = document.getElementById('zt-form-status');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      btn.disabled = true;
      btn.textContent = 'Sending...';
      status.style.display = 'none';
      try {
        const fdObj = Object.fromEntries(new FormData(form).entries());
        const enqs = JSON.parse(localStorage.getItem('zt_admin_enquiries') || '[]');
        enqs.unshift({ date: new Date().toLocaleString(), name: fdObj.name || '', email: fdObj.email || '', phone: fdObj.phone || '', topic: fdObj.page_topic || pageTopic, message: fdObj.message || '' });
        localStorage.setItem('zt_admin_enquiries', JSON.stringify(enqs.slice(0, 50)));
      } catch (_) {}
      fetch('https://formspree.io/f/mjybbybr', {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      }).then(function (r) {
        if (!r.ok) throw new Error('fail');
        form.reset();
        status.style.color = '#16a34a';
        status.textContent = '✓ Thank you! Our specialist will reach out within 24 hours.';
        status.style.display = 'block';
        btn.disabled = false;
        btn.textContent = 'Send Enquiry ✈';
      }).catch(function () {
        status.style.color = '#dc2626';
        status.textContent = 'Could not send via form — please click "WhatsApp Us" for instant help.';
        status.style.display = 'block';
        btn.disabled = false;
        btn.textContent = 'Send Enquiry ✈';
      });
    });
  }
})();
