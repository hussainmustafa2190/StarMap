/* Tonight's moon and the sky of constellations. */
import {useEffect, useRef, useState} from 'react';
import {SKY} from './data.js';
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

export function Sky({s}) {
  const box = useRef(null), W = useWidth(box);
  let svg = null;
  if (W) {
    const pad = W < 600 ? 10 : 24, top = 22, bottom = 64;
    const cols = W >= 1000 ? 5 : 2, rows = Math.ceil(SKY.length / cols);
    const H = top + bottom + rows * (cols === 2 ? 122 : 150);
    const rw = (W - 2 * pad) / cols, rh = (H - top - bottom) / rows, dust = seeded(7);
    const parts = [];
    for (let i = 0; i < 170; i++) parts.push(<circle key={'d' + i} cx={(dust() * W).toFixed(1)} cy={(dust() * (H - bottom)).toFixed(1)} r={(dust() * .9 + .3).toFixed(2)} fill="#dbe7ff" opacity={(dust() * .4 + .08).toFixed(2)} />);
    SKY.forEach((c, ci) => {
      const rx = pad + (ci % cols) * rw, ry = top + Math.floor(ci / cols) * rh;
      const nRows = Math.ceil(c.stars.length / (rw < 260 ? 6 : 8)), per = Math.ceil(c.stars.length / nRows);
      const gap = Math.min(42, (rh - 44) / Math.max(1, nRows - 0.4)), amp = nRows === 1 ? Math.min(26, rh * .16) : 6;
      const y0 = ry + 28 + Math.max(0, (rh - 30 - (nRows - 1) * gap) / 2), r = seeded(ci * 97 + 13);
      const pts = c.stars.map((st, i) => {
        const row = Math.floor(i / per), j = i % per, inRow = Math.min(per, c.stars.length - row * per);
        const span = rw - 40, x0 = rx + 18 + (per - inRow) * span / (2 * Math.max(1, per - 1));
        return {x: x0 + (inRow > 1 ? j * span / (per - 1) : span / 2) + (r() - .5) * 10, y: y0 + row * gap + Math.sin(i * 1.7 + ci) * amp + (r() - .5) * 6, k: c.id + '-' + i, st};
      });
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], both = s.lit.has(a.k) && s.lit.has(b.k);
        parts.push(<line key={'l' + a.k} x1={a.x.toFixed(1)} y1={a.y.toFixed(1)} x2={b.x.toFixed(1)} y2={b.y.toFixed(1)} stroke={both ? '#9cc4ff' : '#1b2643'} strokeOpacity={both ? .7 : 1} strokeWidth="1.2" />);
      }
      pts.forEach(p => {
        const st = stateOf(s, p.k), x = p.x.toFixed(1), y = p.y.toFixed(1), sel = s.ui.selected === p.k;
        if (st === 'lit') parts.push(<g key={'s' + p.k}><circle className={'halo' + (p.k === s.ui.popId ? ' pop' : isDue(s, p.k) ? ' twinkle' : '')} cx={x} cy={y} r="14" fill="url(#glow)" /><circle cx={x} cy={y} r="4.2" fill="#ffffff" /></g>);
        else if (st === 'ready') parts.push(<circle key={'s' + p.k} cx={x} cy={y} r="3.8" fill="#070b16" stroke="#8ab8ff" strokeOpacity=".9" strokeWidth="1.5" />);
        else parts.push(<circle key={'s' + p.k} cx={x} cy={y} r="2.4" fill="#3d4a6b" />);
        if (sel) parts.push(<circle key={'o' + p.k} cx={x} cy={y} r="9" fill="none" stroke="#f3f6ff" strokeOpacity=".8" strokeWidth="1" />);
        parts.push(<circle key={'h' + p.k} className="hit" cx={x} cy={y} r="12" onClick={() => openStar(p.k, 'jump')}><title>{p.st}</title></circle>);
      });
      parts.push(<text key={'t' + c.id} className="lbl" x={(rx + 18).toFixed(1)} y={(ry + 14).toFixed(1)}>{c.name}</text>);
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
  return <div className="sky" ref={box} aria-label="Ten constellations of learning topics. Lit stars are the ones you have explored. Ringed stars are ready next.">{svg}</div>;
}
