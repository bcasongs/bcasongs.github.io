<template>
  <v-app-bar
    flat
    color="transparent"
    class="song-detail-bar px-2"
    :class="showStickyTitle ? 'app-bar-glass' : 'app-bar-transparent'"
  >
    <v-btn
      icon="chevron_left"
      variant="tonal"
      color="surface-variant"
      class="mr-2"
      density="comfortable"
      rounded="lg"
      @click="goBack"
    >
    </v-btn>

    <div class="bar-crossfade-slot flex-grow-1">
      <div
        data-testid="song-bar-actions"
        class="bar-crossfade-layer bar-crossfade-actions d-flex align-center justify-end"
        :class="{ 'bar-crossfade-actions--hidden': showStickyTitle }"
        :aria-hidden="showStickyTitle"
      >
        <AppBarActions />
      </div>

      <div
        data-testid="sticky-song-title"
        class="bar-crossfade-layer bar-crossfade-title d-flex align-center"
        :class="{ 'bar-crossfade-title--hidden': !showStickyTitle }"
        :aria-hidden="!showStickyTitle"
      >
        <span class="text-subtitle-1 font-weight-medium text-truncate w-100">
          {{ song?.title }}
        </span>
      </div>
    </div>
  </v-app-bar>

  <v-app-bar location="bottom" flat color="transparent" class="app-bar-glass--bottom px-2">
    <SongMetaBadges
      :original-key="song?.originalKey"
      :book-number="song?.bookNumber"
    />

    <v-spacer></v-spacer>
    
    <v-btn
      variant="tonal"
      color="surface-variant"
      title="Change Font Size"
      class="ml-2"
      density="comfortable"
      rounded="lg"
      :ripple="false"
      :disabled="isEditMode"
      data-testid="font-size-btn"
      icon="format_size"
      @click="cycleFontSize"
    >
      
    </v-btn>

    <v-btn
      variant="tonal"
      color="surface-variant"
      title="Share Song"
      class="ml-2"
      density="comfortable"
      rounded="lg"
      :ripple="false"
      :disabled="isEditMode"
      icon="share"
      @click="handleShare(song)"
    >
    </v-btn>

    <v-btn
      v-if="isAuthenticated"
      data-testid="key-btn"
      variant="tonal"
      color="surface-variant"
      title="Change Key"
      class="ml-2 font-weight-bold text-none"
      density="comfortable"
      rounded="lg"
      :ripple="false"
      :disabled="isEditMode"
      icon="music_note"
      @click="openKeyDialog"
    >
    </v-btn>

    <v-btn
      v-if="isAuthenticated"
      data-testid="edit-btn"
      variant="tonal"
      :color="isEditMode ? 'primary' : 'surface-variant'"
      :disabled="isSaving"
      :loading="isSaving"
      title="Edit Mode"
      class="ml-2"
      density="comfortable"
      rounded="lg"
      :ripple="false"
      :icon="isEditMode ? 'check' : 'edit'"
      @click="toggleEditMode"
    >
    </v-btn>

    <v-btn
      v-if="isAuthenticated"
      variant="tonal"
      :color="songInPlaylist ? 'primary' : 'surface-variant'"
      class="ml-2"
      title="Toggle Playlist"
      density="comfortable"
      rounded="lg"
      :ripple="false"
      :disabled="isEditMode"
      :icon="songInPlaylist ? 'playlist_remove' : 'playlist_add'"
      @click="song?.id && handleTogglePlaylist(song.id)"
    >
    </v-btn>
  </v-app-bar>

  <v-row v-if="loading">
    <v-col cols="12" class="text-center">
      <v-progress-circular indeterminate color="primary"></v-progress-circular>
    </v-col>
  </v-row>

  <div v-else-if="song">
    <div class="song-content px-3 pt-1 pb-8">
      <header
        v-if="!isEditMode"
        ref="heroHeaderRef"
        data-testid="song-hero-header"
        class="song-hero-header px-1 pt-1 pb-3 mb-2"
        :class="{ 'song-hero-header--hidden': isTitleScrolledPast }"
      >
        <h1 data-testid="song-hero-title" class="song-hero-title font-weight-medium text-on-surface">
          {{ song.title }}
        </h1>
      </header>

      <v-text-field
        v-if="isEditMode"
        v-model="editTitle"
        hide-details
        density="compact"
        class="mb-4"
        data-testid="title-input"
      ></v-text-field>

      <div
        v-for="(paragraph, pIndex) in paragraphs"
        :key="paragraph.id"
        :data-testid="!isEditMode ? `section-box-${paragraph.type || 'verse'}` : undefined"
        :class="
          isEditMode
            ? 'mb-6'
            : [
                'lyrics-section mb-4',
                paragraph.type === 'chorus' ? 'lyrics-section--chorus' : '',
                paragraph.type === 'coda' ? 'lyrics-section--coda' : ''
              ]
        "
      >
        <div class="mb-2 d-flex align-center">
          <template v-if="isEditMode">
            <v-btn-toggle
              v-model="paragraph.type"
              mandatory
              density="compact"
              color="primary"
              variant="outlined"
              divided
              rounded="lg"
            >
              <v-btn value="verse" size="small" class="text-uppercase">Verse</v-btn>
              <v-btn value="chorus" size="small" class="text-uppercase">Chorus</v-btn>
              <v-btn value="coda" size="small" class="text-uppercase">Coda</v-btn>
            </v-btn-toggle>

            <v-spacer></v-spacer>

            <v-btn-group
              variant="outlined"
              density="compact"
              divided
              rounded="lg"
              class="ml-2"
            >
              <v-btn
                size="small"
                title="Add Above"
                data-testid="add-above-btn"
                @click="onAddParagraph(pIndex, 'above')"
              >
                <v-icon icon="add_row_above"></v-icon>
              </v-btn>
              <v-btn
                size="small"
                title="Add Below"
                data-testid="add-below-btn"
                @click="onAddParagraph(pIndex, 'below')"
              >
                <v-icon icon="add_row_below"></v-icon>
              </v-btn>
              <v-btn
                size="small"
                title="Delete Paragraph"
                :disabled="paragraphs.length <= 1"
                data-testid="delete-paragraph-btn"
                @click="removeParagraph(pIndex)"
              >
                <v-icon icon="delete"></v-icon>
              </v-btn>
            </v-btn-group>
          </template>
          <template v-else>
            <v-chip
              data-testid="section-chip"
              size="small"
              :color="getSectionColor(paragraph.type)"
              variant="tonal"
              label
              class="section-badge text-uppercase font-weight-semibold"
            >
              {{ sectionLabels[pIndex] }}
            </v-chip>
          </template>
        </div>

        <v-textarea
          v-if="isEditMode"
          :ref="el => setTextareaRef(el, paragraph.id)"
          v-model="paragraph.editText"
          auto-grow
          hide-details
          rows="2"
          density="compact"
          data-testid="lyrics-textarea"
        ></v-textarea>
        <v-sheet v-else color="transparent">
          <div
            v-for="(line, lineIndex) in paragraph.lines"
            :key="lineIndex"
            class="lyrics mb-1"
            :class="fontSizeClass"
          >
            {{ line.text }}
          </div>
        </v-sheet>
      </div>
    </div>
  </div>

  <v-row v-else>
    <v-col cols="12">
      <v-alert type="error" text="Song not found"></v-alert>
    </v-col>
  </v-row>

  <v-snackbar v-model="snackbar" :timeout="2000" color="inverse-surface">
    {{ snackbarText }}
    <template #actions>
      <v-btn color="inverse-primary" variant="text" @click="snackbar = false">Close</v-btn>
    </template>
  </v-snackbar>

  <v-dialog v-model="keyDialog" max-width="320">
    <v-card rounded="xl" class="pa-4">
      <v-card-text class="pt-4">
        <div class="text-center text-h4 mb-6">
          {{ formatMusicalKey(`${selectedRoot}${selectedAccidental}${selectedQuality}`) }}
        </div>

        <v-row>
          <v-col cols="12">
            <v-select
              v-model="selectedRoot"
              :items="['C', 'D', 'E', 'F', 'G', 'A', 'B']"
              label="Note"
              variant="outlined"
              rounded="lg"
              density="comfortable"
              menu-icon="arrow_drop_down"
            ></v-select>
          </v-col>
          <v-col cols="12">
            <v-select
              v-model="selectedAccidental"
              :items="[
                { title: '♮ (Natural)', value: '' },
                { title: '♭ (Flat)', value: 'b' },
                { title: '♯ (Sharp)', value: '#' }
              ]"
              label="Accidental"
              variant="outlined"
              rounded="lg"
              density="comfortable"
              menu-icon="arrow_drop_down"
            ></v-select>
          </v-col>
          <v-col cols="12">
            <v-select
              v-model="selectedQuality"
              :items="[
                { title: 'Major', value: '' },
                { title: 'Minor', value: 'm' }
              ]"
              label="Type"
              variant="outlined"
              rounded="lg"
              density="comfortable"
              menu-icon="arrow_drop_down"
            ></v-select>
          </v-col>
        </v-row>
      </v-card-text>
      <v-card-actions class="justify-space-between px-2 pb-2">
        <v-btn data-testid="key-cancel-btn" variant="text" rounded="lg" @click="keyDialog = false">Cancel</v-btn>
        <v-btn data-testid="key-save-btn" color="primary" variant="flat" rounded="lg" @click="saveKeyChange">Change</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

