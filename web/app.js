/* ==========================================================================
   Myo — Authentic Interactive App Demo & Landing Logic (V3)
   Zero dependencies · Single centralized contact constant
   ========================================================================== */

const MYO_CONFIG = {
  contactEmail: 'manuelmdesing@gmail.com',
  playStoreUrl: '', // Listo para completar al publicar en Google Play
};

function buildMailto(subject, body) {
  return `mailto:${MYO_CONFIG.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.remove('show'), 2600);
}

/* ---------- 1. Hydrate centralized contact links ---------- */
function hydrateContacts() {
  document.querySelectorAll('[data-email-text]').forEach((el) => {
    el.textContent = MYO_CONFIG.contactEmail;
  });
  document.querySelectorAll('[data-mailto="beta"]').forEach((el) => {
    el.href = buildMailto(
      'Acceso Beta Cerrada — Myo',
      'Hola equipo de Myo,\n\nQuiero unirme a la prueba cerrada en Google Play.\nNombre del taller: \nCorreo de Google Play: \n'
    );
  });
  document.querySelectorAll('[data-mailto="enterprise"]').forEach((el) => {
    el.href = buildMailto(
      'Ampliación de cupo Myo Enterprise',
      'Hola equipo de Myo,\n\nDeseo solicitar información o ampliación de cupo para Myo Enterprise.\nNombre del taller: \nCantidad de trabajadores: \n'
    );
  });
  document.querySelectorAll('[data-mailto="contact"]').forEach((el) => {
    el.href = buildMailto('Contacto — Myo', 'Hola Manuel,\n\n');
  });
  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(MYO_CONFIG.contactEmail)
          .then(() => showToast(`Correo copiado: ${MYO_CONFIG.contactEmail}`))
          .catch(() => showToast(MYO_CONFIG.contactEmail));
      } else {
        showToast(MYO_CONFIG.contactEmail);
      }
    });
  });
}

/* ---------- 2. Navbar, Scroll Progress & Back-to-Top ---------- */
function initScrollChrome() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const progress = document.getElementById('scrollProgress');
  const backTop = document.getElementById('backToTop');

  const onScroll = () => {
    const y = window.scrollY;
    if (navbar) navbar.classList.toggle('scrolled', y > 18);
    if (backTop) backTop.classList.toggle('show', y > 520);
    document.documentElement.style.setProperty('--scroll-y', `${y}px`);
    if (progress) {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      progress.style.width = `${Math.min(100, (y / max) * 100)}%`;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (backTop) {
    backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const open = mobileMenu.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', String(open));
    });
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });
  }
}

/* ---------- 3. Authentic 5-Tab Myo Phone Demo ---------- */
const GARMENT_META = {
  hoodie: {
    zones: ['body', 'sleeves', 'hood', 'pocket', 'trim'],
    zoneLabels: { body: 'Cuerpo', sleeves: 'Mangas', hood: 'Capucha', pocket: 'Bolsillo', trim: 'Puños' },
    markup: `
      <svg viewBox="0 0 240 240" aria-label="Hoodie">
        <path data-zone="sleeves" class="zone-path" d="M68 68 L34 94 L20 158 L46 164 L64 114 L68 184 Z" stroke="rgba(255,255,255,0.2)" stroke-width="1.5"/>
        <path data-zone="sleeves" class="zone-path" d="M172 68 L206 94 L220 158 L194 164 L176 114 L172 184 Z" stroke="rgba(255,255,255,0.2)" stroke-width="1.5"/>
        <path data-zone="body" class="zone-path" d="M68 66 L172 66 L178 198 L62 198 Z" stroke="rgba(255,255,255,0.22)" stroke-width="1.5"/>
        <path data-zone="hood" class="zone-path" d="M84 68 C82 32, 158 32, 156 68 Q120 92 84 68 Z" stroke="rgba(255,255,255,0.24)" stroke-width="1.5"/>
        <path data-zone="pocket" class="zone-path" d="M86 142 L154 142 L162 178 L78 178 Z" stroke="rgba(255,255,255,0.24)" stroke-width="1.5"/>
        <rect data-zone="trim" class="zone-path" x="62" y="188" width="116" height="10" rx="3"/>
        <text data-svg-stamp x="120" y="122" text-anchor="middle" fill="#F1E4D1" font-family="Space Grotesk, sans-serif" font-size="14" font-weight="700">MYO '26</text>
      </svg>`,
  },
  oversized: {
    zones: ['body', 'sleeves', 'hood'],
    zoneLabels: { body: 'Cuerpo', sleeves: 'Mangas', hood: 'Cuello' },
    markup: `
      <svg viewBox="0 0 240 240" aria-label="Oversized">
        <path data-zone="sleeves" class="zone-path" d="M62 66 L22 104 L42 132 L68 110 Z" stroke="rgba(255,255,255,0.2)" stroke-width="1.5"/>
        <path data-zone="sleeves" class="zone-path" d="M178 66 L218 104 L198 132 L172 110 Z" stroke="rgba(255,255,255,0.2)" stroke-width="1.5"/>
        <path data-zone="body" class="zone-path" d="M62 62 L178 62 L186 202 L54 202 Z" stroke="rgba(255,255,255,0.22)" stroke-width="1.5"/>
        <path data-zone="hood" class="zone-path" d="M90 62 Q120 84 150 62 Q120 50 90 62 Z" stroke="rgba(255,255,255,0.25)" stroke-width="1.5"/>
        <text data-svg-stamp x="120" y="128" text-anchor="middle" fill="#F1E4D1" font-family="Space Grotesk, sans-serif" font-size="14" font-weight="700">MYO '26</text>
      </svg>`,
  },
  cap: {
    zones: ['body', 'pocket', 'trim'],
    zoneLabels: { body: 'Corona', pocket: 'Visera', trim: 'Botón' },
    markup: `
      <svg viewBox="0 0 240 240" aria-label="Gorra">
        <path data-zone="body" class="zone-path" d="M44 134 C44 74, 196 74, 196 134 Z" stroke="rgba(255,255,255,0.24)" stroke-width="1.5"/>
        <path data-zone="pocket" class="zone-path" d="M36 134 Q120 122 204 134 Q212 162 120 166 Q28 162 36 134 Z" stroke="rgba(255,255,255,0.24)" stroke-width="1.5"/>
        <circle data-zone="trim" class="zone-path" cx="120" cy="88" r="6"/>
        <text data-svg-stamp x="120" y="120" text-anchor="middle" fill="#F1E4D1" font-family="Space Grotesk, sans-serif" font-size="11" font-weight="700">MYO '26</text>
      </svg>`,
  },
  mug: {
    zones: ['body', 'hood', 'pocket'],
    zoneLabels: { body: 'Exterior', hood: 'Asa', pocket: 'Interior' },
    markup: `
      <svg viewBox="0 0 240 240" aria-label="Taza">
        <path data-zone="hood" class="zone-path" d="M168 88 C206 88, 206 156, 168 156" fill="none" stroke="#F1E4D1" stroke-width="14" stroke-linecap="round"/>
        <rect data-zone="body" class="zone-path" x="64" y="66" width="108" height="122" rx="16" stroke="rgba(255,255,255,0.24)" stroke-width="1.5"/>
        <ellipse data-zone="pocket" class="zone-path" cx="118" cy="68" rx="50" ry="12" stroke="rgba(255,255,255,0.24)" stroke-width="1.5"/>
        <text data-svg-stamp x="118" y="132" text-anchor="middle" fill="#F1E4D1" font-family="Space Grotesk, sans-serif" font-size="13" font-weight="700">MYO '26</text>
      </svg>`,
  },
};

const STAMP_TEXT = { myo26: "MYO '26", taller360: 'TALLER 360°', craftlab: 'CRAFT LAB', none: '' };
const TAB_TITLES = ['COTIZAR', 'MOCKUPS', 'INICIO', 'HISTORIAL', 'AJUSTES'];

function initMyoAppDemo() {
  const tabBtns = Array.from(document.querySelectorAll('.myo-tab-btn'));
  const views = Array.from(document.querySelectorAll('.app-view'));
  const cmdTitle = document.getElementById('myoCmdTitle');
  const squircle = document.getElementById('orbitalSquircle');
  const navCream = document.querySelector('.myo-nav-cream');
  const crmOverlay = document.getElementById('crmOverlay');

  let activeIdx = 2; // Starts on INICIO like real Myo

  function positionSquircle(idx) {
    if (!squircle || !navCream) return;
    const innerW = navCream.clientWidth - 16;
    const slotW = innerW / 5;
    const offset = (slotW - 48) / 2;
    squircle.style.transform = `translateX(${idx * slotW + offset}px)`;
  }

  function goToTab(idx) {
    activeIdx = idx;
    if (crmOverlay) crmOverlay.classList.remove('open');
    tabBtns.forEach((b, i) => b.classList.toggle('active', i === idx));
    views.forEach((v, i) => v.classList.toggle('active', i === idx));
    if (cmdTitle) cmdTitle.textContent = TAB_TITLES[idx] || 'INICIO';
    positionSquircle(idx);
    if (idx === 1) {
      requestAnimationFrame(() => window.MyoWeb3D?.resize?.());
    }
  }

  tabBtns.forEach((btn, idx) => btn.addEventListener('click', () => goToTab(idx)));
  document.querySelectorAll('[data-jump-tab]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const target = Number(el.dataset.jumpTab);
      goToTab(target);
      const phone = document.getElementById('phoneFrame');
      if (phone) phone.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  window.addEventListener('resize', () => positionSquircle(activeIdx));
  setTimeout(() => goToTab(2), 40);

  // --- Typewriter slogan in Inicio ---
  const sloganEl = document.getElementById('dashSlogan');
  if (sloganEl) {
    const slogan = 'Haz tu propia marca';
    let pos = slogan.length;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduced) {
      setInterval(() => {
        pos = pos >= slogan.length ? 1 : pos + 1;
        sloganEl.textContent = slogan.slice(0, pos);
      }, 260);
    }
  }

  // --- Balance Card live toggles ---
  const balModes = [
    { key: 'profit', label: 'GANANCIAS NETAS', usd: 486.5 },
    { key: 'revenue', label: 'FACTURACIÓN TOTAL', usd: 1306.5 },
    { key: 'pending', label: 'POR COBRAR', usd: 185.0 },
  ];
  const currencies = [
    { code: 'USD', btn: '$ USD', sym: '$', rate: 1 },
    { code: 'BS', btn: 'Bs BS', sym: 'Bs ', rate: 62 },
    { code: 'EUR', btn: '€ EUR', sym: '€', rate: 0.92 },
  ];
  let balIdx = 0;
  let currIdx = 0;
  let hiddenMoney = false;
  let rateMode = 'USD';

  const balLabel = document.getElementById('balLabelText');
  const balAmount = document.getElementById('balAmountBtn');
  const balSecVal = document.getElementById('balSecVal');
  const currBtn = document.getElementById('currToggleBtn');
  const privacyBtn = document.getElementById('privacyToggleBtn');
  const rateBtn = document.getElementById('rateToggleBtn');
  const rateSym = document.getElementById('rateSym');
  const rateKicker = document.getElementById('rateKicker');
  const rateVal = document.getElementById('rateVal');

  function formatMoney(usd) {
    const c = currencies[currIdx];
    const v = usd * c.rate;
    return `${c.sym}${v.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  function renderBalance() {
    const mode = balModes[balIdx];
    if (balLabel) balLabel.textContent = mode.label;
    if (balAmount) balAmount.textContent = hiddenMoney ? '••••••' : formatMoney(mode.usd);
    if (balSecVal) balSecVal.textContent = hiddenMoney ? '•••••' : formatMoney(820);
    if (currBtn) currBtn.textContent = currencies[currIdx].btn;
    if (privacyBtn) {
      privacyBtn.classList.toggle('hidden', hiddenMoney);
      privacyBtn.textContent = hiddenMoney ? 'OCULTO' : 'VISIBLE';
    }
  }

  const cycleBal = () => { balIdx = (balIdx + 1) % balModes.length; renderBalance(); };
  document.getElementById('balModeBtn')?.addEventListener('click', cycleBal);
  balAmount?.addEventListener('click', cycleBal);
  currBtn?.addEventListener('click', () => { currIdx = (currIdx + 1) % currencies.length; renderBalance(); });
  privacyBtn?.addEventListener('click', () => { hiddenMoney = !hiddenMoney; renderBalance(); });
  rateBtn?.addEventListener('click', () => {
    rateMode = rateMode === 'USD' ? 'EUR' : 'USD';
    if (rateSym) rateSym.textContent = rateMode === 'USD' ? '$' : '€';
    if (rateKicker) rateKicker.textContent = rateMode === 'USD' ? 'Tasa Dólar (USD)' : 'Tasa Euro (EUR)';
    if (rateVal) rateVal.textContent = rateMode === 'USD' ? '$1 = 62 Bs' : '€1 = 67 Bs';
  });
  renderBalance();

  // --- CRM mini overlay ---
  document.getElementById('openCrmDemo')?.addEventListener('click', () => crmOverlay?.classList.add('open'));
  document.getElementById('closeCrmDemo')?.addEventListener('click', () => crmOverlay?.classList.remove('open'));

  // --- Cotizar tab (reduced demo) ---
  const pqQty = document.getElementById('pqQty');
  let pqGarmentCost = 14;
  let pqTech = 'dtf';
  const updatePhoneQuote = () => {
    const qty = Number(pqQty?.value || 20);
    const printCost = pqTech === 'dtf' ? Math.max(0.5, Math.ceil(qty * 0.24 * 2) / 2) * 14 : qty * 1.65;
    const invest = qty * pqGarmentCost + printCost;
    const profit = invest * 0.5;
    const unit = (invest + profit) / qty;
    const qtyText = document.getElementById('pqQtyVal');
    const profText = document.getElementById('pqProfit');
    const unitText = document.getElementById('pqUnit');
    const rollText = document.getElementById('pqRoll');
    if (qtyText) qtyText.textContent = `${qty} und.`;
    if (profText) profText.textContent = `$${profit.toFixed(0)}`;
    if (unitText) unitText.textContent = `$${unit.toFixed(2)}`;
    if (rollText) rollText.textContent = pqTech === 'dtf' ? `${(Math.max(0.5, Math.ceil(qty * 0.24 * 2) / 2)).toFixed(1)} m` : `${qty} hojas`;
  };
  document.querySelectorAll('[data-pq-garment]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('[data-pq-garment]').forEach((x) => x.classList.toggle('active', x === b));
      pqGarmentCost = Number(b.dataset.pqGarment);
      updatePhoneQuote();
    });
  });
  document.querySelectorAll('[data-pq-tech]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('[data-pq-tech]').forEach((x) => x.classList.toggle('active', x === b));
      pqTech = b.dataset.pqTech;
      updatePhoneQuote();
    });
  });
  pqQty?.addEventListener('input', updatePhoneQuote);
  updatePhoneQuote();

  // --- Historial tab interactive stages ---
  const stageCycle = [
    { label: 'Por producir', color: '#0284c7' },
    { label: 'En proceso', color: '#2563eb' },
    { label: 'Listo', color: '#059669' },
    { label: 'Entregado ✓', color: '#4f46e5' },
  ];
  document.querySelectorAll('.stage-pill-btn').forEach((btn) => {
    let idx = Number(btn.dataset.stageIdx || 0);
    const apply = () => {
      const s = stageCycle[idx];
      btn.textContent = s.label;
      btn.style.background = s.color;
      const card = btn.closest('.phone-order-card');
      if (card) card.style.borderLeftColor = s.color;
    };
    apply();
    btn.addEventListener('click', () => {
      idx = (idx + 1) % stageCycle.length;
      apply();
    });
  });

  // --- Mockups 3D tab (real GLB + SVG fallback) ---
  const stage = document.getElementById('garmentStage');
  const svgFallback = document.getElementById('svgFallback');
  const zoneLabel = document.getElementById('activeZoneLabel');
  const dragHint = document.getElementById('dragHint');
  const rotateBtn = document.getElementById('rotateBtn');
  const zonePillsWrap = document.getElementById('zonePills');

  const gState = {
    garment: 'hoodie',
    zone: 'body',
    finish: 'matte',
    stamp: 'myo26',
    rotating: false,
    colors: { body: '#162661', sleeves: '#F1E4D1', hood: '#0369A1', pocket: '#F1E4D1', trim: '#09112E' },
  };

  function applySvgColors() {
    if (!svgFallback) return;
    svgFallback.querySelectorAll('.zone-path').forEach((el) => {
      const z = el.dataset.zone;
      if (el.tagName.toLowerCase() === 'path' && el.getAttribute('fill') === 'none') {
        el.setAttribute('stroke', gState.colors[z] || '#F1E4D1');
      } else {
        el.setAttribute('fill', gState.colors[z] || '#162661');
      }
    });
    const stampEl = svgFallback.querySelector('[data-svg-stamp]');
    if (stampEl) stampEl.textContent = STAMP_TEXT[gState.stamp] || '';
  }

  function renderZonePills() {
    if (!zonePillsWrap) return;
    const def = GARMENT_META[gState.garment];
    if (!def.zones.includes(gState.zone)) gState.zone = def.zones[0];
    zonePillsWrap.innerHTML = '';
    def.zones.forEach((z) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `mini-pill${gState.zone === z ? ' active' : ''}`;
      b.textContent = def.zoneLabels[z];
      b.addEventListener('click', () => {
        gState.zone = z;
        renderZonePills();
      });
      zonePillsWrap.appendChild(b);
    });
    if (zoneLabel) zoneLabel.textContent = `Zona: ${def.zoneLabels[gState.zone]}`;
  }

  function renderSvgGarment() {
    if (!svgFallback) return;
    svgFallback.innerHTML = GARMENT_META[gState.garment].markup;
    applySvgColors();
    renderZonePills();
  }

  window.addEventListener('myo3d:ready', () => {
    stage?.classList.add('webgl-ready');
    if (dragHint) dragHint.textContent = 'Arrastra para rotar';
  });
  window.addEventListener('myo3d:fallback', () => {
    stage?.classList.remove('webgl-ready');
    if (dragHint) dragHint.textContent = 'Vista demo';
  });

  document.querySelectorAll('[data-garment]').forEach((btn) => {
    btn.addEventListener('click', () => {
      gState.garment = btn.dataset.garment;
      document.querySelectorAll('[data-garment]').forEach((b) => b.classList.toggle('active', b === btn));
      renderSvgGarment();
      window.MyoWeb3D?.loadModel(gState.garment);
    });
  });
  document.querySelectorAll('[data-finish]').forEach((btn) => {
    btn.addEventListener('click', () => {
      gState.finish = btn.dataset.finish;
      document.querySelectorAll('[data-finish]').forEach((b) => b.classList.toggle('active', b === btn));
      stage?.classList.remove('finish-matte', 'finish-gloss', 'finish-metallic');
      stage?.classList.add(`finish-${gState.finish}`);
      window.MyoWeb3D?.setFinish(gState.finish);
    });
  });
  document.querySelectorAll('[data-stamp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      gState.stamp = btn.dataset.stamp;
      document.querySelectorAll('[data-stamp]').forEach((b) => b.classList.toggle('active', b === btn));
      applySvgColors();
      window.MyoWeb3D?.setStamp(gState.stamp);
    });
  });
  document.querySelectorAll('[data-swatch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const hex = btn.dataset.swatch;
      gState.colors[gState.zone] = hex;
      document.querySelectorAll('[data-swatch]').forEach((b) => b.classList.toggle('active', b === btn));
      applySvgColors();
      window.MyoWeb3D?.setZoneColor(gState.zone, hex);
    });
  });
  rotateBtn?.addEventListener('click', () => {
    gState.rotating = !gState.rotating;
    stage?.classList.toggle('rotating', gState.rotating);
    rotateBtn.classList.toggle('active', gState.rotating);
    rotateBtn.textContent = gState.rotating ? 'Detener' : 'Rotar 360°';
    window.MyoWeb3D?.setAutoRotate(gState.rotating);
  });

  renderSvgGarment();
}

