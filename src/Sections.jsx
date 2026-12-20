/* Next up, the route, the calendar, tools and guides, notes, and how it works. */
import {useMemo, useState} from 'react';
import {SKY, ALL, KEYS, ROUTE, SIDE, STAGE} from './data.js';
import {setUI, openStar, picks, KIND, why, hereStage, stateOf, dueAt, dayKey, pad2, noteOf, linkOf, extrasFor, hostOf, repoPath, ghUrl, isLink, setPad, setRepo} from './store.js';
import {Mini, Minis, AddLink, LinkForm, removeLink} from './ui.jsx';

export function NextUp({s}) {
  const ps = picks(s);
  if (!ps.length) return <p className="hint">Every star is lit. Time to draw a new constellation.</p>;
  return (
    <div className="picks">
      {ps.map(({k, kind}) => {
        const it = ALL.get(k);
        return (
          <button className="pick" type="button" key={k} data-open={k} data-kind={kind} onClick={() => openStar(k)}>
            <span className="tag">{KIND[kind]}</span><b>{it.s}</b>
            <span className="where">{it.c.name}{STAGE[k] < SIDE ? ' · stage ' + (STAGE[k] + 1) : ''}</span>
            <span className="why">{why(s, k, kind)}</span>
          </button>
        );
      })}
    </div>
  );
}

const DONE = [['lit', 'Lit'], ['clear', 'Revisited'], ['fuzzy', 'Relearning'], ['note', 'Wrote notes on'], ['link', 'Saved code for'], ['code', 'Uploaded code for']];
function actsOn(s, dk) { return s.work.log.map(e => e.split('|')).filter(([t]) => dayKey(Number(t)) === dk).map(([t, k, a]) => ({k, a})); }
function DoneList({s, acts, empty}) {
  const rows = DONE.map(([a, label]) => [label, [...new Set(acts.filter(x => x.a === a).map(x => x.k))]]).filter(([, ks]) => ks.length);
  if (!rows.length) return <p className="hint">{empty}</p>;
  return <>{rows.map(([label, ks]) => <div className="donerow" key={label}><p>{label}</p><Minis keys={ks} s={s} /></div>)}</>;
}
/* The daily check-in the calendar reminder opens: what you did last time, what you've done today. */
export function CheckIn({s}) {
  const now = Date.now(), today = dayKey(now), yest = dayKey(now - 864e5);
  let lastKey = yest, last = actsOn(s, yest);
  if (!last.length) {
    const earlier = [...new Set(s.work.log.map(e => dayKey(Number(e.split('|')[0]))))].filter(d => d < today).sort();
    if (earlier.length) { lastKey = earlier[earlier.length - 1]; last = actsOn(s, lastKey); }
  }
  const [y, m, d] = lastKey.split('-').map(Number);
  const lastLabel = lastKey === yest ? 'Yesterday' : 'Last time, ' + new Date(y, m - 1, d).toLocaleDateString(undefined, {weekday: 'long', month: 'short', day: 'numeric'});
  const due = s.lit.size ? [...s.lit].filter(k => Date.now() >= dueAt(s, k)).sort((a, b) => dueAt(s, a) - dueAt(s, b)) : [];
  return (
    <div className="checkin">
      <div className="ci"><h3>{last.length ? lastLabel : 'Yesterday'}</h3><DoneList s={s} acts={last} empty="Nothing logged yet. Today is a fine day to start." /></div>
      <div className="ci"><h3>Today so far</h3><DoneList s={s} acts={actsOn(s, today)} empty="Nothing yet. Pick one star below, then watch, do, explain, and light it." />
        {due.length > 0 && <div className="donerow"><p>Ready for a quick revisit</p><Minis keys={due.slice(0, 6)} s={s} /></div>}</div>
    </div>
  );
}

export function Route({s}) {
  const here = hereStage(s), side = KEYS.filter(k => STAGE[k] === SIDE);
  const dots = ks => <><div className="dots" aria-hidden="true">{ks.map(k => <span key={k} className={'dot ' + stateOf(s, k)} />)}</div><span className="sr">{ks.filter(k => s.lit.has(k)).length} of {ks.length} lit</span></>;
  return (
    <ol className="route">
      {ROUTE.map((r, i) => (
        <li key={r.name} className={'stage' + (i === here ? ' here' : '')}>
          <span className="n">Stage {i + 1}{i === here ? ' · you are here' : ''}</span><b>{r.name}</b><p>{r.why}</p>{dots(r.keys)}
        </li>
      ))}
      <li className="stage"><span className="n">Any time</span><b>Side quests</b><p>Physical AI, chemistry, biology, and the extra models, math and sensors. Whenever you're curious.</p>{dots(side)}</li>
    </ol>
  );
}

