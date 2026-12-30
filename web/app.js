/* ==========================================================================
   Myo — Flagship Promotional Website Logic (Zero dependencies)
   ========================================================================== */

const MYO_CONFIG = {
  contactEmail: 'myoappve@gmail.com',
  instagramUrl: 'https://www.instagram.com/myoappve/',
  // URL /exec de Google Apps Script conectada al Sheet de myoappve@gmail.com
  betaScriptUrl: 'https://script.google.com/macros/s/AKfycbyEg1KcrTxngamPYdX1xj_EVRsMd15ZCa17s_evEzDSPliYptCVj1R3l8Cfc_c0XX72dA/exec',
};
window.MYO_CONFIG = MYO_CONFIG;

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

function hydrateContacts() {
  document.querySelectorAll('[data-email-text]').forEach((el) => {
    el.textContent = MYO_CONFIG.contactEmail;
  });
  document.querySelectorAll('[data-mailto="beta"]').forEach((el) => {
    el.href = buildMailto(
      'Acceso Beta Cerrada — 1 año gratis de Myo Enterprise',
      'Hola equipo de Myo,\n\nQuiero anotarme en la lista de la Beta cerrada en Android (por orden de llegada) y aplicar al año gratis de Myo Enterprise.\n\nNombre y usuario de Instagram: \nCorreo Gmail de Google Play: \n¿Qué estampas en tu taller?: \n'
    );
  });
  document.querySelectorAll('[data-mailto="contact"]').forEach((el) => {
    el.href = buildMailto('Contacto — Myo', 'Hola Manuel,\n\n');
  });
  document.querySelectorAll('[data-instagram-link]').forEach((el) => {
    el.href = MYO_CONFIG.instagramUrl;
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

function initScrollChrome() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const progress = document.getElementById('scrollProgress');
  const backTop = document.getElementById('backToTop');

  const onScroll = () => {
    const y = window.scrollY;
    if (navbar) navbar.classList.toggle('scrolled', y > 20);
    if (backTop) backTop.classList.toggle('show', y > 520);
    if (progress) {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      progress.style.width = `${Math.min(100, (y / max) * 100)}%`;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  backTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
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

function initHeroReel() {
  const slides = Array.from(document.querySelectorAll('.reel-slide'));
  const barFill = document.getElementById('reelBarFill');
  if (slides.length) {
    let idx = 0;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const restart = () => {
      if (!barFill || prefersReduced) return;
      barFill.classList.remove('running');
      void barFill.offsetWidth;
      barFill.classList.add('running');
    };
    const show = (n) => {
      idx = n % slides.length;
      slides.forEach((s, i) => s.classList.toggle('active', i === idx));
      restart();
    };
    show(0);
    if (!prefersReduced) setInterval(() => show(idx + 1), 4000);
  }

  // Subtle pointer 3D tilt on desktop phones
  if (!window.matchMedia('(pointer: fine)').matches) return;
  document.querySelectorAll('.phone-3d').forEach((phone) => {
    const host = phone.parentElement || phone;
    host.addEventListener('mousemove', (e) => {
      const r = host.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      phone.style.setProperty('--ry', `${(nx * 11).toFixed(2)}deg`);
      phone.style.setProperty('--rx', `${(-ny * 8).toFixed(2)}deg`);
    });
    host.addEventListener('mouseleave', () => {
      phone.style.setProperty('--ry', '');
      phone.style.setProperty('--rx', '');
    });
  });
}

function initPromoVideo() {
  const video = document.getElementById('promoVideo');
  const overlay = document.getElementById('videoPlayOverlay');
  if (!video || !overlay) return;
  overlay.addEventListener('click', () => video.play().catch(() => {}));
  video.addEventListener('play', () => overlay.classList.add('hidden'));
  video.addEventListener('ended', () => overlay.classList.remove('hidden'));
}

function initCatalogFilter() {
  const tabs = document.querySelectorAll('[data-cat-filter]');
  const cards = document.querySelectorAll('.model-card');
  if (!tabs.length || !cards.length) return;
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const f = tab.dataset.catFilter;
      tabs.forEach((t) => t.classList.toggle('active', t === tab));
      cards.forEach((card) => {
        const show = f === 'all' || card.dataset.tier === f || card.dataset.group === f;
        card.classList.toggle('hidden', !show);
      });
    });
  });
}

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

function initRevealAndCounters() {
  const reveals = document.querySelectorAll('.reveal');
  const marginBar = document.getElementById('marginBarFill');
  if (!('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-visible'));
    marginBar?.classList.add('active');
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-visible');
      if (e.target.querySelector('#marginBarFill')) marginBar?.classList.add('active');
      io.unobserve(e.target);
    });
  }, { threshold: 0.12 });
  reveals.forEach((el) => io.observe(el));

  const cio = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = Number(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - start) / 900);
        el.textContent = `${Math.round(target * (1 - Math.pow(1 - p, 3)))}${suffix}`;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      cio.unobserve(el);
    });
  }, { threshold: 0.45 });
  document.querySelectorAll('[data-count]').forEach((c) => cio.observe(c));
}

