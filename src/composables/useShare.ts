export interface ShareResult {
  shared: boolean;
  copied: boolean;
  cancelled?: boolean;
  error?: unknown;
}

const IMMEDIATE_ABORT_MS = 150;

function isAbortError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'name' in err &&
    (err as { name?: unknown }).name === 'AbortError'
  );
}

async function copyToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy execCommand copy
    }
  }

  if (typeof document === 'undefined' || !document.body) {
    return false;
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '0';
  textarea.style.left = '-9999px';
  textarea.style.opacity = '0';

  document.body.appendChild(textarea);
  textarea.focus({ preventScroll: true });
  textarea.select();
  textarea.setSelectionRange(0, text.length);

  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
  }
}

export function useShare() {
  const share = async (title: string, url: string): Promise<ShareResult> => {
    const shareData: ShareData = {
      title,
      text: `Check out "${title}" on BCA Songs`,
      url,
    };

    const canNativeShare =
      typeof navigator.share === 'function' &&
      (typeof navigator.canShare !== 'function' || navigator.canShare(shareData));

    let shareError: unknown;

    if (canNativeShare) {
      const startedAt = Date.now();
      try {
        await navigator.share(shareData);
        return { shared: true, copied: false };
      } catch (err) {
        const elapsed = Date.now() - startedAt;
        if (isAbortError(err) && elapsed >= IMMEDIATE_ABORT_MS) {
          return { shared: false, copied: false, cancelled: true };
        }
        shareError = err;
        console.error('Error sharing:', err);
      }
    }

    const copied = await copyToClipboard(url);
    if (copied) {
      return { shared: false, copied: true };
    }

    return {
      shared: false,
      copied: false,
      error: shareError ?? new Error('Clipboard copy failed'),
    };
  };

  return {
    share,
  };
}
