/* Norton Creative · motor de motion v2 (17/11/2026: referências do cérebro: Keel, Easel, Fuelplate, Alto, Alder, Kite)
   GSAP 3.13 (ScrollTrigger + SplitText) + Lenis. Tudo por data-atributos, sem build.
   Padrões estudados no 21st.dev (background-paths, spotlight-card, card-stack, hover-preview,
   gradient-hero, text-reveal) + referência de ritmo landonorris.com. Ver CATALOGO-MOTION.md. */
(() => {
  'use strict';
  const R = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TOQUE = matchMedia('(hover: none), (pointer: coarse)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const E = { out: 'expo.out', io: 'power4.inOut', suave: 'power3.out' };
  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.defaults({ ease: E.out, duration: 1.1 });

  /* ── rolagem suave (Lenis ↔ ScrollTrigger) ── */
  let lenis = null;
  if (!R && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  // âncoras internas rolam com Lenis e compensam o header
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const alvo = document.querySelector(a.getAttribute('href'));
    if (!alvo) return; e.preventDefault();
    lenis ? lenis.scrollTo(alvo, { offset: -70, duration: 1.4 }) : alvo.scrollIntoView({ behavior: 'smooth' });
    document.body.classList.remove('menu-aberto');
  }));

  /* ── header: some ao descer, volta ao subir; fica sólido após o hero ── */
  const cab = document.querySelector('[data-header]');
  if (cab) {
    let ultimo = 0;
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => {
      const y = s.scroll();
      cab.classList.toggle('solido', y > 40);
      cab.classList.toggle('escondido', y > 400 && y > ultimo && !document.body.classList.contains('menu-aberto'));
      ultimo = y;
    } });
    const bt = cab.querySelector('[data-menu]');
    bt && bt.addEventListener('click', () => document.body.classList.toggle('menu-aberto'));
  }

  /* ── títulos que se montam (v2, Keel/Easel): letras ou palavras com desfoque, sem fonte mista ── */
  const CURVA = 'cubic-bezier(.22,1,.36,1)';
  function montarTitulo(el, atraso = 0) {
    const modo = el.dataset.split || el.dataset.splitAgora || 'letras';
    const porPalavra = modo === 'palavras';
    return SplitText.create(el, { type: porPalavra ? 'words' : 'words,chars', autoSplit: true,
      onSplit(s) {
        const alvos = porPalavra ? s.words : s.chars;
        return gsap.from(alvos, { y: porPalavra ? '0.25em' : '0.42em', opacity: 0, filter: porPalavra ? 'blur(8px)' : 'blur(4px)',
          duration: porPalavra ? 0.7 : 0.62, ease: 'power3.out', stagger: porPalavra ? 0.07 : 0.016, delay: atraso, clearProps: 'filter',
          scrollTrigger: el.hasAttribute('data-split-agora') ? null : { trigger: el, start: 'top 86%' } });
      } });
  }

  /* ── tinta (Keel): palavras acendem uma a uma enquanto o bloco sobe de 73% a 33% da tela; reversível ── */
  function tinta() {
    // regra do Paulo: nada translúcido parado na tela. Palavras entram uma vez e ficam 100% sólidas.
    $$('[data-tinta]').forEach((el) => {
      const s = SplitText.create(el, { type: 'words' });
      if (R) return;
      gsap.from(s.words, { y: '0.3em', opacity: 0, filter: 'blur(6px)', duration: 0.7, stagger: 0.035, ease: 'power3.out', clearProps: 'transform,opacity,filter',
        scrollTrigger: { trigger: el, start: 'top 82%', once: true } });
    });
  }


  /* ── abertura: cortina + contador (só na 1ª visita da sessão) ── */
  function abertura() {
    const intro = document.querySelector('[data-intro]');
    const heroTit = $$('[data-split-agora]');
    if (!intro || R) { intro && intro.remove(); heroTit.forEach((t) => montarTitulo(t)); return; }
    let visto = false; try { visto = sessionStorage.getItem('intro') === '1'; sessionStorage.setItem('intro', '1'); } catch {}
    const num = intro.querySelector('[data-intro-num]');
    const tl = gsap.timeline({ onComplete: () => intro.remove() });
    if (visto) tl.to(intro, { autoAlpha: 0, duration: 0.4 });
    else {
      const o = { v: 0 };
      tl.to(o, { v: 100, duration: 1.4, ease: 'power2.inOut', onUpdate: () => num && (num.textContent = String(Math.round(o.v)).padStart(3, '0')) })
        .to(intro.querySelector('[data-intro-marca]'), { yPercent: -120, duration: 0.7, ease: E.io }, '-=.15')
        .to(intro, { clipPath: 'inset(0 0 100% 0)', duration: 1.05, ease: E.io }, '-=.35');
    }
    heroTit.forEach((t, i) => montarTitulo(t, (visto ? 0.1 : 1.85) + i * 0.12));
    gsap.from('[data-hero-in]', { y: 40, opacity: 0, stagger: 0.09, duration: 1.2, delay: visto ? 0.3 : 2.15 });
    gsap.from('[data-hero-midia]', { scale: 1.18, clipPath: 'inset(18% 12% 18% 12% round 28px)', duration: 1.8, ease: E.io, delay: visto ? 0 : 1.55 });
  }

  /* ── revelações no scroll ── */
  function revelacoes() {
    tinta();
    if (!R) $$('[data-hero-midia]').forEach((m) => gsap.to(m, { clipPath: 'inset(4% 3% 0% 3% round 36px)', scale: 0.96, ease: 'none',
      scrollTrigger: { trigger: m, start: 'top top', end: 'bottom top', scrub: true } }));
    $$('[data-split]').forEach((el) => montarTitulo(el));
    $$('[data-reveal]').forEach((el) => {
      const filhos = el.dataset.reveal === 'stagger' ? el.children : el;
      gsap.from(filhos, { y: 48, opacity: 0, filter: 'blur(8px)', duration: 1.2, stagger: 0.08,
        scrollTrigger: { trigger: el, start: 'top 85%' }, clearProps: 'filter' });
    });
    $$('[data-mascara]').forEach((el) => gsap.from(el, { clipPath: 'inset(100% 0 0 0 round 24px)', duration: 1.4, ease: E.io,
      scrollTrigger: { trigger: el, start: 'top 82%' } }));
    if (R) return;
    $$('[data-parallax]').forEach((el) => gsap.fromTo(el, { yPercent: -(+el.dataset.parallax || 12) }, { yPercent: +el.dataset.parallax || 12, ease: 'none',
      scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
    $$('[data-escala]').forEach((el) => gsap.fromTo(el, { scale: 0.86, borderRadius: '48px' }, { scale: 1, borderRadius: '0px', ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 20%', scrub: true } }));
  }

  /* ── contador ── */
  $$('[data-contar]').forEach((el) => {
    const fim = parseFloat(el.dataset.contar), dec = (el.dataset.contar.split(/[.,]/)[1] || '').length, o = { v: 0 };
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => gsap.to(o, { v: fim, duration: 2, ease: 'power2.out',
      onUpdate: () => (el.textContent = o.v.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec })) }) });
  });

  /* ── seção horizontal presa (desktop) ── */
  ScrollTrigger.matchMedia({ '(min-width: 900px)': () => {
    if (R) return;
    $$('[data-horizontal]').forEach((sec) => {
      const trilho = sec.querySelector('[data-trilho]');
      const dist = () => trilho.scrollWidth - innerWidth + 80;
      gsap.to(trilho, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true } });
    });
    // pilha de cartões (card-stack): cada cartão prende e o anterior encolhe
    $$('[data-pilha] > *').forEach((c, i, arr) => {
      if (i === arr.length - 1) return;
      gsap.to(c, { scale: 0.94, ease: 'none',
        scrollTrigger: { trigger: arr[i + 1], start: 'top bottom', end: 'top 18%', scrub: true } });
    });
  } });

  /* ── marquee infinito com inclinação pela velocidade ── */
  $$('[data-marquee]').forEach((m) => {
    const faixa = m.firstElementChild;
    [...faixa.children].forEach((n) => { if (n.classList.contains('sep') || !n.textContent.trim().replace(/[·•]/g, '')) faixa.removeChild(n); });
    [...faixa.children].forEach((n) => { const t = n.textContent.trim(); n.textContent = t.charAt(0).toLocaleUpperCase('pt-BR') + t.slice(1);
      const d = document.createElement('i'); d.className = 'sep'; d.setAttribute('aria-hidden', 'true'); n.after(d); });
    faixa.append(...[...faixa.children].map((n) => n.cloneNode(true)));
    const tw = gsap.to(faixa, { xPercent: -50, duration: +m.dataset.marquee || 28, ease: 'none', repeat: -1 });
    if (R) return tw.pause();
    let skew = gsap.quickTo(faixa, 'skewX', { duration: 0.5, ease: 'power3' });
    ScrollTrigger.create({ onUpdate: (s) => { const v = s.getVelocity(); tw.timeScale(1 + Math.min(Math.abs(v) / 600, 4) * Math.sign(v || 1)); skew(gsap.utils.clamp(-8, 8, v / -300)); } });
  });

  /* ── interações de ponteiro (só desktop) ── */
  if (!TOQUE && !R) {
    // botões magnéticos
    $$('[data-magnetico]').forEach((b) => {
      const f = +b.dataset.magnetico || 0.35, dentro = b.querySelector('span') || b;
      const xb = gsap.quickTo(b, 'x', { duration: 0.6, ease: 'elastic.out(1,.4)' }), yb = gsap.quickTo(b, 'y', { duration: 0.6, ease: 'elastic.out(1,.4)' });
      const xi = gsap.quickTo(dentro, 'x', { duration: 0.6 }), yi = gsap.quickTo(dentro, 'y', { duration: 0.6 });
      b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2;
        xb(dx * f); yb(dy * f); if (dentro !== b) { xi(dx * f * 0.5); yi(dy * f * 0.5); } });
      b.addEventListener('pointerleave', () => { xb(0); yb(0); if (dentro !== b) { xi(0); yi(0); } });
    });
    // spotlight (21st spotlight-card): luz segue o cursor via variáveis CSS
    $$('[data-spot]').forEach((c) => c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px');
    }));
    // inclinação 3D
    $$('[data-tilt]').forEach((c) => {
      const rx = gsap.quickTo(c, 'rotationX', { duration: 0.8 }), ry = gsap.quickTo(c, 'rotationY', { duration: 0.8 });
      gsap.set(c, { transformPerspective: 900 });
      c.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 10); rx(-((e.clientY - r.top) / r.height - 0.5) * 10); });
      c.addEventListener('pointerleave', () => { rx(0); ry(0); });
    });
    // prévia flutuante ao passar na lista (21st hover-preview)
    $$('[data-previa-lista]').forEach((lista) => {
      const box = document.createElement('div'); box.className = 'previa-flutua'; document.body.append(box);
      const x = gsap.quickTo(box, 'x', { duration: 0.55, ease: 'power3' }), y = gsap.quickTo(box, 'y', { duration: 0.55, ease: 'power3' });
      $$('[data-previa]', lista).forEach((it) => {
        it.addEventListener('pointerenter', () => { box.style.backgroundImage = `url(${it.dataset.previa})`; gsap.to(box, { scale: 1, opacity: 1, rotate: gsap.utils.random(-6, 6), duration: 0.5 }); });
        it.addEventListener('pointerleave', () => gsap.to(box, { scale: 0.6, opacity: 0, duration: 0.35 }));
      });
      lista.addEventListener('pointermove', (e) => { x(e.clientX - 140); y(e.clientY - 180); });
    });
    // cursor: ponto + anel com rótulo
    const cur = document.createElement('div'); cur.className = 'cursor'; cur.innerHTML = '<i></i><b></b>'; document.body.append(cur);
    const cx = gsap.quickTo(cur, 'x', { duration: 0.18 }), cy = gsap.quickTo(cur, 'y', { duration: 0.18 });
    addEventListener('pointermove', (e) => { cx(e.clientX); cy(e.clientY); }, { passive: true });
    document.addEventListener('pointerover', (e) => {
      const alvo = e.target.closest('a,button,[data-cursor]');
      cur.classList.toggle('grande', !!alvo);
      cur.querySelector('b').textContent = alvo?.dataset.cursor || '';
    });
  }

  /* ── caminhos animados de fundo (21st background-paths, em SVG puro) ── */
  $$('[data-caminhos]').forEach((box) => {
    const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 696 316'); svg.setAttribute('preserveAspectRatio', 'xMidYMid slice'); svg.setAttribute('aria-hidden', 'true');
    for (const pos of [1, -1]) for (let i = 0; i < 24; i++) {
      const p = document.createElementNS(ns, 'path');
      p.setAttribute('d', `M-${380 - i * 5 * pos} -${189 + i * 6}C-${380 - i * 5 * pos} -${189 + i * 6} -${312 - i * 5 * pos} ${216 - i * 6} ${152 - i * 5 * pos} ${343 - i * 6}C${616 - i * 5 * pos} ${470 - i * 6} ${684 - i * 5 * pos} ${875 - i * 6} ${684 - i * 5 * pos} ${875 - i * 6}`);
      p.setAttribute('stroke-width', String(0.5 + i * 0.03)); p.setAttribute('stroke-opacity', String(0.08 + i * 0.012)); p.setAttribute('pathLength', '1');
      svg.append(p);
      if (!R) gsap.fromTo(p, { strokeDasharray: '0.3 1', strokeDashoffset: 0 }, { strokeDashoffset: -1.3, duration: 18 + Math.random() * 12, ease: 'none', repeat: -1, delay: -Math.random() * 20 });
    }
    box.append(svg);
  });

  /* ── serviços (Fuelplate): seção presa, o scroll percorre os serviços com snap; nome SEMPRE visível ──
     Marcação: <section data-servicos><div class="sv-nav"></div><div class="sv-palco"><article class="sv-item"><figure>…</figure><div class="sv-txt"><h3>…</h3><p>…</p></div></article>…</div></section>
     Desktop ≥900px: preso, um serviço ativo por vez + abas numeradas com barra de progresso. Mobile: lista empilhada (cada card com nome). */
  $$('[data-servicos]').forEach((sec) => {
    const itens = $$('.sv-item', sec), n = itens.length, nav = sec.querySelector('.sv-nav');
    if (!n || !nav) return;
    const abas = itens.map((it, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'sv-aba';
      b.innerHTML = `<span class="sv-n">${String(i + 1).padStart(2, '0')}</span><span class="sv-nome">${it.querySelector('h3').textContent}</span><i></i>`;
      nav.append(b); return b;
    });
    let atual = -1, trig = null;
    const ativar = (i) => {
      if (i === atual) return; atual = i;
      itens.forEach((it, k) => it.classList.toggle('ativo', k === i));
      abas.forEach((b, k) => b.classList.toggle('ativo', k === i));
      const it = itens[i];
      if (!R && matchMedia('(min-width:900px)').matches) {
        gsap.fromTo(it.querySelector('figure img'), { scale: 1.12 }, { scale: 1, duration: 1.2, ease: 'expo.out', overwrite: true });
        gsap.fromTo(it.querySelectorAll('.sv-txt > *'), { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.07, ease: 'power3.out', overwrite: true });
      }
    };
    ativar(0);
    ScrollTrigger.matchMedia({
      '(min-width: 900px)': () => {
        sec.classList.add('sv-preso');
        trig = ScrollTrigger.create({ trigger: sec, start: 'top top', end: '+=' + n * 70 + '%', pin: true, anticipatePin: 1,
          snap: R ? false : { snapTo: (v) => (Math.min(n - 1, Math.floor(v * n)) + 0.5) / n, duration: { min: 0.2, max: 0.6 }, delay: 0.15, ease: 'power2.inOut' },
          onUpdate: (st) => { const i = Math.min(n - 1, Math.floor(st.progress * n)); ativar(i);
            abas.forEach((b, k) => b.style.setProperty('--p', k < i ? 1 : k > i ? 0 : st.progress * n - i)); } });
        abas.forEach((b, i) => b.onclick = () => { const y = trig.start + (trig.end - trig.start) * (i + 0.5) / n; lenis ? lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: 'smooth' }); });
        return () => { sec.classList.remove('sv-preso'); trig = null; };
      },
    });
  });

  /* ── legenda fixa (Alto): o item que cruza o meio da tela dá nome à legenda ── */
  $$('[data-legenda]').forEach((leg) => {
    const alvo = document.querySelector(leg.dataset.legenda) || leg.parentElement;
    $$('[data-legenda-item]', alvo).forEach((it) => ScrollTrigger.create({ trigger: it, start: 'top 58%', end: 'bottom 42%', horizontal: false,
      onToggle: (st) => { if (!st.isActive) return; leg.textContent = it.dataset.legendaItem; if (!R) gsap.fromTo(leg, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, overwrite: true }); } }));
  });

  /* ── depoimentos (Keel): troca a cada 6s, pausa em hover/foco ── */
  $$('[data-depoimentos]').forEach((box) => {
    const ds = [...box.children]; if (ds.length < 2) return;
    let i = 0, pausa = false;
    ds.forEach((d, k) => gsap.set(d, { autoAlpha: k ? 0 : 1, xPercent: k ? 8 : 0 }));
    box.addEventListener('pointerenter', () => (pausa = true)); box.addEventListener('pointerleave', () => (pausa = false));
    box.addEventListener('focusin', () => (pausa = true)); box.addEventListener('focusout', () => (pausa = false));
    setInterval(() => {
      if (pausa || R || document.hidden) return;
      const a = ds[i]; i = (i + 1) % ds.length; const b = ds[i];
      gsap.to(a, { autoAlpha: 0, xPercent: -8, duration: 1, ease: 'power3.inOut' });
      gsap.fromTo(b, { autoAlpha: 0, xPercent: 8 }, { autoAlpha: 1, xPercent: 0, duration: 1, ease: 'power3.out' });
      gsap.from(b.querySelectorAll('cite'), { y: 12, opacity: 0, duration: 0.6, delay: 0.2 });
    }, 6000);
  });

  /* ── SVG que se desenha com o scroll (Kite) ── */
  $$('[data-desenhar] path').forEach((p) => { const L = p.getTotalLength(); gsap.fromTo(p, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, ease: 'none',
    scrollTrigger: { trigger: p.closest('[data-desenhar]'), start: 'top 85%', end: 'bottom 40%', scrub: true } }); });

  /* ── perguntas (FAQ) com altura animada ── */
  $$('details[data-faq]').forEach((d) => {
    const s = d.querySelector('summary'), corpo = d.querySelector('.faq-corpo');
    s.addEventListener('click', (e) => {
      e.preventDefault();
      if (d.open) gsap.to(corpo, { height: 0, opacity: 0, duration: 0.45, ease: E.io, onComplete: () => d.removeAttribute('open') });
      else { d.setAttribute('open', ''); gsap.fromTo(corpo, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.6, ease: E.io }); }
    });
  });

  // fontes prontas → recalcula as medidas antes de animar
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { abertura(); revelacoes(); ScrollTrigger.refresh(); });
  window.NortonMotor = { lenis };
})();
