import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useShare } from './useShare';

describe('useShare', () => {
  const originalShare = navigator.share;
  const originalCanShare = navigator.canShare;
  const originalClipboard = navigator.clipboard;
  const originalExecCommand = document.execCommand;

  const setNavigatorProp = (key: 'share' | 'canShare' | 'clipboard', value: unknown) => {
    Object.defineProperty(navigator, key, {
      value,
      configurable: true,
      writable: true,
    });
  };

  beforeEach(() => {
    vi.restoreAllMocks();
    setNavigatorProp('share', undefined);
    setNavigatorProp('canShare', undefined);
    setNavigatorProp('clipboard', undefined);
    document.execCommand = vi.fn(() => false);
  });

  afterEach(() => {
    setNavigatorProp('share', originalShare);
    setNavigatorProp('canShare', originalCanShare);
    setNavigatorProp('clipboard', originalClipboard);
    document.execCommand = originalExecCommand;
    vi.useRealTimers();
  });

  it('uses native navigator.share when supported and resolves shared: true', async () => {
    const shareMock = vi.fn().mockResolvedValue(undefined);
    setNavigatorProp('share', shareMock);

    const { share } = useShare();
    const result = await share('Amazing Grace', 'https://bcasongs.github.io/song/1');

    expect(shareMock).toHaveBeenCalledWith({
      title: 'Amazing Grace',
      text: 'Check out "Amazing Grace" on BCA Songs',
      url: 'https://bcasongs.github.io/song/1',
    });
    expect(result).toEqual({ shared: true, copied: false });
  });

  it('treats AbortError after user interaction delay as cancelled without copying', async () => {
    vi.useFakeTimers();
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    setNavigatorProp('clipboard', { writeText: writeTextMock });

    const abortError = new DOMException('Share canceled', 'AbortError');
    const shareMock = vi.fn(
      () =>
        new Promise<void>((_resolve, reject) => {
          setTimeout(() => reject(abortError), 300);
        })
    );
    setNavigatorProp('share', shareMock);

    const { share } = useShare();
    const promise = share('Amazing Grace', 'https://bcasongs.github.io/song/1');
    await vi.advanceTimersByTimeAsync(300);
    const result = await promise;

    expect(result).toEqual({ shared: false, copied: false, cancelled: true });
    expect(writeTextMock).not.toHaveBeenCalled();
  });

  it('falls back to clipboard when navigator.share fails immediately with AbortError', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    setNavigatorProp('clipboard', { writeText: writeTextMock });

    const abortError = new DOMException('Share prompt failed', 'AbortError');
    setNavigatorProp('share', vi.fn().mockRejectedValue(abortError));

    const { share } = useShare();
    const result = await share('Amazing Grace', 'https://bcasongs.github.io/song/1');

    expect(writeTextMock).toHaveBeenCalledWith('https://bcasongs.github.io/song/1');
    expect(result).toEqual({ shared: false, copied: true });
    expect(consoleSpy).toHaveBeenCalled();
  });

  it('falls back to clipboard when navigator.share rejects with NotAllowedError', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    setNavigatorProp('clipboard', { writeText: writeTextMock });

    const notAllowed = new DOMException('Not allowed', 'NotAllowedError');
    setNavigatorProp('share', vi.fn().mockRejectedValue(notAllowed));

    const { share } = useShare();
    const result = await share('Amazing Grace', 'https://bcasongs.github.io/song/1');

    expect(writeTextMock).toHaveBeenCalledWith('https://bcasongs.github.io/song/1');
    expect(result).toEqual({ shared: false, copied: true });
    expect(consoleSpy).toHaveBeenCalled();
  });

  it('skips navigator.share and copies directly when navigator.canShare returns false', async () => {
    const shareMock = vi.fn();
    const canShareMock = vi.fn(() => false);
    const writeTextMock = vi.fn().mockResolvedValue(undefined);

    setNavigatorProp('share', shareMock);
    setNavigatorProp('canShare', canShareMock);
    setNavigatorProp('clipboard', { writeText: writeTextMock });

    const { share } = useShare();
    const result = await share('Amazing Grace', 'https://bcasongs.github.io/song/1');

    expect(canShareMock).toHaveBeenCalled();
    expect(shareMock).not.toHaveBeenCalled();
    expect(writeTextMock).toHaveBeenCalledWith('https://bcasongs.github.io/song/1');
    expect(result).toEqual({ shared: false, copied: true });
  });

  it('falls back to document.execCommand copy when navigator.clipboard.writeText fails', async () => {
    setNavigatorProp('clipboard', {
      writeText: vi.fn().mockRejectedValue(new DOMException('Denied', 'NotAllowedError')),
    });
    const execCommandMock = vi.fn(() => true);
    document.execCommand = execCommandMock;

    const { share } = useShare();
    const result = await share('Amazing Grace', 'https://bcasongs.github.io/song/1');

    expect(execCommandMock).toHaveBeenCalledWith('copy');
    expect(result).toEqual({ shared: false, copied: true });
  });

  it('returns error result when both native share and clipboard fallbacks fail', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const shareErr = new DOMException('Failed', 'DataError');
    setNavigatorProp('share', vi.fn().mockRejectedValue(shareErr));
    setNavigatorProp('clipboard', {
      writeText: vi.fn().mockRejectedValue(new Error('Clipboard unavailable')),
    });
    document.execCommand = vi.fn(() => false);

    const { share } = useShare();
    const result = await share('Amazing Grace', 'https://bcasongs.github.io/song/1');

    expect(result.shared).toBe(false);
    expect(result.copied).toBe(false);
    expect(result.error).toBe(shareErr);
    expect(consoleSpy).toHaveBeenCalled();
  });
});
