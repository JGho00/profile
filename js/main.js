/* =========================================================
   José G. · Landing page — interacciones
   ========================================================= */

// Se marca antes del primer render para que las animaciones de
// aparición no produzcan parpadeo. Sin JS, todo queda visible.
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  initActiveSection();
  initMobileMenu();
  initReveal(reduceMotion);
  initCounters(reduceMotion);
  initTypedRole(reduceMotion);
  initCopyEmail();
  initScrollUi();
  initCursorGlow(reduceMotion);
  setYear();
});

/* ---------- Resalta en el menú la sección visible ---------- */
function initActiveSection() {
  const links = [...document.querySelectorAll('.toc a, .mobile-nav a')];
  const sections = document.querySelectorAll('main section');
  if (!('IntersectionObserver' in window)) return;

  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const hash = '#' + entry.target.id;
      links.forEach((link) => {
        const active = link.getAttribute('href') === hash;
        link.classList.toggle('on', active);
        if (active) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-35% 0px -60% 0px' });

  sections.forEach((s) => obs.observe(s));
}

/* ---------- Menú móvil ---------- */
function initMobileMenu() {
  const btn = document.getElementById('menuBtn');
  const nav = document.getElementById('mobileNav');
  if (!btn || !nav) return;

  const setOpen = (open) => {
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    nav.classList.toggle('open', open);
  };

  btn.addEventListener('click', () => setOpen(btn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#topbar')) setOpen(false);
  });
  window.matchMedia('(min-width: 961px)').addEventListener('change', (e) => { if (e.matches) setOpen(false); });
}

/* ---------- Aparición al hacer scroll ---------- */
function initReveal(reduceMotion) {
  const items = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('in'));
    return;
  }

  // Escalonado para elementos hermanos (métricas, tarjetas, etc.)
  items.forEach((el) => {
    const siblings = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
    const index = siblings.indexOf(el);
    if (index > 0) el.style.setProperty('--d', `${Math.min(index, 5) * 70}ms`);
  });

  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      obs.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

  items.forEach((el) => obs.observe(el));
}

/* ---------- Contadores de métricas ---------- */
function initCounters(reduceMotion) {
  const counters = document.querySelectorAll('.count');
  const fmt = new Intl.NumberFormat('es-AR');
  if (reduceMotion || !('IntersectionObserver' in window)) return;

  const animate = (el) => {
    const target = Number(el.dataset.to) || 0;
    const duration = 1400;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = fmt.format(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animate(entry.target);
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.6 });

  counters.forEach((el) => {
    el.textContent = '0';
    obs.observe(el);
  });
}

/* ---------- Rol con efecto de tipeo ---------- */
function initTypedRole(reduceMotion) {
  const el = document.getElementById('typed');
  if (!el || reduceMotion) return;

  const words = ['RPA & Web', 'de automatizaciones', 'Python', 'de sistemas web'];
  let w = 0;
  let c = words[0].length;
  let deleting = true;

  el.classList.add('caret');

  const tick = () => {
    const word = words[w];
    c += deleting ? -1 : 1;
    el.textContent = word.slice(0, c);

    let delay = deleting ? 45 : 85;
    if (!deleting && c === word.length) { deleting = true; delay = 2200; }
    else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = 350; }

    setTimeout(tick, delay);
  };

  setTimeout(tick, 2600);
}

/* ---------- Copiar email ---------- */
function initCopyEmail() {
  const btn = document.getElementById('copy');
  if (!btn) return;
  const email = btn.dataset.email;
  const label = btn.textContent;
  let timer;

  const fallbackCopy = (text) => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
    return ok;
  };

  btn.addEventListener('click', async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(email);
      ok = true;
    } catch {
      ok = fallbackCopy(email);
    }

    clearTimeout(timer);
    btn.textContent = ok ? '✓ Email copiado' : email;
    btn.classList.toggle('copied', ok);
    showToast(ok ? 'Email copiado al portapapeles' : 'No se pudo copiar, seleccionalo manualmente');
    timer = setTimeout(() => {
      btn.textContent = label;
      btn.classList.remove('copied');
    }, 1800);
  });
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2200);
}

/* ---------- Botón "volver arriba" y borde de la barra móvil ---------- */
function initScrollUi() {
  const toTop = document.getElementById('toTop');
  const topbar = document.getElementById('topbar');
  let ticking = false;

  const update = () => {
    const y = window.scrollY;
    toTop?.classList.toggle('show', y > 600);
    topbar?.classList.toggle('scrolled', y > 8);
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });

  toTop?.addEventListener('click', () => window.scrollTo({ top: 0 }));
  update();
}

/* ---------- Halo que sigue al cursor ---------- */
function initCursorGlow(reduceMotion) {
  if (reduceMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const root = document.body.style;
  window.addEventListener('pointermove', (e) => {
    root.setProperty('--mx', `${e.clientX}px`);
    root.setProperty('--my', `${e.clientY}px`);
  }, { passive: true });
}

/* ---------- Año del footer ---------- */
function setYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = new Date().getFullYear();
}
