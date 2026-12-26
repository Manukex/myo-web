/* ==========================================================================
   Myo — Interactive Landing Page Logic V2 (Zero Dependencies)
   Bridges real WebGL 3D (studio3d.js) with graceful SVG fallback.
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

/* ---------- 3. Hero Interactive 3D Studio (WebGL + SVG Fallback) ---------- */
const GARMENT_META = {
  hoodie: {
    zones: ['body', 'sleeves', 'hood', 'pocket', 'trim'],
    zoneLabels: { body: 'Cuerpo', sleeves: 'Mangas', hood: 'Capucha', pocket: 'Bolsillo', trim: 'Puños' },
    markup: `
      <svg viewBox="0 0 240 240" aria-label="Hoodie multiparte">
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
      <svg viewBox="0 0 240 240" aria-label="Oversized multiparte">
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
      <svg viewBox="0 0 240 240" aria-label="Gorra multiparte">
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
      <svg viewBox="0 0 240 240" aria-label="Taza multiparte">
        <path data-zone="hood" class="zone-path" d="M168 88 C206 88, 206 156, 168 156" fill="none" stroke="#F1E4D1" stroke-width="14" stroke-linecap="round"/>
        <rect data-zone="body" class="zone-path" x="64" y="66" width="108" height="122" rx="16" stroke="rgba(255,255,255,0.24)" stroke-width="1.5"/>
        <ellipse data-zone="pocket" class="zone-path" cx="118" cy="68" rx="50" ry="12" stroke="rgba(255,255,255,0.24)" stroke-width="1.5"/>
        <text data-svg-stamp x="118" y="132" text-anchor="middle" fill="#F1E4D1" font-family="Space Grotesk, sans-serif" font-size="13" font-weight="700">MYO '26</text>
      </svg>`,
  },
};

const STAMP_SVG_TEXT = {
  myo26: "MYO '26",
  taller360: 'TALLER 360°',
  craftlab: 'CRAFT LAB',
  none: '',
};

