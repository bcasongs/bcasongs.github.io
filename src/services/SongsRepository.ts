import { ref, readonly, computed } from 'vue';
import { db } from '../firebaseConfig';
import { collection, getDocs, getDoc, query, orderBy, limit, startAfter, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';

const PAGE_SIZE = 20;

export interface Song {
  id: string
  title: string
  content: string
  originalKey?: string | null
  bookNumber?: string | number | null
  tags?: readonly string[]
  createdAt?: unknown
  updatedAt?: unknown
}

export interface SongSearchIndex {
  id: string
  normalizedTitle: string
  normalizedContent: string
  normalizedBookNumber: string
  normalizedTags: string[]
}

export const removeDiacritics = (str: string): string =>
  str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const _songs = ref<Song[]>([]);
const _loading = ref(true);
const _error = ref<string | null>(null);
const _fullyLoaded = ref(false);

const _searchIndex = computed<SongSearchIndex[]>(() =>
  _songs.value.map(song => ({
    id: song.id,
    normalizedTitle: removeDiacritics((song.title || '').toLowerCase()),
    normalizedContent: removeDiacritics((song.content || '').toLowerCase()),
    normalizedBookNumber: song.bookNumber != null
      ? removeDiacritics(String(song.bookNumber).trim().toLowerCase())
      : '',
    normalizedTags: Array.isArray(song.tags)
      ? song.tags
          .map(tag => removeDiacritics(String(tag).trim().toLowerCase()))
          .filter(Boolean)
      : [],
  }))
);

export default {
  songs: readonly(_songs),
  searchIndex: readonly(_searchIndex),
  loading: readonly(_loading),
  error: readonly(_error),
  fullyLoaded: readonly(_fullyLoaded),

  async initialize(): Promise<void> {
    if (_loading.value === false && _songs.value.length > 0) return;

    _loading.value = true;
    _error.value = null;
    _fullyLoaded.value = false;

    const songsCollection = collection(db, 'songs');

    try {
      // First page
      const firstQuery = query(songsCollection, orderBy('title'), limit(PAGE_SIZE));
      const firstSnapshot = await getDocs(firstQuery);

      _songs.value = firstSnapshot.docs.map(d => ({ id: d.id, ...d.data() } as Song));
      _loading.value = false;

      if (firstSnapshot.docs.length < PAGE_SIZE) {
        _fullyLoaded.value = true;
        return;
      }

      let lastDoc: unknown = firstSnapshot.docs[firstSnapshot.docs.length - 1];

      // Remaining pages in background
      while (true) {
        const nextQuery = query(songsCollection, orderBy('title'), startAfter(lastDoc), limit(PAGE_SIZE));
        const nextSnapshot = await getDocs(nextQuery);

        if (nextSnapshot.docs.length === 0) break;

        _songs.value = [
          ..._songs.value,
          ...nextSnapshot.docs.map(d => ({ id: d.id, ...d.data() } as Song))
        ];

        if (nextSnapshot.docs.length < PAGE_SIZE) break;
        lastDoc = nextSnapshot.docs[nextSnapshot.docs.length - 1];
      }

      _fullyLoaded.value = true;
    } catch (err) {
      console.error("Firestore Error:", err);
      _error.value = (err as Error).message;
      _loading.value = false;
    }
  },

  stop(): void {
    _songs.value = [];
    _loading.value = true;
    _fullyLoaded.value = false;
    _error.value = null;
  },

  async getSong(id: string): Promise<Song | null> {
    const local = _songs.value.find(s => s.id === id);
    if (local) return local;

    const docSnap = await getDoc(doc(db, 'songs', id));
    if (docSnap.exists()) {
      const song: Song = { id: docSnap.id, ...docSnap.data() } as Song;
      if (!_songs.value.find(s => s.id === id)) {
        _songs.value = [..._songs.value, song];
      }
      return song;
    }
    return null;
  },

  // --- Write Operations ---

  async addSong(title: string, content: string, key: string | null = null): Promise<string> {
    try {
      const normalizedKey = key || null;
      const docRef = await addDoc(collection(db, 'songs'), {
        title,
        content,
        originalKey: normalizedKey,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      const newSong: Song = {
        id: docRef.id,
        title,
        content,
        originalKey: normalizedKey
      };

      if (!_songs.value.some(s => s.id === docRef.id)) {
        _songs.value = [..._songs.value, newSong].sort((a, b) =>
          (a.title || '').localeCompare(b.title || '')
        );
      }

      return docRef.id;
    } catch (e) {
      console.error("Error adding song:", e);
      throw e;
    }
  },

  async save(id: string, content: string, title: string | null = null, originalKey: string | null = null): Promise<void> {
    const updateData: Record<string, unknown> = {
      content,
      updatedAt: serverTimestamp()
    };

    if (title) updateData.title = title;
    if (originalKey !== null) updateData.originalKey = originalKey;

    try {
      const songRef = doc(db, 'songs', id);
      await updateDoc(songRef, updateData);

      const index = _songs.value.findIndex(s => s.id === id);
      if (index !== -1) {
        const updatedSong: Song = {
          ..._songs.value[index],
          content,
          ...(title ? { title } : {}),
          ...(originalKey !== null ? { originalKey } : {})
        };
        const nextSongs = [..._songs.value];
        nextSongs[index] = updatedSong;
        if (title) {
          nextSongs.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
        }
        _songs.value = nextSongs;
      }
    } catch (e) {
      console.error("Error updating song:", e);
      throw e;
    }
  },

  async deleteSong(id: string): Promise<void> {
    try {
      await deleteDoc(doc(db, 'songs', id));
      _songs.value = _songs.value.filter(s => s.id !== id);
    } catch (e) {
      console.error("Error deleting song:", e);
      throw e;
    }
  }
};