</template>

<script setup lang="ts">
import { ref, computed, watch, onUnmounted, nextTick } from 'vue';
import { useRoute } from 'vue-router';

import { usePlaylist } from '../composables/usePlaylist';
import { useAuth } from '../composables/useAuth';
import { useSongSettings } from '../composables/useSongSettings';
import { useSongEditor } from '../composables/useSongEditor';
import { useKeyManager } from '../composables/useKeyManager';
import { useSongActions } from '../composables/useSongActions';
import { useCurrentSong } from '../composables/useCurrentSong';
import { useAppNavigation } from '../composables/useAppNavigation';
import { useWakeLock } from '../composables/useWakeLock';
import type { Song } from '../services/SongsRepository';
import LyricsService, { type ParagraphType } from '../services/LyricsService';
import SongMetaBadges from '../components/SongMetaBadges.vue';
import AppBarActions from '../components/AppBarActions.vue';
import { formatMusicalKey } from '../utils/musicKey';

const SECTION_COLORS: Record<ParagraphType, string> = {
  verse: 'surface-variant',
  chorus: 'primary',
  coda: 'tertiary'
};

const getSectionColor = (type: ParagraphType | undefined): string =>
  (type && SECTION_COLORS[type]) || SECTION_COLORS.verse;

const route = useRoute();
const { isInPlaylist } = usePlaylist();
const { isAuthenticated } = useAuth();
const { fontSizeClass, cycleFontSize } = useSongSettings();
const { goBack } = useAppNavigation();
useWakeLock();

