import { useEffect } from 'react';

type AutoplayApi = {
  scrollNext: () => void;
  on: (event: 'select' | 'pointerDown' | 'pointerUp', callback: () => void) => unknown;
  off: (event: 'select' | 'pointerDown' | 'pointerUp', callback: () => void) => unknown;
};

export function useShowcaseAutoplay(api: AutoplayApi | undefined, enabled: boolean, paused: boolean) {
  useEffect(() => {
    if (!api || !enabled || paused) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer: ReturnType<typeof setTimeout> | undefined;
    let dragging = false;
    const clear = () => { clearTimeout(timer); timer = undefined; };
    const schedule = () => {
      clear();
      if (!motion.matches && !document.hidden && !dragging) {
        timer = setTimeout(() => { api.scrollNext(); schedule(); }, 6000);
      }
    };
    const pointerDown = () => { dragging = true; clear(); };
    const pointerUp = () => { dragging = false; schedule(); };
    api.on('select', schedule);
    api.on('pointerDown', pointerDown);
    api.on('pointerUp', pointerUp);
    motion.addEventListener('change', schedule);
    document.addEventListener('visibilitychange', schedule);
    schedule();
    return () => {
      clear();
      api.off('select', schedule);
      api.off('pointerDown', pointerDown);
      api.off('pointerUp', pointerUp);
      motion.removeEventListener('change', schedule);
      document.removeEventListener('visibilitychange', schedule);
    };
  }, [api, enabled, paused]);
}