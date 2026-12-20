/* Saving to the cloud. Inside Claude it saves to your Claude account; on GitHub Pages it uses Firebase
   with Google sign-in. Records are exactly the same as before:
     Claude:   data/users/<id>/starmap        {lit, review, updated}
               data/users/<id>/starmap-work   {repo, pad, notes, links, log, extra}
     Firebase: users/<id>/starmaps/learning-star-map        {name, stars, litCount, review, updated}
               users/<id>/starmaps/learning-star-map-work   (same as the Claude work record) */
import {ALL} from './data.js';
import {getState, setSync, onWrite, applyMain, applyWork, cleanReview, cleanWork, emptyWork, mergeWork, canon, ls, KEY} from './store.js';

/* ---- the work record (notes, links, calendar), shared by both ---- */
const W = {target: null, dirty: false, writing: false, timer: null};
function scheduleWork(delay = 900) { W.dirty = true; clearTimeout(W.timer); W.timer = setTimeout(flushWork, delay); }
async function flushWork() {
  if (W.writing || !W.dirty) return;
  if (!W.target) { W.dirty = false; return; }
  W.writing = true; W.dirty = false;
  try {
    const data = JSON.parse(JSON.stringify(getState().work));
    if (JSON.stringify(data).length > 900000) throw new Error('too big');
    await W.target(data);
    if (getState().sync.workMsg) setSync({workMsg: ''});
  } catch (e) {
    setSync({workMsg: e.message === 'too big' ? 'Your notes are too big to sync. Trim a few and they will sync again.' : "Couldn't sync notes just now. They're kept in this browser."});
  }
  W.writing = false;
  if (W.dirty) flushWork();
}
function onWorkSnap(exists, data, pending, fromCache) {
  if (pending || W.dirty || W.writing) return;
  const s = getState(), remote = exists ? cleanWork(data) : emptyWork(), m = mergeWork(s.work, remote);
  if (canon(m) !== canon(s.work)) applyWork(m);
  if (canon(m) !== canon(remote) && !fromCache) scheduleWork(300);
}

/* ---- Claude ---- */
const C = {ref: null, writing: false, dirty: false, timer: null};
function scheduleMain() { if (!C.ref) return; C.dirty = true; clearTimeout(C.timer); C.timer = setTimeout(flushMain, 800); }
async function flushMain() {
  if (!C.ref || C.writing || !C.dirty) return;
  C.writing = true; C.dirty = false;
  const s = getState();
  try { await C.ref.set({lit: [...s.lit], review: s.review, updated: Date.now()}); }
  catch (e) { C.ref = null; setSync({kind: 'local', msg: 'Saving to your account is off right now. Your stars are kept in this browser.'}); }
  C.writing = false;
  if (C.dirty) flushMain();
}
async function startClaude(c) {
  setSync({mode: 'claude', kind: 'busy', msg: ''});
  const [db, user] = await Promise.all([c.use('db'), c.use('user')]);
  const uid = user ? await user.id() : null;
  if (!db || !uid) { setSync({kind: 'local', msg: 'Your stars are kept in this browser.'}); return; }
  C.ref = db.doc('data/users/' + uid + '/starmap');
  const wref = db.doc('data/users/' + uid + '/starmap-work');
  W.target = d => wref.set(d);
  wref.onSnapshot(sn => onWorkSnap(sn.exists, sn.exists ? sn.data() : null, sn.metadata.hasPendingWrites, sn.metadata.fromCache), () => { W.target = null; });
  const wait = setTimeout(() => setSync({kind: 'net', msg: "Can't reach your saved stars yet, so this shows this browser's copy."}), 10000);
  C.ref.onSnapshot(sn => {
    if (!sn.metadata.fromCache) { clearTimeout(wait); if (getState().sync.kind !== 'ok') setSync({kind: 'ok', msg: ''}); }
    if (sn.metadata.hasPendingWrites || C.dirty || C.writing) return;
    if (sn.exists) {
      const d = sn.data();
      if (Array.isArray(d.lit)) applyMain(new Set(d.lit.filter(x => typeof x === 'string' && ALL.has(x))), cleanReview(d.review));
    } else if (!sn.metadata.fromCache && getState().lit.size) { C.dirty = true; flushMain(); }
  }, () => { clearTimeout(wait); C.ref = null; setSync({kind: 'local', msg: 'Saving to your account is off right now. Your stars are kept in this browser.'}); });
}

