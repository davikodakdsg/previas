/* Fibraxx 2.0 · motion próprio do site (v2, 23/11/2026, Norton Creative)
   1. campo de fibras em canvas (hero e medidor de planos): fios de luz com pulsos, reagem ao mouse
   2. título do hero por linhas inteiras com máscara (sem letra picotada)
   3. galeria "gente" que abre para tela cheia (presa no desktop)
   4. seletor de planos com número que conta e medidor que acelera */
(() => {
  'use strict';
  const R = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TOQUE = matchMedia('(hover: none), (pointer: coarse)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const bz = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const COR = { luz: '127,178,255', sol: '255,158,74', azul: '64,108,230' };

  /* ── 1. campo de fibras ── */
  function campo(canvas, geo, op = {}) {
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, fios = [], pulsos = [], vel = op.vel || 1, alvoPulsos = op.pulsos || 18, rodando = true, mx = -9999, my = -9999, t0 = performance.now();
    function medir() {
      const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
      W = r.width; H = r.height; canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fios = geo(W, H, canvas); pulsos = [];
      for (let k = 0; k < alvoPulsos; k++) novo(rnd(0, 1));
      if (R) quadro(t0);
    }
    function novo(t = 0) {
      if (!fios.length) return;
      pulsos.push({ i: Math.floor(Math.random() * fios.length), t, v: rnd(0.00011, 0.00024), sol: Math.random() < 0.32, tam: rnd(1.6, 3) });
    }
    function ponto(f, t, o) {
      return [bz(f.x0, f.x1 + o.x1, f.x2 + o.x2, f.x3, t), bz(f.y0, f.y1 + o.y1, f.y2 + o.y2, f.y3, t)];
    }
    function desvio(f, tm) {
      const a = f.amp, s1 = Math.sin(tm * 0.00055 + f.fase) * a, s2 = Math.cos(tm * 0.00047 + f.fase * 1.3) * a;
      const o = f.eixo === 'y' ? { x1: s1, y1: 0, x2: s2, y2: 0 } : { x1: 0, y1: s1, x2: 0, y2: s2 };
      if (mx > -999) { // o mouse puxa de leve os fios próximos
        for (const k of ['1', '2']) {
          const px = f['x' + k], py = f['y' + k], d = Math.hypot(mx - px, my - py), forca = Math.max(0, 1 - d / 420) * 46;
          if (forca > 0) { o['x' + k] += (mx - px) / (d || 1) * forca; o['y' + k] += (my - py) / (d || 1) * forca; }
        }
      }
      return o;
    }
    let ultimo = t0;
    function quadro(tm) {
      const dt = Math.min(64, tm - ultimo); ultimo = tm;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
      const desv = fios.map((f) => desvio(f, tm));
      fios.forEach((f, i) => {
        const o = desv[i], g = ctx.createLinearGradient(f.x0, f.y0, f.x3, f.y3);
        g.addColorStop(0, `rgba(${f.cor},${f.a * 0.15})`); g.addColorStop(0.7, `rgba(${f.cor},${f.a})`); g.addColorStop(1, `rgba(${f.cor},${f.a * (f.fimForte ? 1.25 : 0.4)})`);
        ctx.strokeStyle = g; ctx.lineWidth = f.l; ctx.beginPath(); ctx.moveTo(f.x0, f.y0);
        ctx.bezierCurveTo(f.x1 + o.x1, f.y1 + o.y1, f.x2 + o.x2, f.y2 + o.y2, f.x3, f.y3); ctx.stroke();
      });
      ctx.globalCompositeOperation = 'lighter';
      for (let k = pulsos.length - 1; k >= 0; k--) {
        const p = pulsos[k], f = fios[p.i]; if (!f) { pulsos.splice(k, 1); continue; }
        if (!R) p.t += p.v * dt * vel;
        if (p.t > 1) { pulsos.splice(k, 1); continue; }
        const o = desv[p.i], cor = p.sol ? COR.sol : COR.luz, cauda = 0.07 + 0.05 * vel;
        const m = f.fimForte ? 0.12 + 0.88 * Math.min(1, Math.max(0, (p.t - 0.3) / 0.45)) : 1; // no hero, o pulso acende ao chegar perto da janela
        let ant = ponto(f, Math.max(0, p.t - cauda), o);
        for (let s = 1; s <= 10; s++) { // rastro
          const tt = Math.max(0, p.t - cauda + cauda * s / 10), pt = ponto(f, tt, o);
          ctx.strokeStyle = `rgba(${cor},${(s / 10) * 0.85 * m})`; ctx.lineWidth = p.tam * (s / 10) * 1.1;
          ctx.beginPath(); ctx.moveTo(ant[0], ant[1]); ctx.lineTo(pt[0], pt[1]); ctx.stroke(); ant = pt;
        }
        const [hx, hy] = ant, rg = ctx.createRadialGradient(hx, hy, 0, hx, hy, p.tam * 7);
        rg.addColorStop(0, `rgba(255,255,255,${0.95 * m})`); rg.addColorStop(0.25, `rgba(${cor},${0.7 * m})`); rg.addColorStop(1, `rgba(${cor},0)`);
        ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(hx, hy, p.tam * 7, 0, 6.283); ctx.fill();
      }
      while (pulsos.length < alvoPulsos) novo();
    }
    function laco(tm) { if (rodando) quadro(tm); requestAnimationFrame(laco); }
    medir();
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(medir, 160); });
    if (!R) {
      requestAnimationFrame(laco);
      new IntersectionObserver(([e]) => (rodando = e.isIntersecting)).observe(canvas);
      if (!TOQUE) {
        const alvo = canvas.parentElement;
        alvo.addEventListener('pointermove', (e) => { const r = canvas.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
        alvo.addEventListener('pointerleave', () => { mx = my = -9999; });
      }
    }
    return { medir, ritmo(v, n) { vel = v; alvoPulsos = n; while (pulsos.length > n) pulsos.pop(); } };
  }

  // hero: fios saem da borda e entram na janela da foto
  function geoHero(W, H, canvas) {
    const jan = $('[data-janela]'); if (!jan) return [];
    const c = canvas.getBoundingClientRect(), j = jan.getBoundingClientRect();
    const jx = j.left - c.left, jy = j.top - c.top + (window.scrollY ? 0 : 0), jw = j.width, jh = j.height;
    const largo = W >= 900, N = largo ? 46 : 30, fios = [];
    for (let i = 0; i < N; i++) {
      const f = i / (N - 1), sol = i % 7 === 3, a = sol ? rnd(0.3, 0.5) : rnd(0.16, 0.36);
      const cor = sol ? COR.sol : (i % 3 ? COR.luz : COR.azul);
      if (largo) {
        const y0 = H * (-0.05 + 1.1 * f) + rnd(-20, 20), y3 = jy + jh * (0.06 + 0.88 * f) + rnd(-6, 6);
        fios.push({ eixo: 'x', x0: -30, y0, x1: W * rnd(0.16, 0.3), y1: y0 + rnd(-0.18, 0.18) * H, x2: jx - W * rnd(0.1, 0.2), y2: y3 + rnd(-0.12, 0.12) * H,
          x3: jx + 6, y3, amp: rnd(10, 34), fase: rnd(0, 6.28), cor, a, l: rnd(0.6, 1.4), fimForte: true });
      } else {
        const x0 = W * (-0.1 + 1.2 * f), x3 = jx + jw * (0.06 + 0.88 * f);
        fios.push({ eixo: 'y', x0, y0: -30, x1: x0 + rnd(-60, 60), y1: jy * rnd(0.25, 0.45), x2: x3 + rnd(-50, 50), y2: jy * rnd(0.7, 0.9),
          x3, y3: jy + 6, amp: rnd(8, 22), fase: rnd(0, 6.28), cor, a: a * 0.6, l: rnd(0.5, 1), fimForte: true });
      }
    }
    return fios;
  }
  // medidor: fios horizontais que cruzam o painel
  function geoMedidor(W, H) {
    const N = 26, fios = [];
    for (let i = 0; i < N; i++) {
      const f = i / (N - 1), y0 = H * (0.1 + 0.8 * f), y3 = H * (0.1 + 0.8 * ((f * 7.31) % 1)), sol = i % 6 === 2;
      fios.push({ eixo: 'x', x0: -20, y0, x1: W * 0.35, y1: y0 + rnd(-40, 40), x2: W * 0.65, y2: y3 + rnd(-40, 40), x3: W + 20, y3,
        amp: rnd(8, 26), fase: rnd(0, 6.28), cor: sol ? COR.sol : COR.luz, a: sol ? 0.34 : rnd(0.14, 0.3), l: rnd(0.6, 1.3) });
    }
    return fios;
  }

  /* ── 2. hero: entrada suave ── */
  function hero() {
    const tit = $('[data-linhas]'), jan = $('[data-janela]');
    if (R) return;
    if (tit) SplitText.create(tit, { type: 'lines', mask: 'lines', autoSplit: true, linesClass: 'linha',
      onSplit: (s) => gsap.from(s.lines, { yPercent: 112, duration: 1.4, ease: 'expo.out', stagger: 0.13, delay: 0.25 }) });
    gsap.from('[data-entra]', { y: 26, opacity: 0, duration: 1.1, stagger: 0.1, delay: 0.6, ease: 'power3.out', clearProps: 'transform,opacity' });
    if (jan) {
      gsap.from(jan, { clipPath: 'inset(14% 12% 14% 12% round 48px)', duration: 1.7, ease: 'power4.inOut', delay: 0.05, clearProps: 'clipPath' });
      gsap.from(jan.querySelector('img'), { scale: 1.3, duration: 2.2, ease: 'expo.out', delay: 0.05 });
      gsap.to(jan, { yPercent: -6, ease: 'none', scrollTrigger: { trigger: jan.closest('section'), start: 'top top', end: 'bottom top', scrub: true } });
    }
  }

  /* ── 3. gente: a foto do meio abre para a tela cheia ── */
  function gente() {
    const sec = $('[data-gente]'); if (!sec) return;
    ScrollTrigger.matchMedia({ '(min-width: 900px)': () => {
      if (R) return;
      const centro = $('.g-centro', sec), leg = $('.g-legenda', sec);
      const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: '+=170%', pin: true, scrub: 1, anticipatePin: 1 } });
      tl.fromTo(centro, { clipPath: 'inset(19% 35% 19% 35% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power2.inOut', duration: 1 })
        .fromTo($('img', centro), { scale: 1.12 }, { scale: 1, ease: 'power2.inOut', duration: 1 }, 0)
        .fromTo($('.g-cap-centro', sec), { opacity: 1 }, { opacity: 0, duration: 0.2 }, 0)
        .to('.g-esq', { xPercent: -135, ease: 'power2.in', duration: 0.8 }, 0)
        .to('.g-dir', { xPercent: 135, ease: 'power2.in', duration: 0.8 }, 0)
        .fromTo(leg, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out' }, 0.8)
        .to({}, { duration: 0.35 });
    } });
  }

  /* ── 4. seletor de planos ── */
  function seletor() {
    $$('[data-seletor]').forEach((sel) => {
      const abas = $$('[role="tab"]', sel), paineis = $$('[role="tabpanel"]', sel), cv = $('[data-medidor]', sel);
      const med = cv ? campo(cv, geoMedidor, { vel: 0.6, pulsos: 8 }) : null;
      let atual = -1;
      function ativar(i, foco) {
        if (i === atual) return; atual = i;
        abas.forEach((a, k) => { a.setAttribute('aria-selected', k === i); a.tabIndex = k === i ? 0 : -1; a.classList.toggle('ativo', k === i); });
        paineis.forEach((p, k) => p.classList.toggle('ativo', k === i));
        const p = paineis[i], ab = abas[i];
        med && med.ritmo(+ab.dataset.ritmo || 1, +ab.dataset.pulsos || 14);
        if (foco) ab.focus();
        if (R) return;
        gsap.fromTo(p.children, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: 'power3.out', overwrite: true });
        const n = $('[data-n]', p);
        if (n) { const o = { v: 0 }, fim = +n.dataset.n; gsap.to(o, { v: fim, duration: 1.2, ease: 'power3.out', onUpdate: () => (n.textContent = Math.round(o.v)) }); }
      }
      abas.forEach((a, i) => {
        a.addEventListener('click', () => ativar(i));
        a.addEventListener('keydown', (e) => {
          const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
          e.preventDefault(); ativar((atual + d + abas.length) % abas.length, true);
        });
      });
      ativar(Math.max(0, abas.findIndex((a) => a.classList.contains('ativo'))));
    });
  }

  function iniciar() {
    const cvHero = $('[data-fibra]');
    if (cvHero) campo(cvHero, geoHero, { vel: 1, pulsos: matchMedia('(min-width:900px)').matches ? 22 : 12 });
    hero(); gente(); seletor();
    const lenis = window.NortonMotor && window.NortonMotor.lenis;
    if (lenis) { lenis.options.duration = 1.35; lenis.options.wheelMultiplier = 0.9; } // deslize mais macio
    ScrollTrigger.refresh();
  }
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => requestAnimationFrame(iniciar));
})();
