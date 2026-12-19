import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useSongs } from './useSongs';
import SongsRepository from '../services/SongsRepository';

const { mockSongsData, removeDiacritics } = vi.hoisted(() => ({
  mockSongsData: {
    value: [] as {
      id: string;
      title: string | null;
      content?: string | null;
      bookNumber?: string | number | null;
      tags?: string[];
    }[]
  },
  removeDiacritics: (str: string): string => str.normalize('NFD').replace(/[\u0300-\u036f]/g, ''),
}));

vi.mock('../services/SongsRepository', () => ({
  removeDiacritics,
  default: {
    songs: mockSongsData,
    searchIndex: {
      get value() {
        return mockSongsData.value.map(song => ({
          id: song.id,
          normalizedTitle: removeDiacritics((song.title || '').toLowerCase()),
          normalizedContent: removeDiacritics((song.content || '').toLowerCase()),
          normalizedBookNumber: song.bookNumber != null
            ? removeDiacritics(String(song.bookNumber).trim().toLowerCase())
            : '',
          normalizedTags: Array.isArray(song.tags)
            ? song.tags.map(t => removeDiacritics(String(t).trim().toLowerCase())).filter(Boolean)
            : [],
        }));
      }
    },
    loading: { value: false }
  }
}));

describe('useSongs', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSongsData.value = [];
    (SongsRepository.loading as { value: boolean }).value = false;
    const { search, selectedTag } = useSongs();
    search.value = '';
    selectedTag.value = null;
  });

  it('returns all songs when search is empty', () => {
    mockSongsData.value = [
      { id: '1', title: 'Amazing Grace', content: 'How sweet the sound' },
      { id: '2', title: 'Holy Holy', content: 'Holy is the Lord' }
    ];

    const { songs, search } = useSongs();
    search.value = '';

    expect(songs.value).toHaveLength(2);
  });

  it('filters songs by title', () => {
    mockSongsData.value = [
      { id: '1', title: 'Amazing Grace', content: 'How sweet the sound' },
      { id: '2', title: 'Holy Holy', content: 'Holy is the Lord' }
    ];

    const { songs, search } = useSongs();
    search.value = 'amazing';

    expect(songs.value).toHaveLength(1);
    expect(songs.value[0].title).toBe('Amazing Grace');
  });

  it('filters songs by content', () => {
    mockSongsData.value = [
      { id: '1', title: 'Amazing Grace', content: 'How sweet the sound' },
      { id: '2', title: 'Holy Holy', content: 'Holy is the Lord' }
    ];

    const { songs, search } = useSongs();
    search.value = 'sweet';

    expect(songs.value).toHaveLength(1);
    expect(songs.value[0].title).toBe('Amazing Grace');
  });

  it('is case insensitive', () => {
    mockSongsData.value = [
      { id: '1', title: 'Amazing Grace', content: 'lyrics' }
    ];

    const { songs, search } = useSongs();
    search.value = 'AMAZING';

    expect(songs.value).toHaveLength(1);
  });

  it('returns empty array when no songs match', () => {
    mockSongsData.value = [
      { id: '1', title: 'Amazing Grace', content: 'lyrics' }
    ];

    const { songs, search } = useSongs();
    search.value = 'xyz';

    expect(songs.value).toHaveLength(0);
  });

  it('handles songs with null content gracefully', () => {
    mockSongsData.value = [
      { id: '1', title: 'Amazing Grace', content: null },
      { id: '2', title: 'Holy Holy', content: 'Holy is the Lord' }
    ];

    const { songs, search } = useSongs();
    search.value = 'holy';

    expect(songs.value).toHaveLength(1);
    expect(songs.value[0].title).toBe('Holy Holy');
  });

  it('handles songs with undefined content gracefully', () => {
    mockSongsData.value = [
      { id: '1', title: 'Amazing Grace' },
      { id: '2', title: 'Holy Holy', content: 'Holy is the Lord' }
    ];

    const { songs, search } = useSongs();
    search.value = 'amazing';

    expect(songs.value).toHaveLength(1);
    expect(songs.value[0].title).toBe('Amazing Grace');
  });

  it('handles songs with null title gracefully', () => {
    mockSongsData.value = [
      { id: '1', title: null, content: 'Some lyrics here' }
    ];

    const { songs, search } = useSongs();
    search.value = 'lyrics';

    expect(songs.value).toHaveLength(1);
  });

  it('matches songs ignoring diacritics', () => {
    mockSongsData.value = [
      { id: '1', title: 'Aleluia', content: 'Cantaré' }
    ];

    const { songs, search } = useSongs();
    search.value = 'cantare';

    expect(songs.value).toHaveLength(1);
    expect(songs.value[0].title).toBe('Aleluia');
  });

  it('exposes loading from repository', () => {
    (SongsRepository.loading as { value: boolean }).value = true;

    const { loading } = useSongs();

    expect(loading.value).toBe(true);
  });

  it('filters songs by bookNumber with or without leading #', () => {
    mockSongsData.value = [
      { id: '1', title: 'Alpha', content: 'Lyrics', bookNumber: 142 },
      { id: '2', title: 'Beta', content: 'Lyrics', bookNumber: 87 },
      { id: '3', title: 'Gamma', content: 'Lyrics', bookNumber: null }
    ];

    const { songs, search } = useSongs();
    search.value = '142';
    expect(songs.value.map(s => s.id)).toEqual(['1']);

    search.value = '#87';
    expect(songs.value.map(s => s.id)).toEqual(['2']);
  });

  it('prioritizes exact bookNumber match, then numeric prefix matches, then text matches without duplicates', () => {
    mockSongsData.value = [
      { id: 'text-match', title: 'Psalm 5', content: 'Praise', bookNumber: 15 },
      { id: 'prefix-59', title: 'Alpha Song', content: 'Lyrics', bookNumber: 59 },
      { id: 'mid-25', title: 'Beta Song', content: 'Lyrics', bookNumber: 25 },
      { id: 'prefix-50', title: 'Gamma Song', content: 'Lyrics', bookNumber: 50 },
      { id: 'exact-5', title: 'Zeta Song 5', content: 'Lyrics 5', bookNumber: 5 },
      { id: 'no-num', title: 'No Number', content: 'Lyrics' }
    ];

    const { songs, search } = useSongs();
    search.value = '5';

    expect(songs.value.map(s => s.id)).toEqual([
      'exact-5',
      'prefix-50',
      'prefix-59',
      'text-match'
    ]);
  });

  it('trims search whitespace and returns all songs for whitespace-only queries', () => {
    mockSongsData.value = [
      { id: '1', title: 'Alpha', content: 'Lyrics', bookNumber: 12 },
      { id: '2', title: 'Beta', content: 'Lyrics', bookNumber: 34 }
    ];

    const { songs, search } = useSongs();
    search.value = '   ';
    expect(songs.value).toHaveLength(2);

    search.value = '  #12  ';
    expect(songs.value.map(s => s.id)).toEqual(['1']);
  });

  it('does not match all numbered songs when searching a lone #', () => {
    mockSongsData.value = [
      { id: '1', title: 'Alpha', content: 'Lyrics', bookNumber: 12 },
      { id: '2', title: 'Beta #tag', content: 'Lyrics', bookNumber: 34 }
    ];

    const { songs, search } = useSongs();
    search.value = '#';

    expect(songs.value.map(s => s.id)).toEqual(['2']);
  });

  it('computes availableTags with capitalized labels and unique per-song counts', () => {
    mockSongsData.value = [
      { id: '1', title: 'O, ce veste minunată', content: 'Lyrics', tags: ['colinde', 'colinde'] },
      { id: '2', title: 'O, Betleem', content: 'Lyrics', tags: ['colinde'] },
      { id: '3', title: 'Harul Tău', content: 'Lyrics' }
    ];

    const { availableTags, totalSongsCount } = useSongs();
    expect(totalSongsCount.value).toBe(3);
    expect(availableTags.value).toEqual([
      { id: 'colinde', label: 'Colinde', count: 2 }
    ]);
  });

  it('filters songs by selectedTag and combines with search query', () => {
    mockSongsData.value = [
      { id: '1', title: 'O, ce veste minunată', content: 'Betleem', tags: ['colinde'] },
      { id: '2', title: 'Îngeri mii', content: 'Ceruri', tags: ['colinde'] },
      { id: '3', title: 'Betleemul vechi', content: 'Imn normal' }
    ];

    const { songs, search, selectedTag } = useSongs();
    selectedTag.value = 'colinde';
    expect(songs.value.map(s => s.id)).toEqual(['1', '2']);

    search.value = 'betleem';
    expect(songs.value.map(s => s.id)).toEqual(['1']);

    selectedTag.value = null;
    expect(songs.value.map(s => s.id)).toEqual(['1', '3']);
  });
});