/* ---------- 4. 4-Step Interactive Workflow ---------- */
function initWorkflow() {
  const steps = Array.from(document.querySelectorAll('.wf-step'));
  const panels = Array.from(document.querySelectorAll('.wf-panel'));
  const section = document.getElementById('flujo');
  if (!steps.length || !panels.length) return;
  let active = 0;
  let paused = false;
  const activate = (idx) => {
    active = idx;
    steps.forEach((s, i) => s.classList.toggle('active', i === idx));
    panels.forEach((p, i) => p.classList.toggle('active', i === idx));
  };
  steps.forEach((b, i) => b.addEventListener('click', () => { paused = true; activate(i); }));
  section?.addEventListener('mouseenter', () => { paused = true; });
  section?.addEventListener('mouseleave', () => { paused = false; });
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setInterval(() => { if (!paused) activate((active + 1) % steps.length); }, 5500);
  }
}

/* ---------- 5. Interactive Orden de Trabajo PDF Modal ---------- */
function initPdfModal() {
  const modal = document.getElementById('pdfModal');
  const closeBtn = document.getElementById('pdfClose');
  const qcStatus = document.getElementById('qcStatus');
  if (!modal) return;
  const openModal = () => modal.classList.add('open');
  const closeModal = () => modal.classList.remove('open');
  document.querySelectorAll('[data-open-pdf]').forEach((b) => b.addEventListener('click', openModal));
  closeBtn?.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.classList.contains('open')) closeModal(); });
  const boxes = modal.querySelectorAll('.qc-item input');
  const updateQc = () => {
    const done = Array.from(boxes).filter((b) => b.checked).length;
    if (qcStatus) {
      qcStatus.textContent = done === boxes.length
        ? `✓ ${done}/${boxes.length} revisado — Listo para entregar`
        : `${done}/${boxes.length} revisado`;
      qcStatus.classList.toggle('done', done === boxes.length);
    }
  };
  boxes.forEach((b) => b.addEventListener('change', updateQc));
  updateQc();
}

