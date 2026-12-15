import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ref, nextTick, computed } from 'vue';

const mockGetSong = vi.hoisted(() => vi.fn());
const mockReorderSongsInPlaylist = vi.hoisted(() => vi.fn());

vi.mock('../services/SongsRepository', () => ({
  default: {
    getSong: mockGetSong,
    songs: { value: [] },
    loading: { value: false }
  }
}));

// We need a reactive ref for the playlist to trigger the watch inside usePlaylistSongs.
const playlistRef = ref<string[]>([]);

vi.mock('./usePlaylist', () => ({
  usePlaylist: () => ({
    playlist: computed(() => playlistRef.value),
    playlistCount: computed(() => playlistRef.value.length),
    reorderPlaylist: mockReorderSongsInPlaylist,
    isInPlaylist: (id: string) => playlistRef.value.includes(id),
    togglePlaylist: vi.fn(),
    replacePlaylist: vi.fn(),
    loading: { value: false },
    error: { value: null }
  })
}));

import { usePlaylistSongs } from './usePlaylistSongs';

describe('usePlaylistSongs', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    playlistRef.value = [];
    mockGetSong.mockReset();
    mockReorderSongsInPlaylist.mockReset();
  });

  it('should return empty playlist model when no songs in playlist', async () => {
    const { playlistModel } = usePlaylistSongs();
    await nextTick();

    expect(playlistModel.value).toEqual([]);
  });

  it('should load songs for playlist ids', async () => {
    const song1 = { id: 'song1', title: 'Song One', content: 'Lyrics 1' };
    const song2 = { id: 'song2', title: 'Song Two', content: 'Lyrics 2' };
    mockGetSong.mockImplementation((id: string) => {
      if (id === 'song1') return Promise.resolve(song1);
      if (id === 'song2') return Promise.resolve(song2);
      return Promise.resolve(null);
    });

    playlistRef.value = ['song1', 'song2'];

    const { playlistModel } = usePlaylistSongs();

    await vi.waitFor(() => {
      expect(playlistModel.value).toHaveLength(2);
    });

    expect(playlistModel.value[0].title).toBe('Song One');
    expect(playlistModel.value[1].title).toBe('Song Two');
  });

  it('should filter out null songs (deleted or missing)', async () => {
    mockGetSong.mockImplementation((id: string) => {
      if (id === 'song1') return Promise.resolve({ id: 'song1', title: 'Song One' });
      return Promise.resolve(null);
    });

    playlistRef.value = ['song1', 'missing-song'];

    const { playlistModel } = usePlaylistSongs();

    await vi.waitFor(() => {
      expect(playlistModel.value).toHaveLength(1);
    });

    expect(playlistModel.value[0].id).toBe('song1');
  });

  it('should set loading to false after songs are loaded', async () => {
    mockGetSong.mockResolvedValue({ id: 'song1', title: 'Song One' });
    playlistRef.value = ['song1'];

    const { playlistModel, loading } = usePlaylistSongs();

    await vi.waitFor(() => {
      expect(playlistModel.value).toHaveLength(1);
    });

    expect(loading.value).toBe(false);
  });

  it('should set loading to false when playlist is empty', async () => {
    playlistRef.value = [];

    const { loading } = usePlaylistSongs();
    await nextTick();

    expect(loading.value).toBe(false);
  });

  it('should handle errors without leaving loading stuck at true', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mockGetSong.mockRejectedValue(new Error('Firestore error'));
    playlistRef.value = ['song1'];

    const { loading } = usePlaylistSongs();

    await vi.waitFor(() => {
      expect(loading.value).toBe(false);
    });
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  it('should discard stale responses on rapid playlist changes', async () => {
    let resolveSong1: (value: unknown) => void;
    const song1Promise = new Promise((resolve) => { resolveSong1 = resolve; });
    const song1 = { id: 'song1', title: 'Song One' };
    const song2 = { id: 'song2', title: 'Song Two' };

    mockGetSong.mockImplementation((id: string) => {
      if (id === 'song1') return song1Promise;
      if (id === 'song2') return Promise.resolve(song2);
      return Promise.resolve(null);
    });

    const { playlistModel } = usePlaylistSongs();
    await nextTick();

    playlistRef.value = ['song1'];
    await nextTick();

    playlistRef.value = ['song2'];

    await vi.waitFor(() => {
      expect(playlistModel.value).toHaveLength(1);
    });
    expect(playlistModel.value[0].id).toBe('song2');

    resolveSong1!(song1);
    await nextTick();
    await nextTick();

    expect(playlistModel.value).toHaveLength(1);
    expect(playlistModel.value[0].id).toBe('song2');
  });

  it('should call reorderPlaylist when setting playlistModel', async () => {
    const song1 = { id: 'song1', title: 'Song One' };
    const song2 = { id: 'song2', title: 'Song Two' };
    mockGetSong.mockImplementation((id: string) => {
      if (id === 'song1') return Promise.resolve(song1);
      if (id === 'song2') return Promise.resolve(song2);
      return Promise.resolve(null);
    });

    playlistRef.value = ['song1', 'song2'];

    const { playlistModel } = usePlaylistSongs();

    await vi.waitFor(() => {
      expect(playlistModel.value).toHaveLength(2);
    });

    playlistModel.value = [song2, song1] as never;

    expect(mockReorderSongsInPlaylist).toHaveBeenCalledWith(['song2', 'song1']);
  });
});