const ACT_LABEL = {lit: 'Lit', clear: 'Revisited, still clear', fuzzy: 'Revisited, relearning', note: 'Wrote notes on', link: 'Saved a code link for', code: 'Opened the code upload for', dim: 'Dimmed'};
export function Calendar({s}) {
  const now = new Date();
  const [month, setMonth] = useState(() => new Date(now.getFullYear(), now.getMonth(), 1));
  const today = dayKey(Date.now());
  const [sel, setSel] = useState(today);
  const acts = useMemo(() => {
    const m = {};
    for (const e of s.work.log) { const [t, k, a] = e.split('|'), dk = dayKey(Number(t)); (m[dk] = m[dk] || []).push({t: Number(t), k, a}); }
    return m;
  }, [s.work.log]);
  const due = {}, nowT = Date.now();
  for (const k of s.lit) { const t = dueAt(s, k); if (!Number.isFinite(t)) continue; const dk = t <= nowT ? today : dayKey(t); (due[dk] = due[dk] || []).push(k); }
  const y = month.getFullYear(), mo = month.getMonth(), first = (new Date(y, mo, 1).getDay() + 6) % 7, days = new Date(y, mo + 1, 0).getDate();
  let nLit = 0, nRev = 0; const noted = new Set(), cells = [];
  for (let i = 0; i < first; i++) cells.push(<span key={'b' + i} className="cd blank" />);
  for (let d = 1; d <= days; d++) {
    const dk = y + '-' + pad2(mo + 1) + '-' + pad2(d), a = acts[dk] || [], du = dk >= today ? (due[dk] || []) : [];
    const L = a.filter(x => x.a === 'lit').length, R = a.filter(x => x.a === 'clear' || x.a === 'fuzzy').length, N = a.filter(x => ['note', 'link', 'code'].includes(x.a));
    nLit += L; nRev += R; N.forEach(x => noted.add(x.k));
    const said = [L && `lit ${L}`, R && `${R} revisit${R > 1 ? 's' : ''}`, N.length && 'notes or code', du.length && `${du.length} coming back`].filter(Boolean).join(', ');
    const label = new Date(y, mo, d).toLocaleDateString(undefined, {month: 'long', day: 'numeric'}) + (said ? ': ' + said : '');
    cells.push(
      <button key={dk} type="button" className={'cd' + (dk < today ? ' past' : '') + (dk === today ? ' today' : '') + (dk === sel ? ' sel' : '')} aria-label={label} aria-pressed={dk === sel} onClick={() => setSel(dk)}>
        <span className="dn">{d}</span>
        <span className="ms">{Array.from({length: Math.min(L, 3)}, (_, i) => <i key={i} className="m lit" />)}{R ? <i className="m rev" /> : null}{N.length ? <i className="m nt" /> : null}{du.length ? <i className="m due" /> : null}</span>
      </button>
    );
  }
  const sum = nLit || nRev || noted.size ? 'This month: ' + [nLit && `${nLit} star${nLit > 1 ? 's' : ''} lit`, nRev && `${nRev} revisit${nRev > 1 ? 's' : ''}`, noted.size && `notes or code on ${noted.size} star${noted.size > 1 ? 's' : ''}`].filter(Boolean).join(' · ') + '.' : 'Nothing logged this month yet. Light a star and it shows up here.';
  const go = n => setMonth(new Date(y, mo + n, 1));
  return (
    <div className="calwrap">
      <div className="cal">
        <div className="calhead">
          <b>{month.toLocaleDateString(undefined, {month: 'long', year: 'numeric'})}</b>
          <button className="navbtn" type="button" aria-label="Previous month" onClick={() => go(-1)}>&#8249;</button>
          <button className="navbtn" type="button" onClick={() => { setMonth(new Date(now.getFullYear(), now.getMonth(), 1)); setSel(today); }}>Today</button>
          <button className="navbtn" type="button" aria-label="Next month" onClick={() => go(1)}>&#8250;</button>
        </div>
        <p className="hint">{sum}</p>
        <div className="wk" aria-hidden="true">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => <span key={d}>{d}</span>)}</div>
        <div className="grid7">{cells}</div>
        <div className="legend"><span><i className="m lit" />Lit a star</span><span><i className="m rev" />Revisited</span><span><i className="m nt" />Notes or code</span><span><i className="m due" />Revisit coming up</span></div>
      </div>
      <Day s={s} dk={sel} today={today} acts={acts[sel] || []} due={sel >= today ? (due[sel] || []) : []} />
    </div>
  );
}
function Day({s, dk, today, acts, due}) {
  const [yy, mm, dd] = dk.split('-').map(Number), date = new Date(yy, mm - 1, dd);
  const a = [...acts].sort((p, q) => p.t - q.t);
  const ps = dk === today ? picks(s).filter(x => !(x.kind === 'revisit' && due.length)) : [];
  return (
    <div className="dayp" aria-live="polite">
      <h3>{date.toLocaleDateString(undefined, {weekday: 'long', month: 'long', day: 'numeric'})}{dk === today ? ' · today' : ''}</h3>
      {a.length > 0 && <div className="dayblock"><b>What you did</b>
        {['lit', 'clear', 'fuzzy', 'note', 'link', 'code', 'dim'].map(act => {
          const ks = [...new Set(a.filter(x => x.a === act).map(x => x.k))];
          return ks.length ? <div key={act}><p>{ACT_LABEL[act]}</p><Minis keys={ks} s={s} /></div> : null;
        })}
      </div>}
      {!a.length && dk < today && <p className="hint">A rest day. Those count too.</p>}
      {!a.length && dk === today && <p className="hint">Nothing logged yet today.</p>}
      {ps.length > 0 && <div className="dayblock"><b>Up next</b>{ps.map(({k, kind}) => <div key={k}><p>{KIND[kind]}</p><span className="minis"><Mini k={k} s={s} /></span></div>)}</div>}
      {due.length > 0 && <div className="dayblock"><b>{dk === today ? 'Ready for a quick revisit' : 'Coming back for a quick revisit'}</b><Minis keys={due} s={s} /></div>}
      {!due.length && dk > today && <p className="hint">Nothing comes back that day. Follow your curiosity.</p>}
    </div>
  );
}