function initPhoneStudio() {
  const tabs = document.querySelectorAll('.phone-tab');
  const panels = document.querySelectorAll('.phone-panel');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      tabs.forEach((t) => t.classList.toggle('active', t === tab));
      panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
    });
  });

  const stage = document.getElementById('garmentStage');
  const svgFallback = document.getElementById('svgFallback');
  const zoneLabel = document.getElementById('activeZoneLabel');
  const dragHint = document.getElementById('dragHint');
  const rotateBtn = document.getElementById('rotateBtn');
  const zonePillsWrap = document.getElementById('zonePills');

  const state = {
    garment: 'hoodie',
    zone: 'body',
    finish: 'matte',
    stamp: 'myo26',
    rotating: false,
    colors: {
      body: '#162661',
      sleeves: '#F1E4D1',
      hood: '#0369A1',
      pocket: '#F1E4D1',
      trim: '#09112E',
    },
  };

  function applySvgColors() {
    if (!svgFallback) return;
    svgFallback.querySelectorAll('.zone-path').forEach((el) => {
      const z = el.dataset.zone;
      if (el.tagName.toLowerCase() === 'path' && el.getAttribute('fill') === 'none') {
        el.setAttribute('stroke', state.colors[z] || '#F1E4D1');
      } else {
        el.setAttribute('fill', state.colors[z] || '#162661');
      }
    });
    const stampEl = svgFallback.querySelector('[data-svg-stamp]');
    if (stampEl) stampEl.textContent = STAMP_SVG_TEXT[state.stamp] || '';
  }

  function renderZonePills() {
    if (!zonePillsWrap) return;
    const def = GARMENT_META[state.garment];
    if (!def.zones.includes(state.zone)) state.zone = def.zones[0];
    zonePillsWrap.innerHTML = '';
    def.zones.forEach((z) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `mini-pill${state.zone === z ? ' active' : ''}`;
      btn.textContent = def.zoneLabels[z];
      btn.addEventListener('click', () => {
        state.zone = z;
        renderZonePills();
        if (zoneLabel) zoneLabel.textContent = `Zona: ${def.zoneLabels[z]}`;
      });
      zonePillsWrap.appendChild(btn);
    });
    if (zoneLabel) zoneLabel.textContent = `Zona: ${def.zoneLabels[state.zone]}`;
  }

  function renderSvgGarment() {
    if (!svgFallback) return;
    svgFallback.innerHTML = GARMENT_META[state.garment].markup;
    svgFallback.querySelectorAll('.zone-path').forEach((el) => {
      el.addEventListener('click', () => {
        state.zone = el.dataset.zone;
        renderZonePills();
      });
    });
    applySvgColors();
    renderZonePills();
  }

  window.addEventListener('myo3d:ready', () => {
    if (stage) stage.classList.add('webgl-ready');
    if (dragHint) dragHint.textContent = 'Arrastra para rotar 360°';
  });

  window.addEventListener('myo3d:fallback', () => {
    if (stage) stage.classList.remove('webgl-ready');
    if (dragHint) dragHint.textContent = 'Vista demo local (SVG)';
  });

  document.querySelectorAll('[data-garment]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.garment = btn.dataset.garment;
      document.querySelectorAll('[data-garment]').forEach((b) => b.classList.toggle('active', b === btn));
      renderSvgGarment();
      window.MyoWeb3D?.loadModel(state.garment);
    });
  });

  document.querySelectorAll('[data-finish]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.finish = btn.dataset.finish;
      document.querySelectorAll('[data-finish]').forEach((b) => b.classList.toggle('active', b === btn));
      if (stage) {
        stage.classList.remove('finish-matte', 'finish-gloss', 'finish-metallic');
        stage.classList.add(`finish-${state.finish}`);
      }
      window.MyoWeb3D?.setFinish(state.finish);
    });
  });

  document.querySelectorAll('[data-stamp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.stamp = btn.dataset.stamp;
      document.querySelectorAll('[data-stamp]').forEach((b) => b.classList.toggle('active', b === btn));
      applySvgColors();
      window.MyoWeb3D?.setStamp(state.stamp);
    });
  });

  document.querySelectorAll('[data-swatch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const hex = btn.dataset.swatch;
      state.colors[state.zone] = hex;
      document.querySelectorAll('[data-swatch]').forEach((b) => b.classList.toggle('active', b === btn));
      applySvgColors();
      window.MyoWeb3D?.setZoneColor(state.zone, hex);
    });
  });

  if (rotateBtn && stage) {
    rotateBtn.addEventListener('click', () => {
      state.rotating = !state.rotating;
      stage.classList.toggle('rotating', state.rotating);
      rotateBtn.classList.toggle('active', state.rotating);
      rotateBtn.textContent = state.rotating ? 'Detener 360°' : 'Rotar 360°';
      window.MyoWeb3D?.setAutoRotate(state.rotating);
    });
  }

  renderSvgGarment();

  // DTF Roll toggle
  const rollPieces = document.getElementById('rollPieces');
  const rollHeight = document.getElementById('rollHeight');
  const rollMeters = document.getElementById('rollMeters');
  const rollEff = document.getElementById('rollEff');

  function renderRoll(mode) {
    if (!rollPieces) return;
    const isAuto = mode === 'auto';
    const layout = isAuto
      ? [
          { t: '20×25', l: '6px', y: '8px', w: '88px', h: '76px', bg: '#162661' },
          { t: '20×25', l: '100px', y: '8px', w: '88px', h: '76px', bg: '#1f337d' },
          { t: '12×12', l: '194px', y: '8px', w: '66px', h: '36px', bg: '#0369a1' },
          { t: '12×12', l: '194px', y: '48px', w: '66px', h: '36px', bg: '#047857' },
          { t: '28×12', l: '6px', y: '90px', w: '132px', h: '40px', bg: '#7c3aed' },
          { t: '18×12', l: '144px', y: '90px', w: '116px', h: '40px', bg: '#b45309' },
        ]
      : [
          { t: '20×25', l: '8px', y: '8px', w: '88px', h: '76px', bg: '#162661' },
          { t: '20×25', l: '114px', y: '18px', w: '88px', h: '76px', bg: '#1f337d' },
          { t: '12×12', l: '20px', y: '96px', w: '66px', h: '36px', bg: '#0369a1' },
          { t: '12×12', l: '102px', y: '108px', w: '66px', h: '36px', bg: '#047857' },
          { t: '28×12', l: '180px', y: '102px', w: '86px', h: '40px', bg: '#7c3aed' },
          { t: '18×12', l: '8px', y: '136px', w: '86px', h: '30px', bg: '#b45309' },
        ];
    rollPieces.innerHTML = layout
      .map((p) => `<div class="dtf-piece" style="left:${p.l};top:${p.y};width:${p.w};height:${p.h};background:${p.bg}">${p.t}</div>`)
      .join('');
    if (rollHeight) rollHeight.textContent = isAuto ? '37.5 cm' : '49.2 cm';
    if (rollMeters) rollMeters.textContent = '0.50 m';
    if (rollEff) rollEff.textContent = isAuto ? '91%' : '74%';
  }

  document.querySelectorAll('[data-roll]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-roll]').forEach((b) => b.classList.toggle('active', b === btn));
      renderRoll(btn.dataset.roll);
    });
  });
  renderRoll('auto');

  // Worker ticket interactive stage stepper
  const stages = [
    { label: 'Por producir', cta: 'Empezar producción', color: '#0284c7' },
    { label: 'En proceso', cta: 'Marcar Listo', color: '#2563eb' },
    { label: 'Listo', cta: 'Confirmar Entrega', color: '#059669' },
    { label: 'Entregado ✓', cta: 'Reiniciar demo', color: '#4f46e5' },
  ];
  let stageIdx = 0;
  const stageBadge = document.getElementById('ticketStageBadge');
  const stageBtn = document.getElementById('ticketStageBtn');
  const ticketCard = document.getElementById('ticketCardDemo');

  if (stageBtn && stageBadge && ticketCard) {
    stageBtn.addEventListener('click', () => {
      stageIdx = (stageIdx + 1) % stages.length;
      const st = stages[stageIdx];
      stageBadge.textContent = st.label;
      stageBadge.style.background = `${st.color}22`;
      stageBadge.style.color = st.color;
      stageBtn.textContent = st.cta;
      ticketCard.style.borderLeftColor = st.color;
    });
  }
}