/* ---- Firebase (GitHub Pages) ---- */
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAaCqUZsTxoRJ0ICXEotc4tmsI16W1GaK8",
  authDomain: "starmap-82138.firebaseapp.com",
  projectId: "starmap-82138",
  storageBucket: "starmap-82138.firebasestorage.app",
  messagingSenderId: "323819747481",
  appId: "1:323819747481:web:b555e51abbca28fae42008"
};
const MAP_ID = 'learning-star-map', MAP_NAME = 'Learning Star Map';
const FB_SDK = 'https://www.gstatic.com/firebasejs/13.4.0/';
const fb = {mods: null, auth: null, db: null, user: null, ref: null, unsub: null, wunsub: null, joining: false, dirty: false, timer: null};
const fbErr = e => setSync({kind: 'net', msg: (e && e.code) === 'permission-denied' ? 'The database refused to save. Check the Firestore rules in the Firebase console.' : ''});
function fbRecord() {
  const s = getState(), stars = {};
  for (const k of ALL.keys()) stars[k] = s.lit.has(k) ? 1 : 0;
  return {name: MAP_NAME, stars, litCount: s.lit.size, review: s.review, updated: Number(ls.get(KEY.stamp)) || Date.now()};
}
async function fbPush() {
  if (!fb.ref) return;
  fb.dirty = false; clearTimeout(fb.timer);
  try { await fb.mods.fs.setDoc(fb.ref, fbRecord()); if (!fb.dirty) setSync({kind: 'ok', msg: ''}); }
  catch (e) { fbErr(e); }
}
function fbSchedule() { if (!fb.ref) return; fb.dirty = true; clearTimeout(fb.timer); fb.timer = setTimeout(fbPush, 700); }
function fbListen(uid) {
  const fs = fb.mods.fs;
  if (fb.unsub) fb.unsub();
  if (fb.wunsub) fb.wunsub();
  const wref = fs.doc(fb.db, 'users', uid, 'starmaps', MAP_ID + '-work');
  W.target = d => fs.setDoc(wref, d);
  fb.wunsub = fs.onSnapshot(wref, sn => onWorkSnap(sn.exists(), sn.exists() ? sn.data() : null, sn.metadata.hasPendingWrites, false), () => { fb.wunsub = null; });
  fb.ref = fs.doc(fb.db, 'users', uid, 'starmaps', MAP_ID);
  fb.unsub = fs.onSnapshot(fb.ref, sn => {
    if (sn.metadata.hasPendingWrites || fb.dirty) return;
    if (!sn.exists()) { fb.joining = false; fbPush(); return; }
    const s = getState(), d = sn.data() || {}, st = d.stars && typeof d.stars === 'object' ? d.stars : {};
    const remote = new Set(Object.keys(st).filter(k => st[k] === 1 && ALL.has(k))), rRev = cleanReview(d.review);
    const rT = Number(d.updated) || 0, lT = Number(ls.get(KEY.stamp)) || 0;
    if (fb.joining) {
      fb.joining = false;
      const merged = new Set([...remote, ...s.lit]), mRev = Object.assign({}, rRev);
      for (const k of Object.keys(s.review)) if (!mRev[k] || s.review[k].at > mRev[k].at) mRev[k] = s.review[k];
      const changed = merged.size !== remote.size || Object.keys(mRev).some(k => !rRev[k] || rRev[k].at !== mRev[k].at || rRev[k].n !== mRev[k].n);
      applyMain(merged, mRev, changed ? Date.now() : (rT || Date.now()));
      if (changed) { fbPush(); return; }
    } else if (rT > lT) applyMain(remote, rRev, rT);
    else if (rT < lT) { fbPush(); return; }
    setSync({kind: 'ok', msg: ''});
  }, e => { fb.unsub = null; fbErr(e); });
}
async function fbSignIn() {
  const a = fb.mods.auth, provider = new a.GoogleAuthProvider();
  fb.joining = true;
  try { await a.signInWithPopup(fb.auth, provider); }
  catch (e) {
    const code = (e && e.code) || '';
    if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
      ls.set(KEY.join, '1');
      try { await a.signInWithRedirect(fb.auth, provider); return; } catch (e2) { /* fall through */ }
    }
    fb.joining = false;
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') setSync({kind: 'off', msg: ''});
    else if (code === 'auth/unauthorized-domain') setSync({kind: 'off', msg: "Firebase doesn't know this website yet. Add it under Authentication → Settings → Authorized domains."});
    else setSync({kind: 'net', msg: "Couldn't sign in just now. Your stars are safe in this browser."});
  }
}
async function startFirebase() {
  setSync({mode: 'firebase', kind: 'busy', msg: ''});
  if (!fb.mods) {
    try {
      const [app, auth, fs] = await Promise.all(['firebase-app.js', 'firebase-auth.js', 'firebase-firestore.js'].map(f => import(/* @vite-ignore */ FB_SDK + f)));
      const a = app.initializeApp(FIREBASE_CONFIG);
      fb.auth = auth.getAuth(a); fb.db = fs.getFirestore(a); fb.mods = {auth, fs};
    } catch (e) { setSync({kind: 'net', msg: "Couldn't load the sign-in tools just now. Your stars are safe in this browser."}); return; }
  }
  let first = true;
  fb.mods.auth.onAuthStateChanged(fb.auth, u => {
    const wasIn = !!fb.user;
    fb.user = u;
    if (u) {
      if (ls.get(KEY.join)) { fb.joining = true; ls.set(KEY.join, null); }
      setSync({kind: 'busy', msg: '', email: u.email || ''}); fbListen(u.uid);
    } else {
      if (fb.unsub) { fb.unsub(); fb.unsub = null; }
      if (fb.wunsub) { fb.wunsub(); fb.wunsub = null; }
      fb.ref = null; W.target = null; fb.joining = false; clearTimeout(fb.timer); fb.dirty = false;
      setSync({kind: 'off', email: '', msg: wasIn && !first ? 'Signed out. Your stars are still here, saved in this browser.' : ''});
    }
    first = false;
  });
}

/* What the sign-in button does. */
export function syncAction(act) {
  if (act === 'signin' && fb.mods) fbSignIn();
  else if (act === 'signout' && fb.mods) fb.mods.auth.signOut(fb.auth);
  else if (act === 'retry') {
    if (getState().sync.mode === 'claude') { location.reload(); return; }
    if (!fb.mods) startFirebase(); else if (fb.user) { setSync({kind: 'busy', msg: ''}); fbListen(fb.user.uid); } else setSync({kind: 'off', msg: ''});
  }
}

let started = false;
export function startSync() {
  if (started) return; started = true;
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {}); } catch (e) {}
  onWrite(flags => {
    if (flags.main) { scheduleMain(); fbSchedule(); }
    if (flags.work) scheduleWork();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'hidden') return;
    if (fb.dirty) fbPush();
    if (C.dirty) flushMain();
    if (W.dirty) flushWork();
  });
  const c = window.claude;
  if (c && typeof c.use === 'function') startClaude(c).catch(() => setSync({kind: 'local', msg: 'Your stars are kept in this browser.'}));
  else startFirebase();
}
