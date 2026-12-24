import {useEffect, useState} from 'react';
import {useStore, getState, setUI, closeStar} from './store.js';
import {startSync, syncAction, warmSignIn} from './sync.js';
import {Moon, LogoMoon, Sky as FullSky, moonNow, moonCaption} from './Sky.jsx';
import {Topics as AllTopics} from './Topics.jsx';
import * as Sec from './Sections.jsx';
import {Toast, smooth, only} from './ui.jsx';

const NAV = [['today', 'Today'], ['route', 'Route'], ['topics', 'Topics'], ['calendar', 'Calendar'], ['tools', 'Tools'], ['notes', 'Notes'], ['how', 'How it works']];

/* What each section shows. A section redraws only when one of these changes. */
const Sky = only(FullSky, s => [s.lit, s.review, s.ui.selected, s.ui.popId]);
const Topics = only(AllTopics, s => [s.lit, s.review, s.work, s.ui.selected, s.ui.jump, s.ui.form]);
const NextUp = only(Sec.NextUp, s => [s.lit, s.review, s.ui.shuffle, s.ui.lastC]);
const CheckIn = only(Sec.CheckIn, s => [s.lit, s.review, s.work.log]);
const Route = only(Sec.Route, s => [s.lit]);
const Calendar = only(Sec.Calendar, s => [s.lit, s.review, s.work.log, s.ui.shuffle, s.ui.lastC]);
const Tools = only(Sec.Tools, s => [s.work.extra, s.ui.form]);
const Notes = only(Sec.Notes, s => [s.lit, s.work, s.sync.mode, s.sync.workMsg]);
const {HOW} = Sec;

function SyncButton({s}) {
  const [menu, setMenu] = useState(false);
  const {mode, kind, email} = s.sync;
  if (mode === 'claude') {
    const text = kind === 'ok' ? 'Saved to your Claude account' : kind === 'busy' ? 'Connecting…' : 'Saved in this browser';
    return <span className={'syncpill' + (kind === 'ok' ? ' ok' : '')}><i />{text}</span>;
  }
  if (kind === 'busy') return <span className="syncpill"><i />Connecting{'…'}</span>;
  if (kind === 'off' || kind === 'local') return <button className="btn small" type="button" onPointerEnter={warmSignIn} onFocus={warmSignIn} onClick={() => syncAction('signin')}>Sign in to sync</button>;
  if (kind === 'net') return <button className="btn ghost small" type="button" onClick={() => syncAction('retry')}>Try again</button>;
  return (
    <div className="syncwrap">
      <button className="syncpill ok asbtn" type="button" aria-expanded={menu} onClick={() => setMenu(m => !m)}><i />Synced</button>
      {menu && <div className="syncmenu" role="menu"><p>Signed in{email ? ' as ' + email : ''}. Your stars, notes and links stay in step on every device.</p><button className="btn ghost small" type="button" role="menuitem" onClick={() => { setMenu(false); syncAction('signout'); }}>Sign out</button></div>}
    </div>
  );
}

function Nav({s}) {
  const [open, setOpen] = useState(false), [on, setOn] = useState('');
  useEffect(() => {
    const els = NAV.map(([id]) => document.getElementById(id)).filter(Boolean);
    const io = new IntersectionObserver(es => {
      const vis = es.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (vis[0]) setOn(vis[0].target.id);
    }, {rootMargin: '-80px 0px -55% 0px'});
    els.forEach(e => io.observe(e));
    return () => io.disconnect();
  }, []);
  return (
    <header className="nav">
      <a className="brand" href="#top" onClick={() => setOpen(false)}><LogoMoon /><span>Learning Star Map</span></a>
      <nav className={'navlinks' + (open ? ' open' : '')} aria-label="Sections">
        {NAV.map(([id, label]) => <a key={id} href={'#' + id} className={on === id ? 'on' : ''} onClick={() => setOpen(false)}>{label}</a>)}
      </nav>
      <div className="navend">
        <SyncButton s={s} />
        <button className="menubtn" type="button" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(o => !o)}>
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d={open ? 'M5 5l10 10M15 5L5 15' : 'M3 6h14M3 10h14M3 14h14'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        </button>
      </div>
    </header>
  );
}