export function Tools({s}) {
  const [filter, setFilter] = useState('all');
  const all = extrasFor(s, 'tools'), nT = all.filter(([, v]) => v.k === 'tool').length, nG = all.length - nT;
  const formOpen = s.ui.form && s.ui.form.scope === 'tools';
  const shown = all.filter(([, v]) => filter === 'all' || v.k === filter);
  const F = (val, label, n) => <button className="mini" type="button" aria-pressed={filter === val} onClick={() => setFilter(val)}>{label} ({n})</button>;
  return (
    <>
      <div className="filters">{F('all', 'All', all.length)}{F('tool', 'Helpful tools', nT)}{F('guide', 'Guides', nG)}
        {!formOpen && <button className="btn small" type="button" onClick={() => setUI({form: {scope: 'tools', id: ''}})}>Add a tool or guide</button>}</div>
      {formOpen && <LinkForm s={s} scope="tools" id={s.ui.form.id} key={s.ui.form.id || 'new'} />}
      <div className="tools">
        {shown.length ? shown.map(([id, v]) => (
          <article className="tool" key={id}>
            <span className="k">{v.k === 'guide' ? 'Guide' : 'Helpful tool'}</span>
            <a className="tt" href={v.u} target="_blank" rel="noopener">{v.t}</a>
            <span className="hint">{hostOf(v.u)}</span>
            {v.n && <p>{v.n}</p>}
            <div className="row"><button className="lnk sm" type="button" onClick={() => setUI({form: {scope: 'tools', id}})}>Edit</button><button className="lnk sm" type="button" onClick={() => removeLink(id)}>Remove</button></div>
          </article>
        )) : <p className="hint">{all.length ? 'Nothing here under that filter.' : 'Nothing saved yet. Add the tools you reach for, like Google Colab or Earth Engine, and guides worth rereading.'}</p>}
      </div>
    </>
  );
}

