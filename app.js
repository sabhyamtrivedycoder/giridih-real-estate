(() => {
  const root = document.documentElement;

  function cleanInput(str, maxLen) {
    return String(str || '')
      .replace(/[<>`"'\\]/g, '')
      .replace(/[\u0000-\u001F\u007F]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, maxLen);
  }

  // Sunlit Birch <-> Twilight Brass Architectural Theme Switcher
  const themeKey = 'gre_theme_v1';
  const themeBtn = document.getElementById('themeToggle');
  function applyTheme(mode) {
    if (mode === 'twilight') {
      root.setAttribute('data-theme', 'twilight');
      if (themeBtn) themeBtn.textContent = 'Sunlit Mode';
    } else {
      root.removeAttribute('data-theme');
      if (themeBtn) themeBtn.textContent = 'Twilight Mode';
    }
  }
  try {
    applyTheme(localStorage.getItem(themeKey) || 'twilight');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const next = root.getAttribute('data-theme') === 'twilight' ? 'sunlit' : 'twilight';
        applyTheme(next);
        localStorage.setItem(themeKey, next);
      });
    }
  } catch (_) {
    applyTheme('twilight');
  }

  // Cursor-tracked ambient brass radial glow
  if (window.matchMedia('(pointer: fine)').matches) {
    let rafGlow = 0;
    window.addEventListener('pointermove', (e) => {
      if (rafGlow) return;
      rafGlow = requestAnimationFrame(() => {
        root.style.setProperty('--mx', `${e.clientX}px`);
        root.style.setProperty('--my', `${e.clientY}px`);
        rafGlow = 0;
      });
    }, { passive: true });
  }

  // Top scroll progress hairline
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  document.body.prepend(progressBar);
  function updateProgress() {
    const doc = document.documentElement;
    const total = doc.scrollHeight - doc.clientHeight;
    const pct = total > 0 ? Math.min(100, (window.scrollY / total) * 100) : 0;
    progressBar.style.width = `${pct.toFixed(1)}%`;
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  // Mobile Menu
  const toggle = document.getElementById('menuToggle');
  const drawer = document.getElementById('mobileDrawer');
  if (toggle && drawer) {
    toggle.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Smooth Weighted Damped 3D Tilt on Hero Elevation Card
  const heroCard = document.getElementById('heroTilt');
  if (heroCard && window.matchMedia('(pointer: fine)').matches) {
    let tx = 0, ty = 0, cx = 0, cy = 0, active = false;
    function tick() {
      cx += (tx - cx) * 0.09;
      cy += (ty - cy) * 0.09;
      heroCard.style.transform = `rotateY(${cx.toFixed(2)}deg) rotateX(${cy.toFixed(2)}deg)`;
      if (active || Math.abs(tx - cx) > 0.02 || Math.abs(ty - cy) > 0.02) {
        requestAnimationFrame(tick);
      }
    }
    heroCard.addEventListener('pointerenter', () => { active = true; requestAnimationFrame(tick); });
    heroCard.addEventListener('pointermove', (e) => {
      const rect = heroCard.getBoundingClientRect();
      tx = ((e.clientX - rect.left) / rect.width - 0.5) * 7;
      ty = -((e.clientY - rect.top) / rect.height - 0.5) * 6;
    });
    heroCard.addEventListener('pointerleave', () => { active = false; tx = 0; ty = 0; });
  }

  // Staggered Smooth Reveal Observer
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      let delay = 0;
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.transitionDelay = `${Math.min(delay, 240)}ms`;
          entry.target.classList.add('visible');
          delay += 70;
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('visible'));
  }

  // Smooth Page-Fade Transition on Internal Extensionless Links
  document.querySelectorAll('a[href]').forEach((link) => {
    const href = link.getAttribute('href') || '';
    if (
      href.startsWith('#') ||
      href.startsWith('http') ||
      href.startsWith('tel:') ||
      href.startsWith('mailto:') ||
      link.target === '_blank'
    ) {
      return;
    }
    link.addEventListener('click', (e) => {
      e.preventDefault();
      document.body.classList.add('page-leaving');
      setTimeout(() => { window.location.href = href; }, 160);
    });
  });

  // Interactive Home Loan EMI + Zero-Brokerage Savings Calculator
  const budgetRange = document.getElementById('calcPrice');
  const downSel = document.getElementById('calcDown');
  const tenureSel = document.getElementById('calcTenure');
  const priceLabel = document.getElementById('calcPriceLabel');
  const emiOut = document.getElementById('calcEmi');
  const savedOut = document.getElementById('calcSaved');
  const waCalcBtn = document.getElementById('calcWaBtn');

  function formatINR(num) {
    return 'INR ' + Math.round(num).toLocaleString('en-IN');
  }

  function updateCalculator() {
    if (!budgetRange || !downSel || !tenureSel || !emiOut) return;
    const lakhs = Math.min(200, Math.max(20, parseInt(budgetRange.value, 10) || 35));
    const downPct = parseInt(downSel.value, 10) || 20;
    const years = parseInt(tenureSel.value, 10) || 20;

    if (priceLabel) priceLabel.textContent = `INR ${lakhs} Lakhs`;

    const total = lakhs * 100000;
    const loan = total * (1 - downPct / 100);
    const r = 8.65 / 12 / 100;
    const n = years * 12;
    const emi = (loan * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);

    const brokLow = Math.round(total * 0.02);
    const brokHigh = Math.round(total * 0.03);

    emiOut.textContent = `${formatINR(emi)} / mo`;
    if (savedOut) {
      savedOut.textContent = `Zero-Brokerage Advantage: You save approx. ${formatINR(brokLow)} - ${formatINR(brokHigh)} directly vs traditional agents.`;
    }
    if (waCalcBtn) {
      const msg = encodeURIComponent(
        `Hi Vikash ji (Giridih Real Estate), looking for a property around INR ${lakhs} Lakhs (${downPct}% down payment). Please share matching zero-brokerage options & free site visit slots.`
      );
      waCalcBtn.href = `https://wa.me/916202253290?text=${msg}`;
    }
  }

  [budgetRange, downSel, tenureSel].forEach((el) => {
    if (el) el.addEventListener('input', updateCalculator);
    if (el) el.addEventListener('change', updateCalculator);
  });
  updateCalculator();

  // FAQ Accordions
  document.querySelectorAll('.faq-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      if (!item) return;
      const expanded = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    });
  });

  // Properties Page Filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const filterCards = document.querySelectorAll('[data-type]');
  if (filterBtns.length && filterCards.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const target = btn.dataset.filter;
        filterCards.forEach((card) => {
          const match = target === 'all' || card.dataset.type === target;
          card.style.display = match ? '' : 'none';
        });
      });
    });
  }

  // Contact / Free Site Visit Sanitized Form -> WhatsApp
  const tourForm = document.getElementById('greTourForm');
  let lastSubmit = 0;
  if (tourForm) {
    tourForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const trap = document.getElementById('fWebsite');
      if (trap && trap.value.trim() !== '') return;

      const now = Date.now();
      if (now - lastSubmit < 3000) return;
      lastSubmit = now;

      const consent = document.getElementById('fConsent');
      if (consent && !consent.checked) {
        consent.focus();
        return;
      }

      const name = cleanInput(document.getElementById('fName')?.value, 80) || 'Buyer';
      const area = cleanInput(document.getElementById('fArea')?.value, 80) || 'Giridih Town';
      const type = cleanInput(document.getElementById('fType')?.value, 60) || 'Flat / Apartment';
      const notes = cleanInput(document.getElementById('fNotes')?.value, 300) || 'Please share available verified listings and site visit timings.';

      const msg = encodeURIComponent(
        `Hi Vikash ji (Giridih Real Estate), I am ${name}. Interested in: ${type} around ${area}. Notes: ${notes}`
      );
      window.open(`https://wa.me/916202253290?text=${msg}`, '_blank', 'noopener,noreferrer');
    });
  }

  // Privacy Consent Notice
  const consentKey = 'gre_privacy_consent_v1';
  const banner = document.getElementById('cookieBanner');
  const acceptBtn = document.getElementById('cookieAccept');
  const resetBtn = document.getElementById('resetConsentBtn');

  try {
    if (banner && !localStorage.getItem(consentKey)) {
      banner.classList.add('show');
    }
    if (acceptBtn && banner) {
      acceptBtn.addEventListener('click', () => {
        localStorage.setItem(consentKey, 'accepted');
        banner.classList.remove('show');
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        localStorage.removeItem(consentKey);
        if (banner) banner.classList.add('show');
      });
    }
  } catch (_) {}
})();
