(() => {
  'use strict';
  const art = new URL('climb/', document.currentScript.src);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // The paintings of a scene load when the reader comes near it.
  const near = (box, run) => new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); box.querySelectorAll('image[data-href]').forEach(i => i.setAttribute('href', i.dataset.href)); run?.(); } }, {rootMargin: '90% 0px'}).observe(box);
  const stage = document.querySelector('.stage'), ascent = document.querySelector('.ascent');
  if (stage) {
    const pole = stage.querySelector('.pole'), ladder = stage.querySelector('.ladder'), cat = stage.querySelector('.cat');
    const steps = [...stage.querySelectorAll('.steps li')], n = steps.length, PER = 2, TOP = (n - 1) * PER;
    const rtl = document.documentElement.dir === 'rtl', base = rtl ? 'בסיס' : 'Start';
    const add = (cls, y, inner, h) => { const e = document.createElement('div'); e.className = cls; e.style.top = `calc(var(--s) * ${-y})`; if (h) e.style.height = `calc(var(--s) * ${h})`; e.innerHTML = inner; ladder.append(e); return e; };
    add('rail l', TOP + 2.55, '', TOP + 3.4); add('rail r', TOP + 2.55, '', TOP + 3.4);
    const boards = steps.map((s, i) => add('board', i * PER + 2.5, s.querySelector('h3').innerHTML));
    boards[n - 1].style.top = `calc(var(--s) * ${-(TOP + 2.02)})`;
    for (let i = 0; i <= TOP + 1; i++) add('rung', i, `<img loading="lazy" width="720" height="88" src="${art}scene/rung.webp" alt=""><b>${i || base}</b>`);
    add('top-star', TOP + 3.05, `<img loading="lazy" src="${art}star.svg" alt="">`);
    const part = c => cat.querySelector(c), limb = {al: part('.arm-l'), ar: part('.arm-r'), ll: part('.leg-l'), lr: part('.leg-r')};
    const head = part('.head'), iris = [...cat.querySelectorAll('.iris')], far = ['c1', 'c2', 'c3', 'c4'].map(c => stage.querySelector('.' + c)), land = stage.querySelector('.land'), sun = stage.querySelector('.sun');
    const S = 405, ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
    // A paw holds its rung, lets go at `off`, reaches up to `peak` and takes the next rung on its way down.
    const hold = (p, y0, off, peak) => { const on = 1 - (y0 - peak) / S; if (p <= off) return y0 + S * p; if (p >= on) return y0 - S * (1 - p); const a = y0 + S * off; return a + (peak - a) * ease((p - off) / (on - off)); };
    const arm = (g, sx, sy, x, y) => { const dx = x - sx, dy = y - sy, a = Math.atan2(-dx, dy) * 57.2958, k = Math.max(.8, Math.min(1.32, Math.hypot(dx, dy) / 129)); g.setAttribute('transform', `translate(${sx} ${sy}) rotate(${a.toFixed(1)}) scale(1 ${k.toFixed(3)}) translate(${-sx} ${-sy})`); };
    const leg = (g, sx, y, turn) => { const k = Math.max(.5, (y - 578) / 157); g.setAttribute('transform', `translate(${sx} 578) rotate(${turn.toFixed(1)}) scale(1 ${k.toFixed(3)}) translate(${-sx} -578)`); };
    // The stage stops under the page's menu.
    const under = () => still ? 0 : parseFloat(getComputedStyle(stage).top) || 0;
    let bar = 0, s = 120, foot = 0, now = -1, active = -1, ticking = false;
    function pose(c) {
      const k = Math.floor(c), p = c - k, wave = Math.sin(Math.PI * p), side = k % 2 ? -1 : 1;
      const L = hold(p, 330, .06, 262), R = hold(p, 330, .2, 276), a = side > 0 ? L : R, b = side > 0 ? R : L;
      arm(limb.al, 141, 452, 47 - (a > 330 ? 6 : 0), a); arm(limb.ar, 341, 452, 435 + (b > 330 ? 6 : 0), b);
      const f1 = hold(p, 735, .1, 652), f2 = hold(p, 735, .02, 632), l = side > 0 ? f1 : f2, r = side > 0 ? f2 : f1;
      leg(limb.ll, 153, l, (735 - Math.min(735, l)) * .22); leg(limb.lr, 329, r, -(735 - Math.min(735, r)) * .22);
      const bob = -Math.sin(p * Math.PI * 2) * 7;
      cat.style.transform = `translate3d(${s * .155}px,${foot - s * 735 / S + bob * s / S}px,0) rotate(${(side * wave * 2.2).toFixed(2)}deg)`;
      head.setAttribute('transform', `rotate(${(-side * wave * 4).toFixed(2)} 245 410)`);
      const up = Math.min(1, wave * 1.6 + (c >= TOP - .02 ? 1 : 0)) * -9; iris.forEach(e => e.setAttribute('transform', `translate(${(wave < .05 ? (rtl ? 5 : 5) : 0)} ${up.toFixed(1)})`));
    }
    function draw(c) {
      ladder.style.transform = `translate3d(0,${foot + c * s}px,0)`;
      land.style.transform = `translate3d(0,${c * s * .8}px,0)`; sun.style.transform = `translate3d(0,${c * s * .06}px,0)`;
      far.forEach((e, i) => e.style.transform = `translate3d(0,${c * s * (.22 + .07 * (i % 2))}px,0)`);
      boards.forEach((e, i) => e.classList.toggle('passed', c > i * PER + .35 && i < n - 1));
      cat.classList.toggle('glad', c > TOP - .04); pose(c);
    }
    function fit() {
      const h = pole.clientHeight, w = pole.clientWidth, wide = innerWidth > 960; bar = under();
      s = Math.min(wide ? 182 : 118, h / 4.55, w / (wide ? 5.4 : 3)); foot = h - s * .62;
      const x = wide ? (rtl ? w * .235 : w * .765) : w * .5;
      pole.style.setProperty('--s', s + 'px'); pole.style.transform = `translateX(${x - s * .91}px)`; now = -1; tick();
    }
    function target() {
      const r = ascent.getBoundingClientRect(), room = r.height - innerHeight + bar; if (room < 9) return 0;
      const q = Math.max(0, Math.min(1, (bar - r.top) / room)) * (n - 1), i = Math.min(n - 2, Math.floor(q)), f = q - i;
      show(f >= .5 ? i + 1 : i); return PER * (i + ease((f - .2) / .6));
    }
    function show(i) { if (i === active) return; active = i; steps.forEach((e, k) => e.classList.toggle('on', k === i)); }
    function tick() { ticking = false; const t = target(); if (now < 0) now = t; now += (t - now) * .2; if (Math.abs(t - now) < .002) now = t; draw(now); if (now !== t) ask(); }
    function ask() { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }
    stage.classList.add('ready', still ? 'still' : 'live'); near(stage, () => pole.classList.add('drawn'));
    fit(); addEventListener('resize', fit); if (!still) addEventListener('scroll', ask, {passive: true});
    // A link to a step brings the page to that point of the climb.
    const open = () => { const m = /^#step-(\d)$/.exec(location.hash); if (m && !still) { const r = ascent.getBoundingClientRect(); scrollTo({top: scrollY + r.top - bar + (r.height - innerHeight + bar) * (m[1] - 1) / (n - 1), behavior: 'instant'}); } };
    // After the browser's own jump to the anchor.
    const later = () => requestAnimationFrame(() => requestAnimationFrame(open));
    addEventListener('hashchange', later); document.readyState === 'complete' ? later() : addEventListener('load', later);
    new IntersectionObserver(([e]) => stage.classList.toggle('seen', e.isIntersecting)).observe(stage);
  }
  const plant = document.querySelector('.plant');
  if (plant) {
    near(plant);
    const facts = JSON.parse(plant.dataset.facts), lines = plant.querySelectorAll('.sign text'), said = plant.querySelector('.fact'), why = plant.querySelector('.why'), picks = [...plant.querySelectorAll('.answers button')];
    const he = document.documentElement.lang === 'he'; let at = 0;
    const set = () => { lines[0].textContent = facts[at][0]; lines[1].textContent = facts[at][1]; said.textContent = facts[at][0] + ' ' + facts[at][1]; plant.classList.remove('right', 'wrong'); picks.forEach(b => { b.className = ''; b.removeAttribute('aria-disabled'); }); why.textContent = ''; };
    // A marked answer keeps the keyboard's place, so it is not a disabled button.
    picks.forEach(b => b.addEventListener('click', () => {
      if (b.hasAttribute('aria-disabled')) return;
      const good = +b.dataset.a === facts[at][2]; plant.classList.remove('right', 'wrong'); void plant.offsetWidth; plant.classList.add(good ? 'right' : 'wrong');
      picks.forEach(o => { o.className = +o.dataset.a === facts[at][2] ? 'good' : o === b ? 'off' : ''; o.setAttribute('aria-disabled', 'true'); });
      why.innerHTML = '<b></b><span></span>'; why.firstChild.textContent = he ? (good ? 'צדקתם, תודה על העזרה!' : 'רגע, בודקים שוב.') : (good ? 'You got it. Thanks for helping!' : 'Let’s check that again.'); why.lastChild.textContent = facts[at][3];
    }));
    plant.querySelector('.next-fact').addEventListener('click', () => { at = (at + 1) % facts.length; set(); });
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { plant.classList.add('arrived'); o.disconnect(); } }, {threshold: .25}).observe(plant);
  }
})();
