// Troca de tema claro/escuro com animação de pintura diagonal
(() => {
  const KEY = 'rgs-theme';
  const root = document.documentElement;
  const buttons = document.querySelectorAll('.js-theme-toggle');
  const meta = document.querySelector('meta[name="theme-color"]');
  let busy = false;

  const current = () => (root.dataset.theme === 'light' ? 'light' : 'dark');

  function apply(theme) {
    if (theme === 'light') {
      root.dataset.theme = 'light';
    } else {
      delete root.dataset.theme; // escuro = site original (sem atributo)
    }

    try {
      localStorage.setItem(KEY, theme);
    } catch (e) {}

    sync();

    // as tags dos projetos guardam as cores de repouso em cache: força reescrever no tema novo
    const eng = window.__pillPixelEngine;
    if (eng && eng.groups) {
      eng.groups.forEach((g) => {
        g.cache = {};
        if (g.cycleStart === null) {
          eng.resetGroup(g);
        }
      });
    }
  }

  function sync() {
    const light = current() === 'light';

    buttons.forEach((b) => {
      b.setAttribute('aria-pressed', String(light));
      const label = light ? 'Ativar modo escuro' : 'Ativar modo claro';
      b.setAttribute('aria-label', label);
    });

    if (meta) {
      meta.setAttribute('content', light ? '#f1e6d0' : '#050507');
    }
  }

  function toggle() {
    if (busy) {
      return;
    }

    const next = current() === 'light' ? 'dark' : 'light';
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!document.startViewTransition || reduce) {
      root.classList.add('theme-fade');
      apply(next);
      setTimeout(() => root.classList.remove('theme-fade'), 500);
      return;
    }

    busy = true;
    root.classList.add('is-theme-switching');
    root.dataset.paint = next === 'light' ? 'fwd' : 'rev'; // ida: cima-esquerda -> baixo-direita | volta: o contrário
    const vt = document.startViewTransition(() => apply(next));
    vt.finished.finally(() => {
      root.classList.remove('is-theme-switching');
      delete root.dataset.paint;
      busy = false;
    });
  }

  buttons.forEach((b) => b.addEventListener('click', toggle));
  sync();

  // ---------- barra de rolagem própria (só mouse) ----------
  // A barra nativa fica fora da animação de pintura. Esta é um elemento da página, então é pintada junto.
  if (root.classList.contains('has-custom-scroll')) {
    const track = document.createElement('div');
    track.className = 'rgs-scrollbar';
    track.setAttribute('aria-hidden', 'true');

    const thumb = document.createElement('div');
    thumb.className = 'rgs-scrollbar-thumb';
    track.appendChild(thumb);
    document.body.appendChild(track);

    let raf = 0;
    let drag = null;

    const metrics = () => {
      const vh = root.clientHeight;
      const sh = root.scrollHeight;
      const th = Math.max(48, (vh * vh) / sh);
      return {
        vh,
        sh,
        th,
        max: sh - vh,
        room: vh - th
      };
    };

    const update = () => {
      raf = 0;
      const m = metrics();
      track.style.display = m.max > 1 ? '' : 'none';
      thumb.style.height = m.th + 'px';
      thumb.style.transform =
        'translateY(' + (m.max > 0 ? (root.scrollTop / m.max) * m.room : 0) + 'px)';
    };

    const queue = () => {
      if (!raf) {
        raf = requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);

    if ('ResizeObserver' in window) {
      new ResizeObserver(queue).observe(document.body);
    }

    thumb.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      thumb.setPointerCapture(e.pointerId);
      drag = { y: e.clientY, top: root.scrollTop };
    });

    thumb.addEventListener('pointermove', (e) => {
      if (!drag) {
        return;
      }

      const m = metrics();
      window.scrollTo({
        top: drag.top + (e.clientY - drag.y) * (m.max / m.room),
        behavior: 'instant'
      });
    });

    const end = () => {
      drag = null;
    };

    thumb.addEventListener('pointerup', end);
    thumb.addEventListener('pointercancel', end);

    // clicar na trilha rola uma "página"
    track.addEventListener('pointerdown', (e) => {
      if (e.target !== track) {
        return;
      }

      const thumbTop = thumb.getBoundingClientRect().top;
      window.scrollBy({
        top: (e.clientY < thumbTop ? -1 : 1) * root.clientHeight * 0.9,
        behavior: 'smooth'
      });
    });

    update();
  }
})();