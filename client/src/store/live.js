// Live tournament state pushed by the server over Server-Sent Events.
// One shared connection for the whole app; components read it with useLive().
import { useSyncExternalStore } from 'react';
import { setServerOffset } from './clock';

let snapshot = { data: null, byId: {}, connected: false };
const listeners = new Set();
let source = null;
let retryTimer = null;

function emit(next) {
  snapshot = { ...snapshot, ...next };
  listeners.forEach((l) => l());
}

function connect() {
  source?.close();
  source = new EventSource('/api/stream');
  source.addEventListener('state', (e) => {
    const data = JSON.parse(e.data);
    emit({ data, byId: Object.fromEntries(data.matches.map((m) => [m.id, m])), connected: true });
  });
  source.addEventListener('ping', (e) => {
    setServerOffset(Number(e.data) - Date.now());
    if (!snapshot.connected) emit({ connected: true });
  });
  source.onerror = () => {
    if (snapshot.connected) emit({ connected: false });
    if (source.readyState === EventSource.CLOSED) { clearTimeout(retryTimer); retryTimer = setTimeout(connect, 3000); }
  };
}

// Phones suspend background tabs: reconnect as soon as the page is visible again.
function onVisible() {
  if (document.visibilityState === 'visible' && source?.readyState !== EventSource.OPEN) connect();
}

function subscribe(listener) {
  listeners.add(listener);
  if (!source) { connect(); document.addEventListener('visibilitychange', onVisible); }
  return () => listeners.delete(listener);
}

/** { data, byId, connected } — data is null until the first update arrives. */
export const useLive = () => useSyncExternalStore(subscribe, () => snapshot);