/* ---------- 4. Interactive 4-Step Workflow ---------- */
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

  steps.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      paused = true;
      activate(idx);
    });
  });

  if (section) {
    section.addEventListener('mouseenter', () => { paused = true; });
    section.addEventListener('mouseleave', () => { paused = false; });
  }

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReduced) {
    setInterval(() => {
      if (!paused) activate((active + 1) % steps.length);
    }, 5500);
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

  document.querySelectorAll('[data-open-pdf]').forEach((btn) => {
    btn.addEventListener('click', openModal);
  });
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });

  const boxes = modal.querySelectorAll('.qc-item input');
  const updateQc = () => {
    const done = Array.from(boxes).filter((b) => b.checked).length;
    const total = boxes.length;
    if (qcStatus) {
      qcStatus.textContent = done === total
        ? `✓ ${done}/${total} QC verificado — Listo para entrega`
        : `${done}/${total} QC verificado`;
      qcStatus.classList.toggle('done', done === total);
    }
  };
  boxes.forEach((b) => b.addEventListener('change', updateQc));
  updateQc();
}

/* ---------- 6. Quote & Margin Simulator ---------- */
function initSimulator() {
  const qtyEl = document.getElementById('simQty');
  const costEl = document.getElementById('simCost');
  const marginEl = document.getElementById('simMargin');
  const techBtns = document.querySelectorAll('[data-tech]');
  if (!qtyEl || !costEl || !marginEl) return;

  let tech = 'dtf';

  function update() {
    const qty = Number(qtyEl.value);
    const blankCost = Number(costEl.value);
    const margin = Number(marginEl.value);

    document.getElementById('simQtyVal').textContent = `${qty} prendas`;
    document.getElementById('simCostVal').textContent = `$${blankCost.toFixed(2)}`;
    document.getElementById('simMarginVal').textContent = `${margin}%`;

    const isDtf = tech === 'dtf';
    const dtfMeters = Math.max(0.5, Math.ceil((qty * 0.24) * 2) / 2);
    const printCost = isDtf ? dtfMeters * 14 : qty * 1.65;
    const totalCost = qty * blankCost + printCost;
    const profit = totalCost * (margin / 100);
    const totalPrice = totalCost + profit;
    const unitPrice = totalPrice / qty;

    document.getElementById('simProfit').textContent = `$${profit.toFixed(2)}`;
    document.getElementById('simInvest').textContent = `$${totalCost.toFixed(2)}`;
    document.getElementById('simUnit').textContent = `$${unitPrice.toFixed(2)}`;
    document.getElementById('simTotal').textContent = `$${totalPrice.toFixed(2)}`;
    document.getElementById('simRollLabel').textContent = isDtf ? 'Rollo DTF est.' : 'Hojas sublimación';
    document.getElementById('simRollVal').textContent = isDtf ? `${dtfMeters.toFixed(1)} m` : `${qty} hojas`;
  }

  techBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      tech = btn.dataset.tech;
      techBtns.forEach((b) => b.classList.toggle('active', b === btn));
      update();
    });
  });

  [qtyEl, costEl, marginEl].forEach((el) => el.addEventListener('input', update));
  update();
}

