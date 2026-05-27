import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

function subscribe(cb: () => void) {
  window.addEventListener("vanroute:update", cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener("vanroute:update", cb);
    window.removeEventListener("storage", cb);
  };
}

/**
 * Reads a value from our localStorage-backed store via useSyncExternalStore.
 * We cache the snapshot and only refresh it when a store-change event fires,
 * so getters that return fresh objects (JSON.parse) don't cause infinite loops.
 */
export function useStoreValue<T>(getter: () => T, fallback: T): T {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const cacheRef = useRef<{ value: T; version: number }>({
    value: fallback,
    version: -1,
  });
  const versionRef = useRef(0);

  const subscribeWithBump = useCallback((cb: () => void) => {
    return subscribe(() => {
      versionRef.current += 1;
      cb();
    });
  }, []);

  const getSnapshot = useCallback(() => {
    if (cacheRef.current.version !== versionRef.current) {
      cacheRef.current = { value: getter(), version: versionRef.current };
    }
    return cacheRef.current.value;
    // getter intentionally not a dep — store events drive refresh.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = useSyncExternalStore(subscribeWithBump, getSnapshot, () => fallback);
  return mounted ? value : fallback;
}
