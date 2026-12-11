import { useEffect, useState } from 'react';

export function useDelayedSearchState(value: boolean, delayMs: number): boolean {
  const [delayedValue, setDelayedValue] = useState(value);

  if (value && !delayedValue) {
    setDelayedValue(true);
  }

  useEffect(() => {
    if (value) return;

    const timer = setTimeout(() => {
      setDelayedValue(false);
    }, delayMs);

    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return delayedValue;
}
