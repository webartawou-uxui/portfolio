{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, mix = (a, b, t) => a + (b - a) * t, lim = v => Math.min(1, Math.max(0, v));
const ease = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2, uah = n => Math.round(n).toLocaleString('uk-UA').replace(/\s/g, ' ') + ' ₴';

// ---- isometric cubes, the shape of the Wink mark. A cube is [x, y, z, palette?], drawn from back to front
const S3 = .8660254, P = { dk: ['#3d3d3d', '#0a0a0a', '#202020'], lm: ['#cbff8a', '#8fd63a', '#a3ea48'], gr: ['#3a3a3a', '#1c1c1c', '#292929'], wh: ['#ffffff', '#a8a8a8', '#d4d4d4'], off: ['#c4c4c4', '#a0a0a0', '#b2b2b2'], bl: ['#8dbaff', '#3f78cf', '#6ea8ff'], ye: ['#ffd67e', '#cf9722', '#ffc247'], ok: ['#74eebb', '#23a56e', '#3ddc97'] };
const cubes = (list, pal, s = 40) => {
  const xs = [], ys = [];
  const body = [...list].sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]).map((c, n) => {
    const p = P[c[3] || pal], x = (c[0] - c[1]) * s * S3, y = (c[0] + c[1]) * s / 2 - c[2] * s, a = s * S3, b = s / 2;
    xs.push(x - a, x + a); ys.push(y, y + 2 * s);
    return `<g class="q" style="--n:${n}" stroke-width=".6" stroke-linejoin="round"><path fill="${p[0]}" stroke="${p[0]}" d="M${x} ${y}l${a} ${b}l${-a} ${b}l${-a} ${-b}z"/><path fill="${p[1]}" stroke="${p[1]}" d="M${x - a} ${y + b}l${a} ${b}v${s}l${-a} ${-b}z"/><path fill="${p[2]}" stroke="${p[2]}" d="M${x + a} ${y + b}l${-a} ${b}v${s}l${a} ${-b}z"/></g>`;
  }).join('');
  const l = Math.min(...xs), t = Math.min(...ys);
  return `<svg viewBox="${l} ${t} ${Math.max(...xs) - l} ${Math.max(...ys) - t}" aria-hidden="true">${body}</svg>`;
};
const SETS = {
  coverL: [[0,0,0],[1,0,0],[0,1,0],[0,0,1],[1,1,0],[2,0,0],[0,2,0]], coverR: [[0,0,0],[0,1,0],[0,2,0],[0,0,1],[0,1,1],[0,0,2],[1,1,0],[1,0,0]],
  side: [[0,0,0],[0,1,0],[0,2,0],[0,0,1],[0,1,1],[0,0,2],[1,1,0]], phL: [[0,0,0],[1,0,0],[2,0,0],[0,1,0],[0,0,1],[1,0,1],[1,1,0]], phR: [[0,0,0],[0,1,0],[0,2,0],[0,0,1],[0,1,1],[1,1,0]],
  a: [[0,0,0],[1,0,0],[0,1,0],[0,0,1]], b: [[0,0,0,'lm'],[0,1,0,'lm'],[0,0,1,'lm'],[0,2,0,'lm']], c: [[0,0,0,'gr'],[1,0,0,'gr'],[1,0,1,'gr']], d: [[0,0,0],[0,0,1],[0,1,0],[1,0,0]],
  endR: [[0,0,0],[0,1,0],[0,2,0],[0,0,1],[0,1,1],[0,0,2],[1,1,0]] };
$$('.cubes').forEach(e => { e.innerHTML = cubes(SETS[e.dataset.c], 'dk'); });
$('#ppl').innerHTML = cubes([0,1,2,3,4,5,6,7].map(i => [i * 1.08, -i * 1.08, 0, i < 7 ? 'dk' : 'off']), 'dk');

const segs = (el, n, f) => { el.innerHTML = Array.from({ length: n }, (_, i) => `<i style="--n:${i}" class="${i < f ? 'f' : ''}"></i>`).join(''); };
segs($('#seg'), 20, 12);

