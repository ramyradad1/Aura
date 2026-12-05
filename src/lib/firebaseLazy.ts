// Loads Firebase after first paint so it stays off the critical path.
let pending: Promise<{ auth: any; db: any; fa: typeof import('firebase/auth'); fs: typeof import('firebase/firestore') }> | null = null;
let ready: any = null;

export function loadFirebase() {
  if (!pending) {
    pending = Promise.all([import('../firebase'), import('firebase/auth'), import('firebase/firestore')])
      .then(([f, fa, fs]) => (ready = { auth: f.auth, db: f.db, fa, fs }));
  }
  return pending;
}

/** The loaded Firebase modules, or null if they are not loaded yet. */
export const firebaseIfReady = () => ready as Awaited<ReturnType<typeof loadFirebase>> | null;

/** Runs cb once, on the first user interaction or 2.5s after window load, whichever is first. */
export function whenIdle(cb: () => void): () => void {
  let done = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const evs = ['pointerdown', 'keydown', 'touchstart', 'scroll'];
  const cleanup = () => {
    evs.forEach(e => window.removeEventListener(e, run));
    window.removeEventListener('load', onLoad);
    if (timer) clearTimeout(timer);
  };
  function run() {
    if (done) return;
    done = true;
    cleanup();
    cb();
  }
  function onLoad() { timer = setTimeout(run, 2500); }
  evs.forEach(e => window.addEventListener(e, run, { passive: true }));
  if (document.readyState === 'complete') onLoad(); else window.addEventListener('load', onLoad);
  return () => { done = true; cleanup(); };
}
