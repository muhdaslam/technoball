import { useEffect, useState } from 'react';

/** Scale factor that fits a fixed-size stage (e.g. 1920×1080) into the window. */
export function useStageScale(width, height) {
  const calc = () => Math.min(window.innerWidth / width, window.innerHeight / height);
  const [scale, setScale] = useState(calc);
  useEffect(() => {
    const on = () => setScale(calc());
    addEventListener('resize', on);
    return () => removeEventListener('resize', on);
  }, [width, height]);
  return scale;
}