// ---- things that run only while they are on the screen
const live = new Map(), seen = new IntersectionObserver(l => l.forEach(e => { live.set(e.target, e.isIntersecting); if (e.target.dataset.play !== undefined && !calm) e.target.classList.toggle('on', e.isIntersecting); }), { threshold: .25 });
const once = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('go'); once.unobserve(e.target); } }), { threshold: .2 });
$$('[data-play],#flow,#roles').forEach(e => seen.observe(e));
if (!calm) $$('.cubes,#ppl,#bars').forEach(e => once.observe(e));
const every = (el, ms, fn) => { if (!calm) setInterval(() => live.get(el) && !document.hidden && fn(), ms); };

// ---- sum in the queue grows when the flying number lands
{ const s = $('.s1'), n = $('.n1'); $('.fly').addEventListener('animationstart', () => tick()); let raf;
  const tick = () => { if (!s.classList.contains('on')) return; const t = ($('.fly').getAnimations()[0]?.currentTime || 0) % 5000; n.textContent = uah(mix(25800, 34800, ease(lim((t - 2250) / 500))) * (t > 4900 ? 25800 / 34800 : 1)); raf = requestAnimationFrame(tick); };
}

// ---- the path of a task
{ const box = $('#tw'), names = ['В роботі', 'На перевірці', 'До виплати', 'Оплачено'], pal = ['wh', 'bl', 'ye', 'ok'];
  const say = ['Про ціну домовились одразу. Бюджет ще цілий.', 'Роботу здали. Гроші стоять на місці, поки її не прийняли.', 'Роботу прийняли. 14 500 ₴ пішли з бюджету в чергу.', 'Оплату записали. Можна видихнути.'];
  box.innerHTML = names.map((n, i) => `<button type="button">${cubes(Array.from({ length: i + 1 }, (_, k) => [0, 0, k]), pal[i])}<b>${n}</b></button>`).join('');
  $$('svg', box).forEach(s => s.lastElementChild.classList.add('top'));
  segs($('#bseg'), 40, 34); let at = 0, was = 68000, hold = 0;
  const go = i => { at = i; $$('button', box).forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('was', k < i); b.setAttribute('aria-pressed', k === i); }); $('#say').textContent = say[i];
    $$('#bseg i').forEach((s, k) => { s.className = k < 27 || (k < 34 && i < 2) ? 'f' : k < 34 ? (i === 2 ? 'g' : 'z') : ''; });
    const to = i < 2 ? 68000 : 53500, from = was, t0 = performance.now(); was = to; const run = t => { const p = calm ? 1 : lim((t - t0) / 600); $('#bud').textContent = uah(mix(from, to, ease(p))); if (p < 1) requestAnimationFrame(run); }; run(t0); };
  $$('button', box).forEach((b, i) => b.addEventListener('click', () => { hold = 4; go(i); })); go(0);
  every($('#flow'), 2400, () => hold ? hold-- : go((at + 1) % 4));
}

// ---- dates, IBAN, roles
{ const draw = k => { $('#days').innerHTML = [28, 29, 30, 31, 1, 2, 3].map((d, i) => `<span class="${i === 3 ? 'td' : ''} ${(k === 'p' ? i > 3 : i < 3) ? 'no' : ''}">${d}</span>`).join(''); $('#dsay').textContent = k === 'p' ? 'Заплатити можна сьогодні або раніше' : 'Дедлайн можна поставити на сьогодні або пізніше'; $$('#fcal button').forEach(b => { b.classList.toggle('on', b.dataset.k === k); b.setAttribute('aria-pressed', b.dataset.k === k); }); };
  let k = 'p', hold = 0; draw(k); $$('#fcal button').forEach(b => b.addEventListener('click', () => { hold = 3; draw(k = b.dataset.k); })); every($('#fcal'), 2800, () => hold ? hold-- : draw(k = k === 'p' ? 'd' : 'p'));
  const full = '213223130000026007233566001', out = $('#iban'), txt = $('#isay'); let n = 27;
  const show = () => { const s = 'UA' + full.slice(0, n); out.textContent = s.replace(/(.{4})(?=.)/g, '$1 '); txt.textContent = n < 27 ? `Після UA має бути 27 цифр, зараз ${n}` : 'Усе на місці'; txt.className = n < 27 ? '' : 'ok'; };
  show(); every($('#fib'), 110, () => { n = n >= 48 ? 0 : n + 1; const r = n; n = Math.min(n, 27); show(); n = r; });
  const rs = ['Черга зібрана за людьми. Видно, кому й за що платити.', 'Лише свої задачі й суми. Чужих цін і маржі не видно.'], role = i => { $('.rl').classList.toggle('two2', !!i); $$('#roles button').forEach((b, j) => { b.classList.toggle('on', i === j); b.setAttribute('aria-pressed', i === j); }); $('#rsay').textContent = rs[i]; };
  let r = 0, rh = 0; $$('#roles button').forEach((b, i) => b.addEventListener('click', () => { rh = 1e9; role(r = i); })); every($('#roles'), 4200, () => rh ? rh-- : role(r = 1 - r));
}