function Hero({s}) {
  const m = moonNow(), n = s.lit.size;
  return (
    <section className="hero" id="top">
      <div className="herogrid">
        <div>
          <h1>Learning Star Map</h1>
          <p className="lede">No deadlines, no targets. The map suggests what's ready next, but nothing is locked: light any star when it clicks. Each one is a 10 to 60 minute bite. Light it when you can explain it, not when it's perfect.</p>
          <div className="tally">
            <p className="count"><b>{n}</b><span>{n === 0 ? 'Your first star is waiting' : n === 1 ? 'star lit' : 'stars lit'}</span></p>
            <a className="btn" href="#today">See today</a>
            <button className="btn ghost" type="button" onClick={() => { setUI({shuffle: getState().ui.shuffle + 1}); document.getElementById('next').scrollIntoView({behavior: smooth(), block: 'center'}); }}>Show other picks</button>
          </div>
          {s.sync.msg && <p className="status" role="status">{s.sync.msg}</p>}
        </div>
        <figure className="moonbox">
          <Moon size={180} phase={m.phase} label={"Tonight's moon. " + moonCaption(m)} />
          <figcaption>{moonCaption(m)}</figcaption>
        </figure>
      </div>
      <Sky s={s} />
    </section>
  );
}

const Head = ({id, title, children}) => <div className="shead"><h2 id={id + 'H'}>{title}</h2>{children && <p>{children}</p>}</div>;

export default function App() {
  const s = useStore();
  useEffect(() => {
    startSync();
    /* Opening a link like .../StarMap/#today lands on that section once the page has drawn. */
    const h = decodeURIComponent(location.hash.slice(1));
    if (h) setTimeout(() => { const el = document.getElementById(h); if (el) el.scrollIntoView(); }, 60);
  }, []);
  /* Twinkling stars rest while they're scrolled out of view. */
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => e.target.toggleAttribute('data-away', !e.isIntersecting)), {rootMargin: '100px'});
    document.querySelectorAll('.sky, .card').forEach(e => io.observe(e));
    return () => io.disconnect();
  }, []);
  /* Close the open star when you click anywhere else, or press Escape. */
  useEffect(() => {
    const onClick = e => {
      if (!getState().ui.selected) return;
      const t = e.target;
      if (!(t instanceof Element) || !document.contains(t)) return;
      if (t.closest('.panel, .chip, [data-open], .hit, .toast, .nav, .addform')) return;
      closeStar();
    };
    const onKey = e => { if (e.key === 'Escape' && !(e.target.closest && e.target.closest('.addform'))) closeStar(); };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); };
  }, []);
  return (
    <>
      <Nav s={s} />
      <main>
        <Hero s={s} />
        <section className="band" id="today" aria-labelledby="todayH"><div className="wrap">
          <Head id="today" title="Today">What you did last time, what you've done today, and three picks to start with.</Head>
          <CheckIn s={s} />
          <h3 className="subh" id="next">Pick one to start</h3>
          <NextUp s={s} />
        </div></section>
        <section className="band alt" id="route" aria-labelledby="routeH"><div className="wrap">
          <Head id="route" title="Suggested route">Four stages from the big picture to physics-informed AI, plus side quests for whenever you're curious.</Head>
          <Route s={s} />
        </div></section>
        <section className="band" id="topics" aria-labelledby="topicsH"><div className="wrap">
          <Head id="topics" title="Topics">Click a star to open it right there. Click it again, press the close button, or click anywhere else to fold it away.</Head>
          <Topics s={s} />
        </div></section>
        <section className="band alt" id="calendar" aria-labelledby="calendarH"><div className="wrap">
          <Head id="calendar" title="Calendar">What you did each day, and which stars come back when.</Head>
          <Calendar s={s} />
        </div></section>
        <section className="band" id="tools" aria-labelledby="toolsH"><div className="wrap">
          <Head id="tools" title="Helpful tools and guides">Your own shelf of useful links: tools you use and guides worth coming back to.</Head>
          <Tools s={s} />
        </div></section>
        <section className="band alt" id="notes" aria-labelledby="notesH"><div className="wrap">
          <Head id="notes" title="My notes">Your notes and code links from every star, in one place.</Head>
          <Notes s={s} />
        </div></section>
        <section className="band" id="how" aria-labelledby="howH"><div className="wrap">
          <Head id="how" title="How this map works">Built on what learning research says actually works, without the pressure.</Head>
          <ul className="howgrid">{HOW.map(([b, t]) => <li key={b}><b>{b}</b> {t}</li>)}</ul>
        </div></section>
      </main>
      <footer className="foot">
        <div className="wrap footrow">
          <span className="brand"><LogoMoon /><span>Learning Star Map</span></span>
          <span className="hint">{s.sync.mode === 'claude' ? 'Saves to your Claude account.' : 'Sign in with Google to keep your stars, notes and links in step on every device.'}</span>
          <a className="lnk" href="#top">Back to the sky</a>
        </div>
      </footer>
      <Toast />
    </>
  );
}