/* ---------- 6. Pricing Toggle ---------- */
function initPricing() {
  const btns = document.querySelectorAll('[data-billing]');
  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.billing;
      btns.forEach((b) => b.classList.toggle('active', b === btn));
      document.querySelectorAll('[data-monthly]').forEach((el) => {
        el.textContent = mode === 'annual' ? el.dataset.annual : el.dataset.monthly;
      });
      document.querySelectorAll('[data-period]').forEach((el) => {
        el.textContent = mode === 'annual' ? '/año' : '/mes';
      });
      document.querySelectorAll('[data-save-annual]').forEach((el) => {
        el.textContent = mode === 'annual' ? el.dataset.saveAnnual : '';
      });
    });
  });
}

/* ---------- 7. FAQ Accordion ---------- */
function initFaq() {
  document.querySelectorAll('.faq-item').forEach((item) => {
    const q = item.querySelector('.faq-q');
    q?.addEventListener('click', () => {
      const willOpen = !item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach((o) => {
        o.classList.remove('open');
        o.querySelector('.faq-q')?.setAttribute('aria-expanded', 'false');
      });
      item.classList.toggle('open', willOpen);
      q.setAttribute('aria-expanded', String(willOpen));
    });
  });
}

/* ---------- 8. Cursor Spotlight, Card Glow & Magnetic CTAs ---------- */
function initMotionEffects() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.matchMedia('(pointer: fine)').matches) return;
  const spot = document.getElementById('cursorSpotlight');
  if (spot) {
    let tx = window.innerWidth / 2, ty = window.innerHeight / 2, cx = tx, cy = ty;
    window.addEventListener('mousemove', (e) => { tx = e.clientX; ty = e.clientY; spot.classList.add('visible'); }, { passive: true });
    document.addEventListener('mouseleave', () => spot.classList.remove('visible'));
    const tick = () => {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      spot.style.left = `${cx}px`; spot.style.top = `${cy}px`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  document.querySelectorAll('.glow-card').forEach((c) => {
    c.addEventListener('mousemove', (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', `${e.clientX - r.left}px`);
      c.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
  document.querySelectorAll('.btn-magnetic').forEach((b) => {
    b.addEventListener('mousemove', (e) => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - (r.left + r.width / 2)) * 0.14}px, ${(e.clientY - (r.top + r.height / 2)) * 0.14}px)`;
    });
    b.addEventListener('mouseleave', () => { b.style.transform = ''; });
  });
}

/* ---------- 9. Scroll Reveal & Counters ---------- */
function initRevealAndCounters() {
  const reveals = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  reveals.forEach((el) => io.observe(el));

  const cio = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target, target = Number(el.dataset.count), suffix = el.dataset.suffix || '', start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - start) / 900);
        el.textContent = `${Math.round(target * (1 - Math.pow(1 - p, 3)))}${suffix}`;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      cio.unobserve(el);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('[data-count]').forEach((c) => cio.observe(c));
}

document.addEventListener('DOMContentLoaded', () => {
  hydrateContacts();
  initScrollChrome();
  initMyoAppDemo();
  initWorkflow();
  initPdfModal();
  initPricing();
  initFaq();
  initMotionEffects();
  initRevealAndCounters();
});
