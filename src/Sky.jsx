/* Tonight's moon and the sky of constellations. */
import {useEffect, useRef, useState} from 'react';
import {SKY} from './data.js';
import {FIGURES} from './figures.js';
import {stateOf, isDue, openStar, dateText} from './store.js';

/* Moon phase from the mean synodic month, counted from the new moon of 6 Jan 2000, 18:14 UTC. Good to within about a day. */
export function moonNow(t = Date.now()) {
  const syn = 29.530588853, ref = Date.UTC(2000, 0, 6, 18, 14);
  const phase = ((((t - ref) / 864e5) % syn) + syn) % syn / syn;
  const lit = (1 - Math.cos(2 * Math.PI * phase)) / 2;
  const name = phase < 0.03 || phase > 0.97 ? 'New moon' : phase < 0.22 ? 'Waxing crescent' : phase < 0.28 ? 'First quarter' : phase < 0.47 ? 'Waxing gibbous'
    : phase < 0.53 ? 'Full moon' : phase < 0.72 ? 'Waning gibbous' : phase < 0.78 ? 'Last quarter' : 'Waning crescent';
  const toFull = ((0.5 - phase) % 1 + 1) % 1 * syn, nextFull = new Date(t + (toFull < 1 ? toFull + syn : toFull) * 864e5);
  return {phase, lit, name, nextFull};
}
export function moonCaption(m) {
  const pct = Math.round(m.lit * 100), full = dateText(m.nextFull, {month: 'short', day: 'numeric'});
  if (m.name === 'Full moon') return 'Full moon tonight.';
  if (m.name === 'New moon') return `New moon tonight. Full moon on ${full}.`;
  return `${m.name}, about ${pct}% lit. Full moon on ${full}.`;
}
function litPath(r, phase) {
  const waxing = phase < 0.5, k = Math.cos(2 * Math.PI * phase), rx = Math.max(0.01, Math.abs(k) * r);
  const limb = waxing ? 1 : 0, term = (waxing === (k > 0)) ? 0 : 1;
  return `M0 ${-r} A${r} ${r} 0 0 ${limb} 0 ${r} A${rx.toFixed(2)} ${r} 0 0 ${term} 0 ${-r} Z`;
}
export function Moon({size = 160, phase, label}) {
  const r = 50, p = phase == null ? moonNow().phase : phase, full = Math.abs(p - 0.5) < 0.03, none = p < 0.015 || p > 0.985;
  const id = 'm' + size;
  return (
    <svg className="moon" width={size} height={size} viewBox="-80 -80 160 160" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : 'true'}>
      <defs>
        <radialGradient id={id + 'g'}><stop offset="0" stopColor="#bcd6ff" stopOpacity=".38" /><stop offset=".55" stopColor="#8ab8ff" stopOpacity=".12" /><stop offset="1" stopColor="#8ab8ff" stopOpacity="0" /></radialGradient>
        <radialGradient id={id + 's'} cx="38%" cy="35%"><stop offset="0" stopColor="#ffffff" /><stop offset=".7" stopColor="#e6eeff" /><stop offset="1" stopColor="#c9d8f5" /></radialGradient>
        <clipPath id={id + 'c'}>{full ? <circle r={r} /> : <path d={litPath(r, p)} />}</clipPath>
      </defs>
      <circle r="78" fill={`url(#${id}g)`} />
      <circle r={r} fill="#172036" stroke="#3a4b74" strokeWidth="1.2" />
      <g fill="#223052" opacity=".9"><circle cx="-16" cy="-14" r="9" /><circle cx="14" cy="8" r="12" /><circle cx="-6" cy="22" r="6" /><circle cx="22" cy="-22" r="5" /><circle cx="-28" cy="10" r="4" /></g>
      {!none && <g clipPath={`url(#${id}c)`}>
        <circle r={r} fill={`url(#${id}s)`} />
        <circle cx="-16" cy="-14" r="9" fill="#c4d3ef" opacity=".55" />
        <circle cx="14" cy="8" r="12" fill="#c4d3ef" opacity=".45" />
        <circle cx="-6" cy="22" r="6" fill="#c4d3ef" opacity=".5" />
        <circle cx="22" cy="-22" r="5" fill="#c4d3ef" opacity=".45" />
      </g>}
    </svg>
  );
}
export function LogoMoon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 3.2A9 9 0 1 0 20.8 15 7.2 7.2 0 0 1 15.5 3.2Z" fill="#f3f6ff" /><circle cx="18.5" cy="5" r="1.1" fill="#8ab8ff" /></svg>;
}

