import { ref, computed } from 'vue';
import SongsRepository, { removeDiacritics } from '../services/SongsRepository';

const search = ref('');

export function useSongs() {
  const songs = computed(() => {
    const trimmed = search.value.trim();
    if (!trimmed) return SongsRepository.songs.value;

    const term = removeDiacritics(trimmed.toLowerCase());
    const bookTerm = term.replace(/^#/, '');

    const allSongs = SongsRepository.songs.value;
    type SongItem = (typeof allSongs)[number];

    const songById = new Map<string, SongItem>();
    for (const song of allSongs) {
      songById.set(song.id, song);
    }

    const exactBookMatches: SongItem[] = [];
    const prefixBookMatches: { song: SongItem; bookNumber: string }[] = [];
    const textMatches: SongItem[] = [];

    for (const entry of SongsRepository.searchIndex.value) {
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

  return { songs, search, loading };
}
