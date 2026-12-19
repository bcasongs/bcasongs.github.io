import { ref, computed } from 'vue';
import SongsRepository, { removeDiacritics } from '../services/SongsRepository';

export interface TagFilterOption {
  id: string;
  label: string;
  count: number;
}

const search = ref('');
const selectedTag = ref<string | null>(null);

export const formatTagLabel = (tag: string): string =>
  tag ? tag.charAt(0).toUpperCase() + tag.slice(1) : '';

export function useSongs() {
  const totalSongsCount = computed(() => SongsRepository.songs.value.length);

  const availableTags = computed<TagFilterOption[]>(() => {
    const counts = new Map<string, number>();
    for (const entry of SongsRepository.searchIndex.value) {
      const uniqueTags = new Set(entry.normalizedTags);
      for (const tag of uniqueTags) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
    }

    return Array.from(counts.entries())
      .map(([id, count]) => ({
        id,
        label: formatTagLabel(id),
        count,
      }))
      .sort((a, b) => a.label.localeCompare(b.label));
  });

  const songs = computed(() => {
    const activeTag = selectedTag.value
      ? removeDiacritics(selectedTag.value.trim().toLowerCase())
      : null;
    const trimmed = search.value.trim();

    if (!activeTag && !trimmed) return SongsRepository.songs.value;

    const allSongs = SongsRepository.songs.value;
    type SongItem = (typeof allSongs)[number];

    const songById = new Map<string, SongItem>();
    for (const song of allSongs) {
      songById.set(song.id, song);
    }

    const index = SongsRepository.searchIndex.value;

    if (!trimmed) {
      const tagMatches: SongItem[] = [];
      for (const entry of index) {
        if (activeTag && !entry.normalizedTags.includes(activeTag)) continue;
        const song = songById.get(entry.id);
        if (song) tagMatches.push(song);
      }
      return tagMatches;
    }

    const term = removeDiacritics(trimmed.toLowerCase());
    const bookTerm = term.replace(/^#/, '');

    const exactBookMatches: SongItem[] = [];
    const prefixBookMatches: { song: SongItem; bookNumber: string }[] = [];
    const textMatches: SongItem[] = [];

    for (const entry of index) {
      if (activeTag && !entry.normalizedTags.includes(activeTag)) continue;

      const song = songById.get(entry.id);
      if (!song) continue;

      if (bookTerm && entry.normalizedBookNumber) {
        if (entry.normalizedBookNumber === bookTerm) {
          exactBookMatches.push(song);
          continue;
        }
        if (entry.normalizedBookNumber.startsWith(bookTerm)) {
          prefixBookMatches.push({ song, bookNumber: entry.normalizedBookNumber });
          continue;
        }
      }

      if (entry.normalizedTitle.includes(term) || entry.normalizedContent.includes(term)) {
        textMatches.push(song);
      }
    }

    prefixBookMatches.sort((a, b) =>
      a.bookNumber.localeCompare(b.bookNumber, undefined, { numeric: true })
    );

    return [
      ...exactBookMatches,
      ...prefixBookMatches.map(match => match.song),
      ...textMatches,
    ];
  });

  const loading = SongsRepository.loading;

  return { songs, search, selectedTag, availableTags, totalSongsCount, loading };
}