function initBetaForm() {
  const form = document.getElementById('betaForm');
  const feedback = document.getElementById('betaFeedback');
  const submitBtn = document.getElementById('betaSubmitBtn');
  if (!form || !feedback || !submitBtn) return;

  const setFeedback = (msg, kind) => {
    feedback.textContent = msg;
    feedback.className = `beta-feedback show ${kind || ''}`;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = form.betaName.value.trim();
    const contact = form.betaContact.value.trim();
    const email = form.betaEmail.value.trim().toLowerCase();
    const technique = form.betaTechnique.value;
    const acceptedRules = form.betaRules.checked;
    const website = form.betaWebsite ? form.betaWebsite.value : '';

    if (!name || !contact || !email || !acceptedRules) {
      setFeedback('Completa todos los campos y acepta las reglas de la Beta cerrada', 'error');
      return;
    }
    if (!email.endsWith('@gmail.com')) {
      setFeedback('Google Play exige un correo @gmail.com para enviarte la invitación de prueba cerrada', 'error');
      return;
    }

    if (!MYO_CONFIG.betaScriptUrl) {
      const body = `Hola equipo de Myo,\n\nQuiero anotarme en la lista de la Beta cerrada en Android (por orden de llegada).\n\nNombre / Taller: ${name}\nInstagram o WhatsApp: ${contact}\nCorreo Gmail Google Play: ${email}\nTécnica principal: ${technique}\nAcepto las reglas de 20 cupos y turno de 24h: Sí\n`;
      window.location.href = buildMailto('Acceso Beta Cerrada — 1 año gratis de Myo Enterprise', body);
      setFeedback('Abriendo tu correo con los datos listos (conecta Apps Script para guardar directo al Sheet)', 'ok');
      showToast('Correo preparado para enviar');
      return;
    }

    submitBtn.disabled = true;
    const prevText = submitBtn.textContent;
    submitBtn.textContent = 'Enviando...';
    try {
      const res = await fetch(MYO_CONFIG.betaScriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'register', name, contact, email, technique, acceptedRules, website }),
      });
      const data = await res.json();
      if (!data.ok) {
        setFeedback(data.error || 'No se pudo completar el registro', 'error');
      } else if (data.duplicate) {
        setFeedback(`Ese Gmail ya está en la lista en el puesto #${data.order} (${data.status})`, 'ok');
      } else {
        form.reset();
        setFeedback(`¡Listo! Quedaste anotado en el puesto #${data.order}. Te avisaremos cuando llegue tu turno`, 'ok');
        showToast(`Registrado en el puesto #${data.order}`);
      }
    } catch {
      setFeedback('Hubo un problema de conexión. Intenta de nuevo o escríbenos a myoappve@gmail.com', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = prevText;
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  hydrateContacts();
  initScrollChrome();
  initHeroReel();
  initPromoVideo();
  initCatalogFilter();
  initPricing();
  initFaq();
  initRevealAndCounters();
  initBetaForm();
});
