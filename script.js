(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];

  // Theme toggle (dark by default, remembers the choice)
  const btn = $('#theme');
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  const setTheme = (t) => {
    root.dataset.theme = t;
    btn.textContent = t === 'light' ? 'Dark mode' : 'Light mode';
    btn.setAttribute('aria-pressed', t === 'light');
  };
  setTheme(saved || 'dark');
  btn.addEventListener('click', () => {
    const t = root.dataset.theme === 'light' ? 'dark' : 'light';
    setTheme(t);
    try { localStorage.setItem('theme', t); } catch (e) {}
  });

  // Torch: the glow in the hero follows your cursor
  const hero = $('#hero');
  if (!reduce && matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--tx', e.clientX - r.left + 'px');
      hero.style.setProperty('--ty', e.clientY - r.top + 60 + 'px');
    });
  }

  // Typing headline
  const typed = $('#typed');
  const words = ['Android apps', 'web tools', 'arcade games', 'tested code'];
  if (!reduce) {
    let w = 0, c = words[0].length, del = true;
    const tick = () => {
      typed.textContent = words[w].slice(0, c);
      let wait = del ? 45 : 85;
      if (del) { c--; } else { c++; }
      if (!del && c > words[w].length) { del = true; wait = 1600; c = words[w].length; }
      else if (del && c < 0) { del = false; w = (w + 1) % words.length; c = 0; wait = 300; }
      setTimeout(tick, wait);
    };
    setTimeout(tick, 1800);
  }

  // Count-up numbers and card reveal
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const el = en.target;
    io.unobserve(el);
    if (el.dataset.count) {
      const end = +el.dataset.count, t0 = performance.now();
      const step = (t) => {
        const p = Math.min((t - t0) / 1200, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      reduce ? (el.textContent = end) : requestAnimationFrame(step);
    } else el.classList.add('visible');
  }), { threshold: 0.2 });
  $$('[data-count], .reveal').forEach((el) => io.observe(el));

  // Cards: spotlight follows the cursor, slight 3D tilt
  if (!reduce && matchMedia('(pointer: fine)').matches) {
    $$('.card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', x * 100 + '%');
        card.style.setProperty('--my', y * 100 + '%');
        card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 6}deg) rotateY(${(x - 0.5) * 8}deg) translateY(-4px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  // Highlight the nav link for the section in view
  const links = $$('.site-header ul a[href^="#"]');
  const nav = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) links.forEach((a) => a.toggleAttribute('aria-current', a.hash === '#' + en.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((a) => { const s = $(a.hash); if (s) nav.observe(s); });
})();
