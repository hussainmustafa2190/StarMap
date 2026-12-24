/* One small store for everything the page remembers. Same storage keys and record shapes as the old
   single-file page, so lit stars, revisits, notes, links and the calendar all carry over. */
import {useSyncExternalStore} from 'react';
import {ALL, KEYS, PRE, ROUTE, SIDE, STAGE, POS, OPENS, GAPS, SKY} from './data.js';

export const KEY = {lit: 'learning-star-map-lit', review: 'learning-star-map-review', work: 'learning-star-map-work', stamp: 'learning-star-map-updated', join: 'learning-star-map-join', signed: 'learning-star-map-signed-in'};
export const ls = {
  get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} }
};
const readJSON = (k, d) => { try { const v = JSON.parse(ls.get(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } };

/* ---- revisits ---- */
export function cleanReview(o) {
  const out = {};
  if (o && typeof o === 'object') for (const k of Object.keys(o)) {
    const v = o[k];
    if (ALL.has(k) && v && typeof v === 'object' && Number.isFinite(Number(v.n)) && Number.isFinite(Number(v.at)))
      out[k] = {n: Math.max(0, Math.min(GAPS.length - 1, Math.round(Number(v.n)))), at: Number(v.at)};
  }
  return out;
}
export function tidyReview(lit, review) {
  const r = {};
  for (const k of Object.keys(review)) if (lit.has(k)) r[k] = review[k];
  for (const k of lit) if (!r[k]) r[k] = {n: 1, at: Date.now()};
  return r;
}

/* ---- your work: notes, links, repo, calendar log, your own links ---- */
export const ACTS = ['lit', 'dim', 'clear', 'fuzzy', 'note', 'link', 'code'], LOGMAX = 4000;
export const emptyWork = () => ({repo: {v: '', at: 0}, pad: {t: '', at: 0}, notes: {}, links: {}, log: [], extra: {}});
const okLog = e => { if (typeof e !== 'string') return false; const [t, k, a] = e.split('|'); return Number.isFinite(Number(t)) && ALL.has(k) && ACTS.includes(a); };
export const byTime = (p, q) => Number(p.split('|')[0]) - Number(q.split('|')[0]) || (p < q ? -1 : p > q ? 1 : 0);
const scopeOk = sc => sc === 'tools' || ALL.has(sc) || SKY.some(c => c.id === sc);
export function cleanWork(o) {
  const w = emptyWork();
  if (!o || typeof o !== 'object') return w;
  const num = x => Number.isFinite(Number(x)) ? Number(x) : 0, str = (x, n) => typeof x === 'string' ? x.slice(0, n) : '';
  if (o.repo && typeof o.repo === 'object') w.repo = {v: str(o.repo.v, 200), at: num(o.repo.at)};
  if (o.pad && typeof o.pad === 'object') w.pad = {t: str(o.pad.t, 50000), at: num(o.pad.at)};
  for (const [sec, f, n] of [['notes', 't', 20000], ['links', 'u', 500]])
    if (o[sec] && typeof o[sec] === 'object') for (const k of Object.keys(o[sec]))
      if (ALL.has(k) && o[sec][k] && typeof o[sec][k] === 'object') w[sec][k] = {[f]: str(o[sec][k][f], n), at: num(o[sec][k].at)};
  if (Array.isArray(o.log)) w.log = [...new Set(o.log.filter(okLog))].sort(byTime).slice(-LOGMAX);
  if (o.extra && typeof o.extra === 'object') for (const id of Object.keys(o.extra)) {
    const v = o.extra[id];
    if (!/^[a-z0-9]{4,24}$/.test(id) || !v || typeof v !== 'object' || !scopeOk(v.s)) continue;
    w.extra[id] = {s: v.s, t: str(v.t, 120), u: str(v.u, 500), k: v.k === 'guide' ? 'guide' : 'tool', n: str(v.n, 200), at: num(v.at), c: num(v.c), d: v.d ? 1 : 0};
  }
  return w;
}
export function mergeWork(a, b) {
  const m = emptyWork(), pick = (x, y) => (y && (!x || y.at > x.at)) ? y : x;
  m.repo = pick(a.repo, b.repo); m.pad = pick(a.pad, b.pad);
  for (const sec of ['notes', 'links']) for (const k of new Set([...Object.keys(a[sec]), ...Object.keys(b[sec])])) m[sec][k] = pick(a[sec][k], b[sec][k]);
  m.log = [...new Set([...a.log, ...b.log])].sort(byTime).slice(-LOGMAX);
  for (const id of new Set([...Object.keys(a.extra), ...Object.keys(b.extra)])) m.extra[id] = pick(a.extra[id], b.extra[id]);
  return m;
}
const extraCanon = w => JSON.stringify(Object.keys(w.extra).sort().map(id => [id, w.extra[id]]));
export const canon = w => JSON.stringify([w.repo, w.pad, Object.keys(w.notes).sort().map(k => [k, w.notes[k]]), Object.keys(w.links).sort().map(k => [k, w.links[k]]), [...w.log].sort(byTime), extraCanon(w)]);

/* ---- the store ---- */
const lit0 = new Set(readJSON(KEY.lit, []).filter(x => typeof x === 'string' && ALL.has(x)));
let state = {
  lit: lit0,
  review: tidyReview(lit0, cleanReview(readJSON(KEY.review, {}))),
  work: cleanWork(readJSON(KEY.work, null)),
  ui: {selected: null, jump: 0, shuffle: 0, lastC: null, popId: null, form: null, toast: null},
  sync: {mode: typeof window !== 'undefined' && window.claude && typeof window.claude.use === 'function' ? 'claude' : 'firebase', kind: 'busy', msg: '', email: '', workMsg: ''}
};
const subs = new Set();
const writers = new Set();
export const getState = () => state;
export const subscribe = fn => { subs.add(fn); return () => subs.delete(fn); };
export const onWrite = fn => { writers.add(fn); return () => writers.delete(fn); };
export const useStore = () => useSyncExternalStore(subscribe, getState);
function persistMain() { ls.set(KEY.lit, JSON.stringify([...state.lit])); ls.set(KEY.review, JSON.stringify(state.review)); }
function persistWork() { ls.set(KEY.work, JSON.stringify(state.work)); }
/* flags: main / work say which record changed; remote means it came from the cloud, so don't push it back. */
export function update(patch, flags = {}) {
  state = Object.assign({}, state, typeof patch === 'function' ? patch(state) : patch);
  if (flags.main) { persistMain(); if (!flags.remote) ls.set(KEY.stamp, String(Date.now())); }
  if (flags.work) persistWork();
  subs.forEach(f => f());
  if (!flags.remote && (flags.main || flags.work)) writers.forEach(f => f(flags));
}
persistMain(); persistWork();
export const setUI = p => update(s => ({ui: Object.assign({}, s.ui, p)}));
export const setSync = p => update(s => ({sync: Object.assign({}, s.sync, p)}));

/* ---- reading the map ---- */
export const isReady = (s, k) => !s.lit.has(k) && (PRE[k] || []).every(p => s.lit.has(p));
export const dueAt = (s, k) => s.review[k] ? s.review[k].at + GAPS[s.review[k].n] : Infinity;
export const isDue = (s, k) => s.lit.has(k) && Date.now() >= dueAt(s, k);
export const stateOf = (s, k) => s.lit.has(k) ? 'lit' : isReady(s, k) ? 'ready' : 'later';
export function hereStage(s) {
  for (let i = 0; i < SIDE; i++) { const ks = ROUTE[i].keys; if (ks.filter(k => s.lit.has(k)).length < ks.length * 0.8) return i; }
  return SIDE;
}
const rank = (a, b) => STAGE[a] - STAGE[b] || (STAGE[a] < SIDE ? POS[a] - POS[b] : OPENS[b].length - OPENS[a].length || POS[a] - POS[b]);
export function picks(s) {
  const frontier = KEYS.filter(k => isReady(s, k)).sort(rank), here = hereStage(s), sh = s.ui.shuffle;
  const out = [], used = new Set(), cOf = k => ALL.get(k).c.id;
  const take = (k, kind) => { if (k && !used.has(k)) { out.push({k, kind}); used.add(k); } };
  const rot = list => list.length ? list[sh % list.length] : null;
  take(rot(frontier.filter(k => STAGE[k] < SIDE).slice(0, 4)), 'route');
  const first = out[0] ? cOf(out[0].k) : null;
  take(rot(frontier.filter(k => !used.has(k) && cOf(k) !== first && cOf(k) !== s.ui.lastC && STAGE[k] <= here + 1).slice(0, 4)), 'mix');
  const due = KEYS.filter(k => isDue(s, k)).sort((a, b) => dueAt(s, a) - dueAt(s, b));
  if (due.length) take(rot(due.slice(0, 3)), 'revisit');
  else take(rot(frontier.filter(k => !used.has(k) && STAGE[k] === SIDE).slice(0, 5)), 'side');
  for (const k of frontier) { if (out.length >= 3) break; take(k, STAGE[k] === SIDE ? 'side' : 'route'); }
  return out;
}
export const KIND = {route: 'On your route', mix: 'Mix it up', revisit: 'Quick revisit', side: 'Side quest'};
export function why(s, k, kind) {
  if (kind === 'revisit') return 'Explain it from memory, then peek to check. That is what makes it stay.';
  if (kind === 'mix') return 'A different subject. Switching topics helps both of them stick.';
  if (kind === 'side') return 'Just for curiosity. Everything it needs is already lit.';
  const n = OPENS[k].filter(x => !s.lit.has(x)).length;
  return n ? `Opens up ${n} more star${n > 1 ? 's' : ''}.` : (PRE[k] || []).length ? 'Everything it builds on is lit.' : 'A good first step. Nothing needed before it.';
}

/* ---- work helpers ---- */
export const pad2 = n => String(n).padStart(2, '0');
export const dayKey = t => { const d = new Date(t); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); };
/* Writing a date in words is slow the first time, so keep one formatter per style and reuse it. */
const formats = new Map();
export function dateText(date, style) {
  const id = JSON.stringify(style);
  if (!formats.has(id)) formats.set(id, new Intl.DateTimeFormat(undefined, style));
  return Number.isNaN(date.getTime()) ? 'Invalid Date' : formats.get(id).format(date);
}
export const isLink = u => /^https:\/\/\S+$/i.test(u || '');
export const noteOf = (s, k) => s.work.notes[k] ? s.work.notes[k].t : '';
export const linkOf = (s, k) => s.work.links[k] ? s.work.links[k].u : '';
export const extrasFor = (s, sc) => Object.entries(s.work.extra).filter(([, v]) => v.s === sc && !v.d && isLink(v.u)).sort((a, b) => a[1].c - b[1].c);
export const hostOf = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
export function repoPath(s) {
  const v = (s.work.repo.v || '').trim().replace(/^https?:\/\/(www\.)?github\.com\//i, '').replace(/\.git$/i, '').replace(/\/+$/, '');
  const m = v.match(/^([A-Za-z0-9-]+)\/([A-Za-z0-9._-]+)$/);
  return m ? m[1] + '/' + m[2] : null;
}
const slug = t => t.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
export const folderOf = k => { const it = ALL.get(k); return it.c.id + '/' + slug(it.s); };
export const ghUrl = (r, kind, path) => `https://github.com/${r}/${kind}/main/${path}`;
function withLog(work, k, a) {
  const now = Date.now(), dk = dayKey(now);
  if (['note', 'link', 'code'].includes(a) && work.log.some(e => { const [t, kk, aa] = e.split('|'); return kk === k && aa === a && dayKey(Number(t)) === dk; })) return null;
  const log = [...work.log, now + '|' + k + '|' + a];
  return Object.assign({}, work, {log: log.length > LOGMAX ? log.slice(-LOGMAX) : log});
}

/* ---- actions ---- */
export function toggle(k) {
  if (!ALL.has(k)) return;
  const s = state, lit = new Set(s.lit), review = Object.assign({}, s.review), was = lit.has(k);
  if (was) { lit.delete(k); delete review[k]; } else { lit.add(k); review[k] = {n: 0, at: Date.now()}; }
  const work = withLog(s.work, k, was ? 'dim' : 'lit') || s.work;
  update({lit, review, work, ui: Object.assign({}, s.ui, {popId: was ? null : k, lastC: was ? s.ui.lastC : ALL.get(k).c.id, shuffle: 0})}, {main: true, work: true});
}
export function revisit(k, ok) {
  const s = state; if (!s.lit.has(k)) return;
  const n = s.review[k] ? s.review[k].n : 0;
  const review = Object.assign({}, s.review, {[k]: {n: ok ? Math.min(n + 1, GAPS.length - 1) : 0, at: Date.now()}});
  update({review, work: withLog(s.work, k, ok ? 'clear' : 'fuzzy') || s.work, ui: Object.assign({}, s.ui, {popId: null})}, {main: true, work: true});
}
export function setNote(k, t) {
  let w = Object.assign({}, state.work, {notes: Object.assign({}, state.work.notes, {[k]: {t, at: Date.now()}})});
  if (t.trim()) w = withLog(w, k, 'note') || w;
  update({work: w}, {work: true});
}
export function setLink(k, u) { update({work: Object.assign({}, state.work, {links: Object.assign({}, state.work.links, {[k]: {u: u.trim(), at: Date.now()}})})}, {work: true}); }
export function logOnce(k, a) { const w = withLog(state.work, k, a); if (w) update({work: w}, {work: true}); }
export function setPad(t) { update({work: Object.assign({}, state.work, {pad: {t, at: Date.now()}})}, {work: true}); }
export function setRepo(v) { update({work: Object.assign({}, state.work, {repo: {v: v.trim(), at: Date.now()}})}, {work: true}); }
export function putExtra(id, v) { update({work: Object.assign({}, state.work, {extra: Object.assign({}, state.work.extra, {[id]: v})})}, {work: true}); }
export function openStar(k) { if (ALL.has(k)) setUI({selected: k, jump: (state.ui.jump || 0) + 1}); }
export const closeStar = () => { if (state.ui.selected) setUI({selected: null}); };

/* ---- cloud updates arrive here ---- */
export function applyMain(lit, review, stamp) {
  const l = new Set([...lit].filter(k => ALL.has(k)));
  update({lit: l, review: tidyReview(l, review), ui: Object.assign({}, state.ui, {popId: null})}, {main: true, remote: true});
  if (stamp != null) ls.set(KEY.stamp, String(stamp));
}
export function applyWork(w) { update({work: w}, {work: true, remote: true}); }