// ---- before and after by hand; it nudges once to show that it moves
{ const c = $('#cmp'), r = $('#cmpr'), set = v => c.style.setProperty('--x', v + '%'); let used = calm; r.addEventListener('input', () => { used = true; set(r.value); });
  const io = new IntersectionObserver(l => { if (!l[0].isIntersecting) return; io.disconnect(); const t0 = performance.now(), f = t => { if (used) return; const p = lim((t - t0) / 2600), v = 50 + 38 * Math.sin(p * Math.PI * 2); set(v); r.value = v; if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }, { threshold: .6 }); io.observe(c);
}

// ---- moves tied to the scroll
{ const m = $('#merge'), row = $('.row', m), cells = $$('.cell', m), stage = $('.stage', m), pan = $('.pan'), wipe = $('#wipe'), ph = $$('.scr'), rolesW = $('.rl'); let due = false;
  const frame = () => { due = false; const H = innerHeight, small = innerWidth <= 820;
    const b = m.getBoundingClientRect();
    if (b.top < H && b.bottom > 0) { const p = ease(lim((-b.top / (b.height - H) - .08) / .62)); row.style.setProperty('--p', p); stage.style.setProperty('--a', lim((p - .8) * 5));
      cells.forEach(c => { const [x, y, r] = c.dataset[small ? 's' : 'm'].split(',').map(Number); c.style.transform = `translate(${x * (1 - p) * (small ? 1 : innerWidth / 100)}px,${y * (1 - p)}px) rotate(${r * (1 - p)}deg)`; }); }
    const img = pan.firstElementChild; if (scrollY < H * 1.5) img.style.transform = `translateY(${-Math.max(0, img.offsetHeight - pan.clientHeight) * lim(scrollY / (H * .7))}px)`;
    const w = wipe.getBoundingClientRect(); if (w.top < H && w.bottom > 0) wipe.style.setProperty('--y', 100 * (1 - lim((H * .5 - w.top) / (w.height * .75))) * -1 + 100 + '%');
    ph.forEach((d, i) => { const q = d.getBoundingClientRect(); if (q.top < H && q.bottom > 0) { const t = lim((H - q.top) / (H + q.height) * 1.5 - .35 - i * .05), g = d.firstElementChild; g.style.transform = `translateY(${-Math.max(0, g.offsetHeight - 700) * t * .8}px)`; } });
    const rr = rolesW.getBoundingClientRect(); if (rr.top < H && rr.bottom > 0) { const e = rolesW.firstElementChild.firstElementChild, t = lim((H * .4 - rr.top) / rr.height); e.style.top = -(e.offsetHeight - rr.height) * t + 'px'; }
  };
  const fit = new ResizeObserver(l => l.forEach(e => e.target.style.setProperty('--k', e.contentRect.width / 426))); $$('.ph').forEach(e => fit.observe(e));
  let still, last = 0; const fold = c => ph.forEach(d => d.style.setProperty('--c', c)); // Safari folds its bar while the page moves down
  const ask = () => { if (scrollY > last + 1) fold(1); else if (scrollY < last) fold(0); last = scrollY; clearTimeout(still); still = setTimeout(fold, 450, 0);  if (!due) { due = true; requestAnimationFrame(frame); } };
  if (calm) wipe.style.setProperty('--y', '50%'); else { addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); addEventListener('load', ask); frame(); }
}
}
