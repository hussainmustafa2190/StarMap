/* The topics: one row of star cards per subject, scrolled sideways. Clicking a star opens its panel under its row. */
import {memo, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {SKY, ALL, LINKS, PRE, OPENS, DO} from './data.js';
import {setUI, toggle, revisit, setNote, setLink, logOnce, closeStar, stateOf, isDue, noteOf, linkOf, extrasFor, repoPath, folderOf, ghUrl, isLink} from './store.js';
import {Minis, MyLink, MyLinks, AddLink, CloseIcon, smooth, minute} from './ui.jsx';

const anchor = {k: null, top: 0};

export function Topics({s}) {
  /* Keep the star you clicked under your finger, even when another panel above it closes. */
  useLayoutEffect(() => {
    if (!anchor.k) return;
    const el = document.querySelector(`.chip[data-id="${anchor.k}"]`);
    if (el) {
      const r = el.getBoundingClientRect(), d = r.top - anchor.top;
      if (Math.abs(d) > 1) window.scrollBy(0, d);
      const after = el.getBoundingClientRect();
      if (s.ui.selected === anchor.k && after.bottom > window.innerHeight - 120) window.scrollBy({top: after.top - window.innerHeight * 0.3, behavior: smooth()});
    }
    anchor.k = null;
  }, [s.ui.selected]);
  /* Opened from elsewhere (a pick, the sky, the calendar): bring the star into view. */
  useLayoutEffect(() => {
    if (!s.ui.jump || !s.ui.selected) return;
    const el = document.querySelector(`.chip[data-id="${s.ui.selected}"]`);
    if (el) window.scrollTo({top: window.scrollY + el.getBoundingClientRect().top - 110, behavior: smooth()});
  }, [s.ui.jump]);
  return <div className="cards">{SKY.map(c => <TopicCard key={c.id} c={c} s={s} now={minute()} />)}</div>;
}

/* A card with no open star only cares about its stars, its links and the add-a-link form. */
const openIn = ({c, s}) => { const it = ALL.get(s.ui.selected); return !!it && it.c === c; };
const sameCard = (a, b) => !openIn(a) && !openIn(b) && a.now === b.now && a.s.lit === b.s.lit && a.s.review === b.s.review && a.s.work.extra === b.s.work.extra && a.s.ui.form === b.s.ui.form;
const TopicCard = memo(function TopicCard({c, s}) {
  const openKey = openIn({c, s}) ? s.ui.selected : null;
  const n = c.stars.filter((x, i) => s.lit.has(c.id + '-' + i)).length;
  return (
    <section className="card" aria-labelledby={'h-' + c.id}>
      <div className="chead">
        <div className="cintro">
          <h3 className="ctitle" id={'h-' + c.id}>{c.name}{n ? <span>{n} lit</span> : null}</h3>
          <p className="cnote">{c.note}</p>
        </div>
        <AddLink s={s} scope={c.id} label="Add a link" about={'Add a link to ' + c.name} />
      </div>
      <MyLinks s={s} scope={c.id} />
      <Rail name={c.name} open={openKey} jump={openKey ? s.ui.jump : 0}>
        {c.stars.map((st, i) => {
          const k = c.id + '-' + i;
          return <Chip key={k} k={k} label={st} open={openKey === k} st={stateOf(s, k)} due={isDue(s, k)} />;
        })}
      </Rail>
      {openKey && <StarPanel key={openKey} k={openKey} s={s} />}
    </section>
  );
}, sameCard);

/* A row that scrolls sideways: swipe it, use a trackpad, press the arrows, or use the left and right keys. */
const GAP = 12;
function Rail({name, open, jump, children}) {
  const row = useRef(null), [more, setMore] = useState({left: false, right: false});
  const look = () => {
    const el = row.current; if (!el) return;
    const left = el.scrollLeft > 8, right = el.scrollLeft < el.scrollWidth - el.clientWidth - 8;
    setMore(m => m.left === left && m.right === right ? m : {left, right});
  };
  useEffect(() => {
    const ro = new ResizeObserver(look);
    ro.observe(row.current); look();
    return () => ro.disconnect();
  }, []);
  /* Slide the row by whole cards until this one is fully in view. */
  const reveal = (chip, behavior) => {
    const el = row.current, a = el.getBoundingClientRect(), b = chip.getBoundingClientRect(), step = b.width + GAP;
    const over = b.left < a.left ? Math.floor((b.left - a.left) / step) : b.right > a.right ? Math.ceil((b.right - a.right) / step) : 0;
    if (over) el.scrollTo({left: Math.round(el.scrollLeft / step + over) * step, behavior});
  };
  /* An opened star slides into view, wherever it was opened from. */
  useEffect(() => { const chip = open && row.current.querySelector(`[data-id="${open}"]`); if (chip) reveal(chip, smooth()); }, [open, jump]);
  const move = dir => { const el = row.current, step = el.firstElementChild.offsetWidth + GAP; el.scrollBy({left: dir * step * Math.max(1, Math.floor(el.clientWidth / step)), behavior: smooth()}); };
  const onKey = e => {
    const next = e.key === 'ArrowRight' ? 'nextElementSibling' : e.key === 'ArrowLeft' ? 'previousElementSibling' : null;
    const to = next && e.target.closest('.chip') && e.target.closest('.chip')[next];
    if (to) { e.preventDefault(); to.focus({preventScroll: true}); reveal(to, 'auto'); }
  };
  const Arrow = ({dir, show, label}) => show
    ? <button className={'arrow ' + (dir < 0 ? 'prev' : 'next')} type="button" tabIndex={-1} aria-label={label} onClick={() => move(dir)}><svg width="14" height="24" viewBox="0 0 14 24" aria-hidden="true"><path d={dir < 0 ? 'M11 3L3 12l8 9' : 'M3 3l8 9-8 9'} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
    : null;
  return (
    <div className="rail">
      <div className="chips" ref={row} role="group" aria-label={name + ' stars'} onScroll={look} onKeyDown={onKey}>{children}</div>
      {Arrow({dir: -1, show: more.left, label: 'Earlier stars in ' + name})}
      {Arrow({dir: 1, show: more.right, label: 'More stars in ' + name})}
    </div>
  );
}

const Chip = memo(function Chip({k, label, open, st, due}) {
  const click = e => { anchor.k = k; anchor.top = e.currentTarget.getBoundingClientRect().top; setUI({selected: open ? null : k}); };
  return (
    <button className="chip" type="button" data-id={k} data-state={st} data-due={due} aria-expanded={open} onClick={click}>
      <span className="name">{label}</span><span className="st">{st === 'lit' ? (due ? 'Time to revisit' : 'Lit') : st === 'ready' ? 'Ready' : 'Later'}</span>
    </button>
  );
});

function StarPanel({k, s}) {
  const it = ALL.get(k), vids = LINKS[it.s] || [], st = stateOf(s, k), due = isDue(s, k);
  const pre = PRE[k] || [], miss = pre.filter(p => !s.lit.has(p)), opens = OPENS[k], mine = extrasFor(s, k);
  let state;
  if (st === 'lit') state = due ? <b>Time for a quick revisit.</b> : <><b>Lit.</b> It will come back for a quick revisit after a while, so it sticks.</>;
  else if (st === 'ready') state = pre.length ? <><b>Ready.</b> Everything it builds on is lit.</> : <><b>Ready.</b> Nothing needed before this one.</>;
  else state = <><b>Best after</b><Minis keys={miss} s={s} />You can still start it now if you're curious.</>;
  return (
    <div className="panel" role="region" aria-label={it.s}>
      <button className="xbtn" type="button" aria-label={'Close ' + it.s} onClick={closeStar}><CloseIcon /></button>
      <h4>{it.s}</h4>
      <p className="state">{state}</p>
      <div className="pcols">
      <div>
      {due && (
        <div className="revisit">
          <p><b>From memory:</b> explain “{it.s}” in two or three sentences, or redo the small exercise from a blank file. Then peek at a video to check.</p>
          <div className="row"><button className="btn small" type="button" onClick={() => revisit(k, true)}>Still clear</button><button className="btn ghost small" type="button" onClick={() => revisit(k, false)}>Fuzzy, I'll relearn it</button></div>
        </div>
      )}
      {st !== 'lit' && (
        <ol className="loop">
          <li><b>Watch</b> one video below. You don't need all of them.</li>
          <li><b>Do</b> {DO[it.c.id]}</li>
          <li><b>Explain</b> Close the video and explain it in two or three sentences in My notes. Stuck? Rewatch only that part.</li>
        </ol>
      )}
      {vids.length || mine.length
        ? <ul className="vids">{vids.map(([t, u], i) => <li key={i}><a href={u} target="_blank" rel="noopener">{t}</a></li>)}{mine.map(m => <MyLink key={m[0]} item={m} />)}</ul>
        : <p className="hint">No video needed for this one. Just do it.</p>}
      <AddLink s={s} scope={k} label="Add a link to this star" />
      </div>
      <WorkBox k={k} s={s} />
      </div>
      {opens.length > 0 && <p className="state">Leads to<Minis keys={opens} s={s} /></p>}
      <button className={'btn' + (st === 'lit' ? ' ghost' : '')} type="button" onClick={() => toggle(k)}>{st === 'lit' ? 'Dim this star' : 'Light this star'}</button>
    </div>
  );
}

function WorkBox({k, s}) {
  const r = repoPath(s), link = linkOf(s, k), f = folderOf(k), id = 'w-' + k;
  return (
    <div className="work">
      <label className="lab" htmlFor={id + '-n'}>My notes</label>
      <textarea id={id + '-n'} rows={5} maxLength={20000} value={noteOf(s, k)} onChange={e => setNote(k, e.target.value)} placeholder="Explain it in your own words (that's step 3). Formulas, gotchas, what finally clicked." />
      <div className="workrow">
        {r ? <>
          <a className="btn small" href={ghUrl(r, 'upload', f)} target="_blank" rel="noopener" onClick={() => logOnce(k, 'code')}>Upload code or files</a>
          <a className="lnk" href={ghUrl(r, 'tree', f)} target="_blank" rel="noopener">Open folder</a>
          <span className="hint">Goes to <code>{f}</code></span>
        </> : <button className="lnk" type="button" onClick={() => { const el = document.getElementById('repoIn'); if (el) { el.scrollIntoView({block: 'center', behavior: smooth()}); el.focus({preventScroll: true}); } }}>Add your GitHub repo to upload code for this star</button>}
      </div>
      <label className="lab" htmlFor={id + '-l'}>Link to your code or notebook</label>
      <div className="workrow">
        <input id={id + '-l'} type="url" maxLength={500} inputMode="url" autoComplete="off" value={link} onChange={e => setLink(k, e.target.value)} onBlur={e => { if (isLink(e.target.value.trim())) logOnce(k, 'link'); }} placeholder="https://colab.research.google.com/... or a GitHub link" />
        {isLink(link) && <a className="lnk" href={link} target="_blank" rel="noopener">Open</a>}
      </div>
    </div>
  );
}