function seeded(seed) { let s = seed; return () => (s = s * 16807 % 2147483647) / 2147483647; }
function useWidth(ref) {
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el); setW(el.clientWidth);
    return () => ro.disconnect();
  }, [ref]);
  return w;
}

/* Give a subject's topics their places in a real constellation. The shape's own stars come first. If there are more
   topics than that, fainter real stars nearby join in; if there are fewer, the rest of the shape stays as small plain stars. */
const placed = new Map();
function place(ci, n) {
  const id = ci + ':' + n;
  if (placed.has(id)) return placed.get(id);
  const f = FIGURES[ci % FIGURES.length], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  /* Brightest first, but well apart from each other where possible. */
  const choose = (from, count, taken, gap) => {
    const out = [];
    for (; out.length < count && gap > 1; gap *= .8)
      for (const p of from) if (out.length < count && !out.includes(p) && [...taken, ...out].every(q => dist(p, q) > gap)) out.push(p);
    return out;
  };
  const shape = f.figure, bright = [...shape].sort((a, b) => a[2] - b[2]);
  /* Real stars can sit almost on top of each other; only the brighter one of such a pair becomes a topic you can click. */
  const apart = bright.reduce((out, p) => out.every(q => dist(p, q) > 60) ? [...out, p] : out, []);
  let pts = n < apart.length ? choose(apart, n, [], 400) : [...apart, ...choose(f.extra, n - apart.length, shape, 200)];
  const r = seeded(ci * 97 + 13);
  while (pts.length < n) pts.push([r() * 1000, r() * 600, 6]);
  /* Number them along a path, so the next topic is a neighbouring star. */
  const path = [pts.reduce((a, b) => b[0] < a[0] ? b : a)];
  pts = pts.filter(p => p !== path[0]);
  while (pts.length) { const last = path[path.length - 1], next = pts.reduce((a, b) => dist(b, last) < dist(a, last) ? b : a); path.push(next); pts = pts.filter(p => p !== next); }
  /* Each point of the shape belongs to its topic, or to the nearest one, so a line lights up with the topics at its ends. */
  const owner = shape.map(p => { const i = path.indexOf(p); return i >= 0 ? i : path.reduce((m, q, j) => dist(q, p) < dist(path[m], p) ? j : m, 0); });
  const all = [...shape, ...path], xs = all.map(p => p[0]), ys = all.map(p => p[1]);
  const res = {f, path, owner, plain: shape.filter(p => !path.includes(p)), x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys)};
  placed.set(id, res);
  return res;
}

