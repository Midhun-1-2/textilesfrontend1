import { useEffect, useRef, useState } from 'react';

// Simple seconds-remaining countdown, used to gate the "resend code" link.
export function useCountdown() {
  const [seconds, setSeconds] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (seconds <= 0) {
      clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => {
      setSeconds((s) => Math.max(s - 1, 0));
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [seconds > 0]);

  return [seconds, setSeconds];
}
