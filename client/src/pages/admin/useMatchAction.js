import { useCallback, useRef } from 'react';
import { matchAction } from '../../lib/api';
import { useToast } from '../../components/ui/Toast';

/**
 * Sends one command for a match (goal, card, start, finish…). Ignores double taps for 250 ms
 * and shows server errors as toasts. Results arrive back through the live stream.
 */
export function useMatchAction(matchId) {
  const toast = useToast();
  const busy = useRef(false);
  return useCallback(async (action) => {
    if (busy.current) return false;
    busy.current = true;
    try {
      await matchAction(matchId, action);
      navigator.vibrate?.(15);
      return true;
    } catch (e) {
      if (e.status !== 401) toast(e.message, true);
      return false;
    } finally {
      setTimeout(() => { busy.current = false; }, 250);
    }
  }, [matchId, toast]);
}
