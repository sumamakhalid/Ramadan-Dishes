import { useCallback, useEffect, useState } from 'react';

/** Counts down once per second; restart() starts again from `seconds`. */
export function useCountdown(seconds: number, startImmediately = true) {
  const [remaining, setRemaining] = useState(startImmediately ? seconds : 0);

  useEffect(() => {
    if (remaining <= 0) {
      return;
    }
    const timer = setTimeout(() => setRemaining(r => r - 1), 1000);
    return () => clearTimeout(timer);
  }, [remaining]);

  const restart = useCallback(() => setRemaining(seconds), [seconds]);

  return { remaining, isRunning: remaining > 0, restart };
}
