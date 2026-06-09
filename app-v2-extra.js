// ============================================
// Karbala v2 — World-Class Cinematic Edition
// Premium add-ons script
// ============================================

(() => {
  // ============ PRELOADER ============
  const preloader = document.getElementById('preloader');
  if (preloader) {
    const canvas = preloader.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    let W, H, particles = [];
    function resize() { const r = preloader.getBoundingClientRect(); canvas.width = W = r.width; canvas.height = H = r.height; }
    resize();
    for (let i = 0; i < 60; i++) {
      particles.push({ x: Math.random()*W, y: Math.random()*H, r: Math.random()*2+0.5, vx:(Math.random()-.5)*.5, vy:(Math.random()-.5)*.5, a: Math.random()*0.6+0.2 });
    }
    function tick() {
      ctx.clearRect(0,0,W,H);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x<0||p.x>W) p.vx*=-1; if (p.y<0||p.y>H) p.vy*=-1;
        ctx.fillStyle = `rgba(232,200,120,${p.a})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2); ctx.fill();
      });
      requestAnimationFrame(tick);
    }
    tick();
    const pct = preloader.querySelector('.pl-pct');
    let p = 0;
    const itv = setInterval(() => { p += 4; if (p > 100) p = 100; if (pct) pct.textContent = String(p).padStart(3,'0') + ' / 100'; if (p >= 100) clearInterval(itv); }, 100);
    setTimeout(() => { preloader.classList.add('gone'); document.body.classList.add('has-cursor'); }, 2800);
  }

  // ============ CUSTOM CURSOR ============
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const c = document.createElement('div'); c.className = 'cursor';
    const cr = document.createElement('div'); cr.className = 'cursor-ring';
    document.body.append(c, cr);
    let mx = 0, my = 0, rx = 0, ry = 0;
    document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; c.style.left = mx + 'px'; c.style.top = my + 'px'; });
    function loop() { rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18; cr.style.left = rx + 'px'; cr.style.top = ry + 'px'; requestAnimationFrame(loop); }
    loop();
    document.querySelectorAll('a, button, .magnetic, .flip-card, .pin, .gallery .tile, .news-card, .ba').forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-link'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-link'));
    });
  }

  // ============ MAGNETIC BUTTONS ============
  document.querySelectorAll('.magnetic').forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width/2;
      const y = e.clientY - r.top - r.height/2;
      el.style.transform = `translate(${x*0.25}px, ${y*0.4}px)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });

  // ============ TEXT REVEAL ============
  document.querySelectorAll('[data-reveal-words]').forEach(el => {
    const txt = el.textContent;
    el.innerHTML = '';
    txt.split(' ').forEach((w, i) => {
      const span = document.createElement('span');
      span.className = 'text-reveal';
      const inner = document.createElement('span');
      inner.className = 'word';
      inner.textContent = w;
      inner.style.transitionDelay = (i * 0.06) + 's';
      span.appendChild(inner);
      el.appendChild(span);
      el.appendChild(document.createTextNode(' '));
    });
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) el.querySelectorAll('.text-reveal').forEach(s => s.classList.add('in')); }), { threshold: 0.3 });
    io.observe(el);
  });

  // ============ THEME TOGGLE & A11Y ============
  const a11yFab = document.getElementById('a11yFab');
  const a11yPanel = document.getElementById('a11yPanel');
  if (a11yFab && a11yPanel) {
    a11yFab.addEventListener('click', () => a11yPanel.classList.toggle('open'));
    document.querySelectorAll('[data-theme-set]').forEach(b => {
      b.addEventListener('click', () => {
        document.body.dataset.theme = b.dataset.themeSet;
        document.querySelectorAll('[data-theme-set]').forEach(x => x.classList.toggle('active', x === b));
      });
    });
    document.querySelectorAll('[data-fontsize-set]').forEach(b => {
      b.addEventListener('click', () => {
        document.body.dataset.fontsize = b.dataset.fontsizeSet;
        document.querySelectorAll('[data-fontsize-set]').forEach(x => x.classList.toggle('active', x === b));
      });
    });
    const ct = document.getElementById('contrastToggle');
    if (ct) ct.addEventListener('change', e => { document.body.dataset.contrast = e.target.checked ? 'high' : ''; });
  }

  // ============ LIVE TIME + WEATHER ============
  const clock = document.getElementById('liveClock');
  const hijriEl = document.getElementById('liveHijri');
  if (clock) {
    function updTime() {
      const d = new Date();
      clock.textContent = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      if (hijriEl) {
        try {
          const h = new Intl.DateTimeFormat('en-u-ca-islamic', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
          hijriEl.textContent = h + ' AH';
        } catch(e) { hijriEl.textContent = '1447 AH'; }
      }
    }
    updTime(); setInterval(updTime, 1000);
  }

  // ============ INTERACTIVE MAP ============
  const mapPins = document.querySelectorAll('.kb-map .pin');
  const infoPanel = document.querySelector('.kb-map .info-panel');
  const PIN_DATA = {
    shrine: { title: 'The Two Sacred Shrines', desc: 'Heart of the holy city, destination for over 20 million pilgrims yearly.' },
    hurr: { title: 'Shrine of Al-Hurr', desc: 'A noble historical landmark of dignity and honor.' },
    razzaza: { title: 'Razzaza Lake', desc: 'One of Iraq\'s largest lakes, famed for migratory birds.' },
    market: { title: 'Old Bazaar', desc: 'Heritage commercial district with traditional crafts.' },
    govt: { title: 'Governorate Diwan', desc: 'The administrative heart of the holy governorate.' }
  };
  mapPins.forEach(pin => {
    pin.addEventListener('click', () => {
      const k = pin.dataset.k;
      const d = PIN_DATA[k];
      if (d && infoPanel) {
        infoPanel.querySelector('h4').textContent = d.title;
        infoPanel.querySelector('p').textContent = d.desc;
        infoPanel.classList.add('show');
      }
    });
  });

  // ============ TIMELINE REVEAL ============
  const tlIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); tlIO.unobserve(e.target); } }), { threshold: 0.2 });
  document.querySelectorAll('.tl-item, .ach-card').forEach(el => tlIO.observe(el));

  // ============ FLIP CARDS (mobile tap) ============
  document.querySelectorAll('.flip-card').forEach(c => {
    c.addEventListener('click', () => c.classList.toggle('active'));
  });

  // ============ BEFORE / AFTER ============
  document.querySelectorAll('.ba').forEach(ba => {
    const after = ba.querySelector('.layer.after');
    const handle = ba.querySelector('.handle');
    let dragging = false;
    function setPos(x) {
      const r = ba.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (x - r.left) / r.width));
      after.style.clipPath = `inset(0 ${(1-p)*100}% 0 0)`;
      handle.style.left = (p*100) + '%';
    }
    ba.addEventListener('mousedown', e => { dragging = true; setPos(e.clientX); });
    document.addEventListener('mousemove', e => { if (dragging) setPos(e.clientX); });
    document.addEventListener('mouseup', () => dragging = false);
    ba.addEventListener('touchstart', e => { setPos(e.touches[0].clientX); });
    ba.addEventListener('touchmove', e => { setPos(e.touches[0].clientX); });
  });

  // ============ CHATBOT ============
  const cbFab = document.getElementById('chatFab');
  const cb = document.getElementById('chatbot');
  if (cbFab && cb) {
    cbFab.addEventListener('click', () => cb.classList.toggle('open'));
    cb.querySelector('.close').addEventListener('click', () => cb.classList.remove('open'));
    const body = cb.querySelector('.body');
    const input = cb.querySelector('input');
    const send = cb.querySelector('.foot button');
    function addMsg(text, who) {
      const m = document.createElement('div');
      m.className = 'chat-msg ' + who;
      m.textContent = text;
      body.appendChild(m);
      body.scrollTop = body.scrollHeight;
      return m;
    }
    function showTyping() {
      const t = document.createElement('div');
      t.className = 'chat-msg typing';
      t.innerHTML = '<span class="dots"><span></span><span></span><span></span></span>';
      body.appendChild(t);
      body.scrollTop = body.scrollHeight;
      return t;
    }
    async function ask(q) {
      addMsg(q, 'user');
      const t = showTyping();
      try {
        const reply = await window.claude.complete(`You are a helpful assistant for the Holy Karbala Governorate website. Reply concisely (2-3 sentences) in the same language as the question. Question: ${q}`);
        t.remove();
        addMsg(reply, 'bot');
      } catch(e) {
        t.remove();
        addMsg('I am here to help. Please contact the Governorate at +964 32 311 9000 for direct assistance.', 'bot');
      }
    }
    send.addEventListener('click', () => { const v = input.value.trim(); if (v) { ask(v); input.value=''; } });
    input.addEventListener('keypress', e => { if (e.key === 'Enter') send.click(); });
    cb.querySelectorAll('.quick-replies button').forEach(b => b.addEventListener('click', () => ask(b.textContent)));
    setTimeout(() => { addMsg('Welcome to Karbala Governorate. How can I help you today?', 'bot'); }, 600);
  }

  // ============ LIGHTBOX ============
  const lb = document.getElementById('lightbox');
  if (lb) {
    const tiles = [...document.querySelectorAll('.gallery .tile')];
    const imgs = tiles.map(t => {
      const bg = t.querySelector('.img').style.backgroundImage;
      return bg.replace(/url\(["']?(.+?)["']?\)/, '$1');
    });
    let idx = 0;
    const lbImg = lb.querySelector('img');
    function show(i) {
      idx = (i + imgs.length) % imgs.length;
      lbImg.src = imgs[idx];
      lb.classList.add('open');
    }
    tiles.forEach((t, i) => t.addEventListener('click', () => show(i)));
    lb.querySelector('.close').addEventListener('click', () => lb.classList.remove('open'));
    lb.querySelector('.prev').addEventListener('click', () => show(idx - 1));
    lb.querySelector('.next').addEventListener('click', () => show(idx + 1));
    lb.addEventListener('click', e => { if (e.target === lb) lb.classList.remove('open'); });
    document.addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') lb.classList.remove('open');
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
  }

  // ============ ACHIEVEMENT BAR FILL ============
  document.querySelectorAll('.ach-card').forEach(c => {
    const bar = c.querySelector('.ach-bar');
    if (bar) {
      const p = c.dataset.progress || 0.7;
      bar.style.setProperty('--p', p);
    }
  });
})();