export function Sky({s}) {
  const box = useRef(null), W = useWidth(box);
  let svg = null;
  if (W) {
    const pad = W < 600 ? 4 : 16, top = 22, bottom = 64;
    const cols = W >= 1000 ? 5 : 2, rows = Math.ceil(SKY.length / cols);
    const H = top + bottom + rows * (W < 600 ? 196 : 240);
    const rw = (W - 2 * pad) / cols, rh = (H - top - bottom) / rows, dust = seeded(7);
    const parts = [];
    for (let i = 0; i < 170; i++) parts.push(<circle key={'d' + i} cx={(dust() * W).toFixed(1)} cy={(dust() * (H - bottom)).toFixed(1)} r={(dust() * .9 + .3).toFixed(2)} fill="#dbe7ff" opacity={(dust() * .4 + .08).toFixed(2)} />);
    SKY.forEach((c, ci) => {
      const rx = pad + (ci % cols) * rw, ry = top + Math.floor(ci / cols) * rh;
      const P = place(ci, c.stars.length), w = rw - (W < 600 ? 32 : 48), h = rh - 78;
      const k = Math.min(w / (P.x1 - P.x0), h / (P.y1 - P.y0), .3);
      const at = p => [rx + rw / 2 + (p[0] - (P.x0 + P.x1) / 2) * k, ry + 50 + h / 2 + (p[1] - (P.y0 + P.y1) / 2) * k];
      const key = i => c.id + '-' + i;
      P.f.edges.forEach(([i, j]) => {
        const a = at(P.f.figure[i]), b = at(P.f.figure[j]), both = s.lit.has(key(P.owner[i])) && s.lit.has(key(P.owner[j]));
        parts.push(<line key={'l' + c.id + i + '-' + j} x1={a[0].toFixed(1)} y1={a[1].toFixed(1)} x2={b[0].toFixed(1)} y2={b[1].toFixed(1)} stroke={both ? '#9cc4ff' : '#2a3860'} strokeOpacity={both ? .7 : 1} strokeWidth="1.2" />);
      });
      P.plain.forEach((p, i) => { const [x, y] = at(p); parts.push(<circle key={'p' + c.id + i} cx={x.toFixed(1)} cy={y.toFixed(1)} r="1.3" fill="#8e9cc0" />); });
      const spots = P.path.map(at);
      spots.forEach(([px, py], i) => {
        const p = {k: key(i), st: c.stars[i]}, near = Math.min(...spots.map((q, j) => j === i ? 99 : Math.hypot(q[0] - px, q[1] - py)));
        const st = stateOf(s, p.k), x = px.toFixed(1), y = py.toFixed(1), sel = s.ui.selected === p.k;
        if (st === 'lit') parts.push(<g key={'s' + p.k}><circle className={'halo' + (p.k === s.ui.popId ? ' pop' : isDue(s, p.k) ? ' twinkle' : '')} cx={x} cy={y} r="14" fill="url(#glow)" /><circle cx={x} cy={y} r="4.2" fill="#ffffff" /></g>);
        else if (st === 'ready') parts.push(<circle key={'s' + p.k} cx={x} cy={y} r="3.8" fill="#070b16" stroke="#8ab8ff" strokeOpacity=".9" strokeWidth="1.5" />);
        else parts.push(<circle key={'s' + p.k} cx={x} cy={y} r="3" fill="#56658f" />);
        if (sel) parts.push(<circle key={'o' + p.k} cx={x} cy={y} r="9" fill="none" stroke="#f3f6ff" strokeOpacity=".8" strokeWidth="1" />);
        parts.push(<circle key={'h' + p.k} className="hit" cx={x} cy={y} r={Math.min(12, near * .47).toFixed(1)} onClick={() => openStar(p.k, 'jump')}><title>{p.st}</title></circle>);
      });
      parts.push(<text key={'t' + c.id} className="lbl" textAnchor="middle" x={(rx + rw / 2).toFixed(1)} y={(ry + 14).toFixed(1)}>{c.name}</text>);
      parts.push(<text key={'z' + c.id} className="lbl2" textAnchor="middle" x={(rx + rw / 2).toFixed(1)} y={(ry + 31).toFixed(1)}>{P.f.name} · {P.f.month}</text>);
    });
    const g = seeded(31);
    let blades = '';
    for (let x = -4; x < W + 6; x += 5) { const h = 16 + g() * 40, lean = (g() - .5) * 14; blades += `M${x} ${H}L${(x + lean).toFixed(1)} ${(H - h).toFixed(1)}L${x + 4} ${H}Z`; }
    svg = (
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
        <defs><radialGradient id="glow"><stop offset="0" stopColor="#b9d6ff" stopOpacity=".7" /><stop offset="1" stopColor="#8ab8ff" stopOpacity="0" /></radialGradient>
          <linearGradient id="marsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a1122" /><stop offset="1" stopColor="#03050a" /></linearGradient></defs>
        {parts}
        <path d={blades} fill="url(#marsh)" />
      </svg>
    );
  }
  return <div className="sky" ref={box} aria-label="Ten real constellations of learning topics. Lit stars are the ones you have explored. Ringed stars are ready next.">{svg}</div>;
}
