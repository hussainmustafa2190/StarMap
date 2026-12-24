/* Small shared pieces: buttons to open a star, your own links, the add-a-link form and the toast. */
import {memo, useEffect, useRef, useState} from 'react';
import {ALL} from './data.js';
import {useStore, getState, setUI, openStar, putExtra, extrasFor, hostOf} from './store.js';

/* Redraw a section only when the parts of the store it shows have changed, so typing a note doesn't
   redraw the whole page. `parts` lists those parts. Anything that depends on the clock (due stars,
   "today") still catches up, because the current minute counts as a part too. */
export const minute = () => Math.floor(Date.now() / 60000);
export function only(Comp, parts) {
  const Inner = memo(({s}) => <Comp s={s} />, (a, b) => a.now === b.now && a.on.every((x, i) => x === b.on[i]));
  return ({s}) => <Inner s={s} on={parts(s)} now={minute()} />;
}

export const smooth = () => (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

export function Mini({k, s}) {
  return <button className={'mini' + (s.lit.has(k) ? ' done' : '')} type="button" data-open={k} onClick={() => openStar(k, 'jump')}>{ALL.get(k).s}</button>;
}
export const Minis = ({keys, s}) => <span className="minis">{keys.map(k => <Mini key={k} k={k} s={s} />)}</span>;

export function CloseIcon() {
  return <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>;
}

export function toast(msg, undo = null) { setUI({toast: {msg, undo, at: Date.now()}}); }
export function Toast() {
  const s = useStore(), t = s.ui.toast;
  useEffect(() => {
    if (!t) return;
    const id = setTimeout(() => { if (getState().ui.toast === t) setUI({toast: null}); }, 7000);
    return () => clearTimeout(id);
  }, [t]);
  if (!t) return null;
  return (
    <div className="toast" role="status">
      <span>{t.msg}</span>
      {t.undo && <button className="btn small" type="button" onClick={() => { const [id, prev] = t.undo; putExtra(id, Object.assign({}, prev, {d: 0, at: Date.now()})); toast('Link restored.'); }}>Undo</button>}
    </div>
  );
}

export function removeLink(id) {
  const v = getState().work.extra[id]; if (!v) return;
  putExtra(id, Object.assign({}, v, {d: 1, at: Date.now()}));
  const f = getState().ui.form; if (f && f.id === id) setUI({form: null});
  toast('Link removed.', [id, Object.assign({}, v)]);
}
export function MyLink({item: [id, v]}) {
  return (
    <li className="mine">
      <a href={v.u} target="_blank" rel="noopener">{v.t}</a><span className="tagm">yours</span>
      <button className="lnk sm" type="button" onClick={() => setUI({form: {scope: v.s, id}})}>Edit</button>
      <button className="lnk sm" type="button" onClick={() => removeLink(id)}>Remove</button>
    </li>
  );
}
export const MyLinks = ({s, scope}) => { const xs = extrasFor(s, scope); return xs.length ? <ul className="ulinks">{xs.map(x => <MyLink key={x[0]} item={x} />)}</ul> : null; };

/* "+ Add a link" turns into the form in place. Only one form is open at a time. */
export function AddLink({s, scope, label, about}) {
  const f = s.ui.form;
  if (f && f.scope === scope) return <LinkForm s={s} scope={scope} id={f.id} key={f.id || 'new'} />;
  return <button className="lnk sm add" type="button" aria-label={about} onClick={() => setUI({form: {scope, id: ''}})}>+ {label}</button>;
}
export function LinkForm({s, scope, id}) {
  const prev = id ? s.work.extra[id] : null, tools = scope === 'tools';
  const [v, setV] = useState(() => prev ? {title: prev.t, url: prev.u, kind: prev.k, note: prev.n} : {title: '', url: '', kind: 'tool', note: ''});
  const [err, setErr] = useState('');
  const first = useRef(null), urlRef = useRef(null);
  useEffect(() => { first.current && first.current.focus({preventScroll: true}); first.current && first.current.closest('form').scrollIntoView({block: 'nearest', behavior: smooth()}); }, []);
  const set = k => e => { setV(o => Object.assign({}, o, {[k]: e.target.value})); if (k === 'url') setErr(''); };
  const close = () => setUI({form: null});
  const submit = e => {
    e.preventDefault();
    let url = (v.url || '').trim();
    if (url && !/^[a-z][a-z0-9+.-]*:\/\//i.test(url)) url = 'https://' + url;
    url = url.replace(/^http:\/\//i, 'https://');
    let href = '';
    try { const U = new URL(url); if (U.protocol === 'https:' && U.hostname.includes('.')) href = U.href; } catch (x) { /* not a link */ }
    if (!href) { setErr("That link doesn't look right. Paste the full address, starting with https://"); urlRef.current && urlRef.current.focus(); return; }
    const key = id || (Date.now().toString(36) + Math.random().toString(36).slice(2, 7)), now = Date.now();
    putExtra(key, {s: scope, t: ((v.title || '').trim() || hostOf(href)).slice(0, 120), u: href.slice(0, 500), k: v.kind === 'guide' ? 'guide' : 'tool', n: (v.note || '').trim().slice(0, 200), at: now, c: prev && prev.c ? prev.c : now, d: 0});
    setUI({form: null});
    toast(prev ? 'Link updated.' : 'Link added.');
  };
  const uid = 'f-' + scope;
  return (
    <form className="addform" noValidate onSubmit={submit} onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } }}>
      <label className="lab" htmlFor={uid + '-t'}>Name</label>
      <input id={uid + '-t'} ref={first} maxLength={120} autoComplete="off" value={v.title} onChange={set('title')} placeholder={tools ? 'e.g. Google Earth Engine' : 'e.g. 3Blue1Brown: Essence of linear algebra'} />
      <label className="lab" htmlFor={uid + '-u'}>Link</label>
      <input id={uid + '-u'} ref={urlRef} type="url" inputMode="url" maxLength={500} autoComplete="off" value={v.url} onChange={set('url')} placeholder="https://..." />
      {tools && <>
        <label className="lab" htmlFor={uid + '-k'}>Type</label>
        <select id={uid + '-k'} value={v.kind} onChange={set('kind')}><option value="tool">Helpful tool</option><option value="guide">Guide</option></select>
        <label className="lab" htmlFor={uid + '-n'}>What it's for (optional)</label>
        <input id={uid + '-n'} maxLength={200} autoComplete="off" value={v.note} onChange={set('note')} placeholder="e.g. free satellite data, processed in the cloud" />
      </>}
      <span className="hint err" aria-live="polite">{err}</span>
      <div className="row"><button className="btn small" type="submit">{prev ? 'Save changes' : 'Add link'}</button><button className="btn ghost small" type="button" onClick={close}>Cancel</button></div>
    </form>
  );
}