function notesMarkdown(s) {
  let md = '# Learning Star Map notes\n\n';
  if (s.work.pad.t.trim()) md += '## Scratchpad\n\n' + s.work.pad.t.trim() + '\n\n';
  SKY.forEach(c => {
    const ks = c.stars.map((x, i) => c.id + '-' + i).filter(k => noteOf(s, k).trim() || linkOf(s, k).trim());
    if (!ks.length) return;
    md += '## ' + c.name + '\n\n';
    ks.forEach(k => {
      md += '### ' + ALL.get(k).s + (s.lit.has(k) ? ' (lit)' : '') + '\n\n';
      if (noteOf(s, k).trim()) md += noteOf(s, k).trim() + '\n\n';
      if (linkOf(s, k).trim()) md += 'Code: ' + linkOf(s, k).trim() + '\n\n';
    });
  });
  const tl = extrasFor(s, 'tools');
  if (tl.length) md += '## Helpful tools and guides\n\n' + tl.map(([, v]) => `- [${v.t}](${v.u})${v.k === 'guide' ? ' (guide)' : ''}${v.n ? ': ' + v.n : ''}`).join('\n') + '\n\n';
  const own = [];
  SKY.forEach(c => { extrasFor(s, c.id).forEach(([, v]) => own.push(`- ${c.name}: [${v.t}](${v.u})`)); c.stars.forEach((st, i) => extrasFor(s, c.id + '-' + i).forEach(([, v]) => own.push(`- ${st}: [${v.t}](${v.u})`))); });
  if (own.length) md += '## My links by topic\n\n' + own.join('\n') + '\n\n';
  return md;
}
export function Notes({s}) {
  const [q, setQ] = useState(''), [msg, setMsg] = useState('');
  const r = repoPath(s), rv = (s.work.repo.v || '').trim();
  const qq = q.trim().toLowerCase();
  const items = KEYS.filter(k => noteOf(s, k).trim() || linkOf(s, k).trim())
    .map(k => ({k, it: ALL.get(k), t: noteOf(s, k), u: linkOf(s, k), at: Math.max(s.work.notes[k] ? s.work.notes[k].at : 0, s.work.links[k] ? s.work.links[k].at : 0)}))
    .filter(x => !qq || (x.it.s + ' ' + x.it.c.name + ' ' + x.t + ' ' + x.u).toLowerCase().includes(qq))
    .sort((a, b) => b.at - a.at);
  const flash = t => { setMsg(t); setTimeout(() => setMsg(''), 3000); };
  const copy = async () => { try { await navigator.clipboard.writeText(notesMarkdown(s)); flash('Copied. Paste it into a README or a doc.'); } catch (e) { flash('Your browser blocked copying. Try Download, or copy from each star.'); } };
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([notesMarkdown(s)], {type: 'text/markdown'}));
    a.download = 'star-map-notes.md'; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  return (
    <div className="notesgrid">
      <div className="ncol">
        <label className="lab" htmlFor="repoIn">Your GitHub repo for code and files</label>
        <input id="repoIn" autoComplete="off" spellCheck="false" placeholder="yourname/star-map-work" value={s.work.repo.v} onChange={e => setRepo(e.target.value)} />
        <p className="hint">{r ? <>Linked to <code>{r}</code>. Each star gets its own folder in it, like <code>models/linear-regression</code>.</>
          : rv ? <>Write it as <code>yourname/repo-name</code>, or paste the repo link.</>
          : <>Each star gets its own folder in it, like <code>models/linear-regression</code>. Make the repo on GitHub first, with "Add a README file" ticked.</>}</p>
        <label className="lab" htmlFor="padIn">Scratchpad</label>
        <textarea id="padIn" rows={8} maxLength={50000} value={s.work.pad.t} onChange={e => setPad(e.target.value)} placeholder="Anything that isn't about one star: ideas, questions to ask, paper thoughts, links." />
        {r && <div className="workrow"><a className="btn small" href={ghUrl(r, 'upload', 'notes')} target="_blank" rel="noopener">Upload note files</a><a className="lnk" href={'https://github.com/' + r} target="_blank" rel="noopener">Open repo</a></div>}
        {s.sync.workMsg && <span className="hint err">{s.sync.workMsg}</span>}
      </div>
      <div className="ncol">
        <label className="lab" htmlFor="noteSearch">Notes from your stars</label>
        <div className="workrow">
          <input id="noteSearch" type="search" placeholder="Search your notes" value={q} onChange={e => setQ(e.target.value)} />
          <button className="btn ghost small" type="button" onClick={copy}>Copy all as Markdown</button>
          {s.sync.mode !== 'claude' && <button className="btn ghost small" type="button" onClick={download}>Download .md</button>}
        </div>
        <span className="saved" aria-live="polite">{msg}</span>
        <div className="notelist">
          {items.length ? items.map(x => (
            <article className="note" key={x.k}>
              <div className="nh"><Mini k={x.k} s={s} /><span className="hint">{x.it.c.name} · {new Date(x.at).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}</span></div>
              {x.t.trim() && <p>{x.t.length > 320 ? x.t.slice(0, 320) + '…' : x.t}</p>}
              {isLink(x.u) && <a className="lnk" href={x.u} target="_blank" rel="noopener">Code link</a>}
            </article>
          )) : <p className="hint">{qq ? 'No notes match that.' : 'No notes yet. Open any star and write what clicked in My notes.'}</p>}
        </div>
      </div>
    </div>
  );
}

export const HOW = [
  ['See the whole game first.', 'Stage 1 is one quick win in each area before any deep theory: big picture first, details when a project needs them.'],
  ['Ringed stars are ready.', 'Everything they build on is lit, so they sit right at the edge of what you know. Dim stars are better later, but nothing is locked.'],
  ['Three picks at a time.', 'A long menu makes choosing harder. You get one star on your route, one from a different subject, and one revisit or side quest.'],
  ['Mix subjects.', 'Switching between topics feels slower than doing one at a time, but it makes them stick better.'],
  ['Watch, do, explain.', 'Rewatching and rereading feel productive but do little. Building it and explaining it from memory is what makes it last.'],
  ['Stars come back for a quick revisit.', 'After a couple of days, then a week, then weeks and months. Recalling it at growing gaps is the most reliable way to keep it.'],
  ['No streaks, points or deadlines.', 'You choose; the map only suggests.']
];
