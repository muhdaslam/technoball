// One shared once-a-second ticker, corrected to the server's clock.
// Only components that call useNow() re-render each second (match clocks, the wall clock).
import { useSyncExternalStore } from 'react';

let offset = 0;
let now = Date.now();
const listeners = new Set();
let timer = null;

export const setServerOffset = (ms) => { offset = ms; };
export const serverNow = () => Date.now() + offset;

function subscribe(listener) {
  listeners.add(listener);
  if (!timer) {
    timer = setInterval(() => { now = serverNow(); listeners.forEach((l) => l()); }, 1000);
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) { clearInterval(timer); timer = null; }
  };
}

export const useNow = () => useSyncExternalStore(subscribe, () => now);
