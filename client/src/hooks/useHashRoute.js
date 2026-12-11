import { useEffect, useState } from 'react';

/**
 * Tiny hash router: '#/match/M7' → { name: 'match', id: 'M7' }.
 * Hash routes keep phone back-buttons working and need no server rewrites.
 */
export function useHashRoute(fallback) {
  const parse = () => {
    const [name, id] = location.hash.replace(/^#\/?/, '').split('/');
    return { name: name || fallback, id };
  };
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const on = () => { setRoute(parse()); window.scrollTo(0, 0); };
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  return route;
}

export const navigate = (hash) => { if (location.hash !== hash) location.hash = hash; };