const { snackbar, snackbarText, handleTogglePlaylist, handleShare } = useSongActions();
const songId = route.params.id as string;
const { song, loading } = useCurrentSong(songId, (resolvedSong: Song) => initializeEditor(resolvedSong));
const { isEditMode, isSaving, editTitle, paragraphs, initializeEditor, addParagraph, removeParagraph, toggleEditMode } = useSongEditor(song, snackbarText, snackbar);
const { keyDialog, selectedRoot, selectedAccidental, selectedQuality, openKeyDialog, saveKeyChange } = useKeyManager(song, snackbarText, snackbar);

const songInPlaylist = computed(() => (song.value && song.value.id) ? isInPlaylist(song.value.id) : false);
const sectionLabels = computed(() => LyricsService.getSectionLabels(paragraphs.value));

const heroHeaderRef = ref<HTMLElement | null>(null);
const isTitleScrolledPast = ref(false);
const showStickyTitle = computed(() => isEditMode.value || isTitleScrolledPast.value);
let headerObserver: IntersectionObserver | null = null;

const disconnectHeaderObserver = () => {
  if (headerObserver) {
    headerObserver.disconnect();
    headerObserver = null;
  }
};

watch(heroHeaderRef, (el) => {
  disconnectHeaderObserver();
  isTitleScrolledPast.value = false;
  if (!el || typeof IntersectionObserver === 'undefined') return;

  headerObserver = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (entry) {
        isTitleScrolledPast.value = entry.intersectionRatio < 0.9;
      }
    },
    { rootMargin: '-64px 0px 0px 0px', threshold: [0.9] }
  );
  headerObserver.observe(el);
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const textareaRefs = new Map<string, any>();
const setTextareaRef = (el: unknown, id: string) => {
  if (el) {
    textareaRefs.set(id, el);
  } else {
    textareaRefs.delete(id);
  }
};

const onAddParagraph = (index: number, position: 'above' | 'below') => {
  const newId = addParagraph(index, position);
  nextTick(() => {
    const component = textareaRefs.get(newId);
    if (component) {
      const target = component.$el?.querySelector('textarea') || component;
      target.focus?.();
    }
  });
};

onUnmounted(() => {
  disconnectHeaderObserver();
  isEditMode.value = false;
});
</script>

<style scoped>
.song-detail-bar {
  transition: background-color 0.16s ease, border-color 0.16s ease;
}

.bar-crossfade-slot {
  position: relative;
  min-width: 0;
  height: 44px;
}

.bar-crossfade-layer {
  position: absolute;
  inset: 0;
  transition: opacity 0.16s ease, transform 0.16s ease;
}

.bar-crossfade-actions--hidden {
  opacity: 0;
  transform: translateY(-5px);
  pointer-events: none;
}

.bar-crossfade-title {
  pointer-events: none;
}

.bar-crossfade-title--hidden {
  opacity: 0;
  transform: translateY(5px);
}

.song-content {
  max-width: 720px;
  margin: 0 auto;
}

.song-hero-header {
  transition: opacity 0.16s ease;
}

.song-hero-header--hidden {
  opacity: 0;
}

.song-hero-title {
  font-size: clamp(1.4rem, 4.5vw, 1.75rem);
  line-height: 1.3;
  letter-spacing: -0.01em;
}

.section-badge {
  letter-spacing: 0.06em;
}

.lyrics-text-1 {
  font-size: 1.25rem; /* 20px */
  line-height: 1.6;
  font-weight: 400;
}

.lyrics-text-2 {
  font-size: 1.375rem; /* 22px */
  line-height: 1.6;
  font-weight: 400;
}

.lyrics-text-3 {
  font-size: 1.5rem; /* 24px */
  line-height: 1.6;
  font-weight: 400;
}

.lyrics {
  white-space: pre-wrap; /* Preserve spaces in lyrics */
  line-height: 1.5;
}
</style>
