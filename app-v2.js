(() => {
  // Topbar scroll
  const topbar = document.getElementById('topbar');
  const onScroll = () => {
    if (window.scrollY > 40) topbar.classList.add('scrolled');
    else topbar.classList.remove('scrolled');
  };
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Reveal
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal, .project-row').forEach(el => io.observe(el));

  // Counters
  const counters = document.querySelectorAll('[data-count]');
  const counterIO = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = +el.dataset.count;
      const dur = 1800;
      const start = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.floor(target * eased).toLocaleString('en-US');
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = target.toLocaleString('en-US');
      };
      requestAnimationFrame(tick);
      counterIO.unobserve(el);
    });
  }, { threshold: 0.4 });
  counters.forEach(el => counterIO.observe(el));

  // ============ HERO SLIDER ============
  const slides = document.querySelectorAll('.slide');
  const thumbs = document.querySelectorAll('#slideThumbs button');
  const slideNow = document.getElementById('slideNow');
  let current = 0;
  let autoplayTimer;

  function goTo(i) {
    current = (i + slides.length) % slides.length;
    slides.forEach((s, idx) => s.classList.toggle('active', idx === current));
    thumbs.forEach((t, idx) => t.classList.toggle('active', idx === current));
    slideNow.textContent = String(current + 1).padStart(2, '0');
    // restart progress bar animation
    const bar = document.querySelector('.slide-counter .bar > span');
    if (bar) {
      bar.style.animation = 'none';
      bar.offsetHeight;
      bar.style.animation = '';
    }
  }
  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }
  function restartAutoplay() {
    clearInterval(autoplayTimer);
    autoplayTimer = setInterval(next, 7000);
  }
  document.getElementById('slideNext').addEventListener('click', () => { next(); restartAutoplay(); });
  document.getElementById('slidePrev').addEventListener('click', () => { prev(); restartAutoplay(); });
  thumbs.forEach(t => t.addEventListener('click', () => { goTo(+t.dataset.i); restartAutoplay(); }));
  restartAutoplay();

  // 3D parallax on slide-bg
  const hero = document.querySelector('.hero');
  let mx = 0, my = 0;
  hero.addEventListener('mousemove', (e) => {
    const r = hero.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width - 0.5;
    my = (e.clientY - r.top) / r.height - 0.5;
  });
  hero.addEventListener('mouseleave', () => { mx = 0; my = 0; });
  function loop() {
    let scroll = window.scrollY;
    slides.forEach(s => {
      const bg = s.querySelector('.slide-bg');
      if (!bg) return;
      const tx = mx * 30;
      const ty = my * 20 + scroll * 0.25;
      bg.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(1.08)`;
    });
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // ============ GOLDEN PARTICLES ============
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  let W, H;
  const particles = [];
  function resize() {
    const r = canvas.parentElement.getBoundingClientRect();
    canvas.width = W = r.width * devicePixelRatio;
    canvas.height = H = r.height * devicePixelRatio;
    canvas.style.width = r.width + 'px';
    canvas.style.height = r.height + 'px';
  }
  resize();
  window.addEventListener('resize', resize);
  function spawn() {
    return {
      x: Math.random() * W, y: H + Math.random() * 60,
      r: (0.5 + Math.random() * 2.5) * devicePixelRatio,
      vy: -(0.2 + Math.random() * 0.6) * devicePixelRatio,
      vx: (Math.random() - 0.5) * 0.3 * devicePixelRatio,
      a: 0.2 + Math.random() * 0.6,
      tw: Math.random() * Math.PI * 2,
      twS: 0.02 + Math.random() * 0.04,
    };
  }
  for (let i = 0; i < 80; i++) { const p = spawn(); p.y = Math.random() * H; particles.push(p); }
  function drawParticles() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach((p, i) => {
      p.y += p.vy; p.x += p.vx + Math.sin(p.tw) * 0.4; p.tw += p.twS;
      const flicker = 0.7 + 0.3 * Math.sin(p.tw * 2);
      const alpha = p.a * flicker;
      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
      grad.addColorStop(0, `rgba(232,200,120,${alpha})`);
      grad.addColorStop(0.5, `rgba(201,165,92,${alpha * 0.5})`);
      grad.addColorStop(1, 'rgba(201,165,92,0)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(255,235,180,${alpha})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      if (p.y < -20 || p.x < -50 || p.x > W + 50) particles[i] = spawn();
    });
    requestAnimationFrame(drawParticles);
  }
  drawParticles();

  // ============ INTERACTIVE GOVERNOR PORTRAIT ============
  const portrait = document.getElementById('govPortrait');
  if (portrait) {
    const tilt = portrait.querySelector('.tilt');
    const glow = portrait.querySelector('.corner-glow');
    portrait.addEventListener('mousemove', (e) => {
      const r = portrait.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      const rx = (0.5 - y) * 14;
      const ry = (x - 0.5) * 14;
      if (tilt) tilt.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
      if (glow) {
        glow.style.setProperty('--mx', (x * 100) + '%');
        glow.style.setProperty('--my', (y * 100) + '%');
      }
    });
    portrait.addEventListener('mouseleave', () => {
      if (tilt) tilt.style.transform = 'rotateX(0) rotateY(0)';
    });
  }

  // Smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length > 1) {
        const t = document.querySelector(id);
        if (t) { e.preventDefault(); window.scrollTo({ top: t.offsetTop - 60, behavior: 'smooth' }); }
      }
    });
  });
})();
