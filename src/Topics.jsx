/* The topic cards. Clicking a star opens its panel right under it; the rest of the card moves down. */
import {Fragment, memo, useLayoutEffect} from 'react';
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
      <div className="chips">
        {c.stars.map((st, i) => {
          const k = c.id + '-' + i, open = s.ui.selected === k;
          return <Fragment key={k}><Chip k={k} label={st} open={open} st={stateOf(s, k)} due={isDue(s, k)} />{open && <StarPanel k={k} s={s} />}</Fragment>;
        })}
      </div>
    </section>
  );
}, sameCard);

const Chip = memo(function Chip({k, label, open, st, due}) {
  const click = e => { anchor.k = k; anchor.top = e.currentTarget.getBoundingClientRect().top; setUI({selected: open ? null : k}); };
  return (
    <button className="chip" type="button" data-id={k} data-state={st} data-due={due} aria-expanded={open} onClick={click}>
      <span className="name">{label}</span><span className="sr">{st === 'lit' ? (due ? ', lit, ready for a revisit' : ', lit') : st === 'ready' ? ', ready' : ''}</span>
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
