/* ==========================================================================
   Myo — Official Promotional Website Logic (V4)
   Non-interactive real-app showcase · Zero dependencies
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
      'Acceso Beta Cerrada — 1 año gratis de Myo Enterprise',
      'Hola equipo de Myo,\n\nQuiero unirme a la Beta cerrada en Android y aplicar al año gratis de Myo Enterprise.\nNombre del taller: \nCorreo de Google Play: \n'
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

/* ---------- 3. Non-Interactive Hero Real-Screen Showcase Reel ---------- */
function initHeroShowcase() {
  const phone = document.getElementById('heroShowcase');
  const slides = Array.from(document.querySelectorAll('.showcase-slide'));
  const dots = Array.from(document.querySelectorAll('.reel-dot'));
  const captionText = document.getElementById('showcaseCaptionText');
  const progressFill = document.getElementById('showcaseProgressFill');
  if (!slides.length) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;
  let current = 0;
  let timer = null;

  const restartProgress = () => {
    if (!progressFill || prefersReduced) return;
    progressFill.classList.remove('running');
    void progressFill.offsetWidth;
    progressFill.classList.add('running');
  };

  const showSlide = (idx) => {
    current = idx % slides.length;
    slides.forEach((s, i) => s.classList.toggle('active', i === current));
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
    if (captionText) captionText.textContent = slides[current].dataset.caption || '';
    restartProgress();
  };

  const startLoop = () => {
    if (prefersReduced || timer) return;
    restartProgress();
    timer = setInterval(() => showSlide(current + 1), 4500);
  };

  const stopLoop = () => {
    clearInterval(timer);
    timer = null;
    if (progressFill) progressFill.classList.remove('running');
  };

  showSlide(0);
  startLoop();

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopLoop();
    else startLoop();
  });

  // Gentle 3D tilt on desktop hover
  if (phone && !prefersReduced && isFinePointer) {
    const host = phone.parentElement || phone;
    host.addEventListener('mousemove', (e) => {
      const r = host.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      phone.style.setProperty('--ry', `${(nx * 10).toFixed(2)}deg`);
      phone.style.setProperty('--rx', `${(-ny * 8).toFixed(2)}deg`);
    });
    host.addEventListener('mouseleave', () => {
      phone.style.setProperty('--ry', '0deg');
      phone.style.setProperty('--rx', '0deg');
    });
  }
}

/* ---------- 4. Pricing Toggle ---------- */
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

/* ---------- 5. FAQ Accordion ---------- */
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

/* ---------- 6. Cursor Spotlight, Card Glow & Magnetic CTAs ---------- */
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

/* ---------- 7. Scroll Reveal & Counters ---------- */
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

/* ---------- 8. 21-Model 3D Catalog Filter ---------- */
function initCatalogFilter() {
  const btns = document.querySelectorAll('[data-cat-filter]');
  const cards = document.querySelectorAll('.model-card');
  if (!btns.length || !cards.length) return;
  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.catFilter;
      btns.forEach((b) => b.classList.toggle('active', b === btn));
      cards.forEach((card) => {
        const show = f === 'all' || card.dataset.tier === f || card.dataset.group === f;
        card.classList.toggle('hidden', !show);
      });
    });
  });
}

/* ---------- 9. Promotional Video Overlay ---------- */
function initPromoVideo() {
  const video = document.getElementById('promoVideo');
  const overlay = document.getElementById('videoPlayOverlay');
  if (!video || !overlay) return;
  overlay.addEventListener('click', () => {
    video.play().catch(() => {});
  });
  video.addEventListener('play', () => overlay.classList.add('hidden'));
  video.addEventListener('ended', () => overlay.classList.remove('hidden'));
}

document.addEventListener('DOMContentLoaded', () => {
  hydrateContacts();
  initScrollChrome();
  initHeroShowcase();
  initPromoVideo();
  initCatalogFilter();
  initPricing();
  initFaq();
  initMotionEffects();
  initRevealAndCounters();
});