/* ---------- 7. Pricing Billing Toggle ---------- */
function initPricing() {
  const btns = document.querySelectorAll('[data-billing]');
  const priceEls = document.querySelectorAll('[data-monthly]');
  const savingEls = document.querySelectorAll('[data-save-annual]');
  const periodEls = document.querySelectorAll('[data-period]');

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.billing;
      btns.forEach((b) => b.classList.toggle('active', b === btn));
      priceEls.forEach((el) => {
        el.textContent = mode === 'annual' ? el.dataset.annual : el.dataset.monthly;
      });
      periodEls.forEach((el) => {
        el.textContent = mode === 'annual' ? '/año' : '/mes';
      });
      savingEls.forEach((el) => {
        el.textContent = mode === 'annual' ? el.dataset.saveAnnual : '';
      });
    });
  });
}

/* ---------- 8. FAQ Accordion ---------- */
function initFaq() {
  document.querySelectorAll('.faq-item').forEach((item) => {
    const q = item.querySelector('.faq-q');
    if (!q) return;
    q.addEventListener('click', () => {
      const willOpen = !item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach((other) => {
        other.classList.remove('open');
        const otherBtn = other.querySelector('.faq-q');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });
      item.classList.toggle('open', willOpen);
      q.setAttribute('aria-expanded', String(willOpen));
    });
  });
}

/* ---------- 9. Cursor Spotlight, Card Glow & Magnetic CTAs ---------- */
function initMotionEffects() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  if (prefersReduced || !finePointer) return;

  const spot = document.getElementById('cursorSpotlight');
  if (spot) {
    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let cx = tx;
    let cy = ty;
    window.addEventListener('mousemove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
      spot.classList.add('visible');
    }, { passive: true });
    document.addEventListener('mouseleave', () => spot.classList.remove('visible'));
    const loop = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      spot.style.left = `${cx}px`;
      spot.style.top = `${cy}px`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  document.querySelectorAll('.glow-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  document.querySelectorAll('.btn-magnetic').forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const r = btn.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.14;
      const dy = (e.clientY - (r.top + r.height / 2)) * 0.14;
      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
}

/* ---------- 10. Scroll Reveal & Metric Counters ---------- */
function initRevealAndCounters() {
  const reveals = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  reveals.forEach((el) => io.observe(el));

  const counters = document.querySelectorAll('[data-count]');
  const cio = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        const start = performance.now();
        const duration = 900;
        const tick = (now) => {
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = `${Math.round(target * eased)}${suffix}`;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        cio.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );
  counters.forEach((c) => cio.observe(c));
}

document.addEventListener('DOMContentLoaded', () => {
  hydrateContacts();
  initScrollChrome();
  initPhoneStudio();
  initWorkflow();
  initPdfModal();
  initSimulator();
  initPricing();
  initFaq();
  initMotionEffects();
  initRevealAndCounters();
});
