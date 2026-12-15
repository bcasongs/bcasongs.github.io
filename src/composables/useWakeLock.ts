import { ref, onMounted, onUnmounted } from 'vue';

interface WakeLockSentinelLike {
  released?: boolean;
  release: () => Promise<void>;
  addEventListener: (type: 'release', listener: () => void) => void;
  removeEventListener?: (type: 'release', listener: () => void) => void;
}

interface NavigatorWithWakeLock {
  wakeLock?: {
    request: (type: 'screen') => Promise<WakeLockSentinelLike>;
  };
}

export function useWakeLock() {
  const isSupported =
    typeof navigator !== 'undefined' &&
    'wakeLock' in navigator &&
    typeof (navigator as unknown as NavigatorWithWakeLock).wakeLock?.request === 'function';

  const isActive = ref(false);
  let sentinel: WakeLockSentinelLike | null = null;
  let isRequesting = false;
  let isDisposed = false;

  const handleRelease = () => {
    sentinel = null;
    isActive.value = false;
  };

  const request = async (): Promise<void> => {
    if (!isSupported || isDisposed || sentinel || isRequesting) return;
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;

    isRequesting = true;
    try {
      const wakeLock = (navigator as unknown as NavigatorWithWakeLock).wakeLock;
      const acquired = await wakeLock!.request('screen');

      if (isDisposed) {
        await acquired.release().catch(() => {});
        return;
      }

      sentinel = acquired;
      isActive.value = true;
      sentinel.addEventListener('release', handleRelease);
    } catch {
      // Gracefully ignore Wake Lock denials (e.g., low battery mode or restricted context)
      isActive.value = false;
    } finally {
      isRequesting = false;
    }
  };

  const release = async (): Promise<void> => {
    if (!sentinel) return;
    const current = sentinel;
    sentinel = null;
    isActive.value = false;
    current.removeEventListener?.('release', handleRelease);
    try {
      await current.release();
    } catch {
      // Ignore already-released errors
    }
  };

  const handleVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      void request();
    }
  };

  onMounted(() => {
    isDisposed = false;
    void request();
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }
  });

  onUnmounted(() => {
    isDisposed = true;
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    }
    void release();
  });

  return {
    isSupported,
    isActive,
    request,
    release
  };
}
