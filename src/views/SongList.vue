<template>
  <v-container fluid class="song-list-container pa-0 d-flex flex-column">
    <v-toolbar
      flat
      color="transparent"
      class="app-bar-glass song-list-toolbar"
      data-testid="song-list-toolbar"
    >
      <v-container class="pa-0 fill-height d-flex align-center px-3">
        <v-btn
          icon="menu"
          variant="tonal"
          color="surface-variant"
          density="comfortable"
          rounded="lg"
          class="mr-2"
          aria-label="Deschide meniul"
          data-testid="nav-drawer-toggle-btn"
          @click="toggleDrawer"
        ></v-btn>

        <v-text-field
          v-model="localSearch"
          placeholder="Search songs..."
          variant="solo"
          flat
          bg-color="surface"
          hide-details
          density="comfortable"
          rounded="xl"
          single-line
          clearable
          clear-icon="close"
          prepend-inner-icon="search"
          class="search-field flex-grow-1"
          @update:model-value="debouncedUpdateSearch"
          @click:clear="clearSearch"
        ></v-text-field>

        <AppBarActions />
      </v-container>
    </v-toolbar>

    <div v-if="loading && songs.length === 0" class="d-flex justify-center my-4">
      <v-progress-circular indeterminate color="primary"></v-progress-circular>
    </div>

    <template v-else>
      <div
        v-if="availableTags.length > 0"
        class="tag-filter-bar px-3 pt-3 pb-1 shrink-0"
        data-testid="tag-filter-bar"
      >
        <v-chip-group
          v-model="selectedTag"
          mandatory
          class="tag-filter-group py-0"
        >
          <v-chip
            :value="null"
            rounded="lg"
            :variant="selectedTag === null ? 'tonal' : 'outlined'"
            :color="selectedTag === null ? 'primary' : 'surface-variant'"
            :ripple="false"
            class="tag-filter-chip font-weight-medium my-0 mr-2"
            :class="{ 'tag-filter-chip--active': selectedTag === null }"
            data-testid="tag-chip-all"
          >
            <span>Toate</span>
            <span class="tag-chip-count">{{ totalSongsCount }}</span>
          </v-chip>

          <v-chip
            v-for="tag in availableTags"
            :key="tag.id"
            :value="tag.id"
            rounded="lg"
            :variant="selectedTag === tag.id ? 'tonal' : 'outlined'"
            :color="selectedTag === tag.id ? 'primary' : 'surface-variant'"
            :ripple="false"
            class="tag-filter-chip font-weight-medium my-0 mr-2"
            :class="{ 'tag-filter-chip--active': selectedTag === tag.id }"
            :data-testid="`tag-chip-${tag.id}`"
          >
            <span>{{ tag.label }}</span>
            <span class="tag-chip-count">{{ tag.count }}</span>
          </v-chip>
        </v-chip-group>
      </div>

      <div
        class="flex-grow-1 song-list-scroll-wrap"
        :class="{ 'song-list-scroll-wrap--masked': availableTags.length > 0 }"
        style="min-height: 0;"
      >
        <v-virtual-scroll
          v-if="songs.length > 0"
          ref="virtualScrollRef"
          :items="songs"
          item-key="id"
          :item-height="104"
          class="h-100 pb-16"
          data-testid="song-virtual-scroll"
          @scroll.passive="handleScroll"
        >
          <template #default="{ item }">
            <SongCard
              :song="item"
              :is-in-playlist="isInPlaylist(item.id)"
              allow-delete
              @toggle-playlist="handleTogglePlaylist"
              @share="handleShare"
              @delete="requestDeleteSong"
            />
          </template>
        </v-virtual-scroll>

        <div v-else class="text-center mt-4 text-medium-emphasis">
          No songs found.
        </div>
      </div>
    </template>

    <v-btn
      v-if="isAuthenticated"
      color="primary"
      icon="add"
      size="large"
      position="fixed"
      location="bottom right"
      class="ma-4 mb-8"
      to="/song/new"
      elevation="4"
      style="z-index: 100;"
    ></v-btn>

    <v-dialog v-model="deleteDialog" max-width="360" :persistent="isDeleting" data-testid="delete-dialog">
      <v-card rounded="xl" class="pa-2">
        <v-card-title class="text-h6 pt-4 px-4">
          Delete song?
        </v-card-title>
        <v-card-text class="px-4 text-body-2 text-on-surface-variant">
          Are you sure you want to permanently delete
          <strong class="text-on-surface">"{{ songToDelete?.title }}"</strong>?
        </v-card-text>
        <v-card-actions class="justify-end px-4 pb-3">
          <v-btn
            data-testid="delete-cancel-btn"
            variant="text"
            rounded="lg"
            :disabled="isDeleting"
            @click="cancelDeleteSong"
          >
            Cancel
          </v-btn>
          <v-btn
            data-testid="delete-confirm-btn"
            color="error"
            variant="flat"
            rounded="lg"
            :loading="isDeleting"
            @click="confirmDeleteSong"
          >
            Delete
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar" :timeout="2000" color="inverse-surface">
      {{ snackbarText }}
      <template #actions>
        <v-btn color="inverse-primary" variant="text" @click="snackbar = false">Close</v-btn>
      </template>
    </v-snackbar>
  </v-container>
</template>

<script setup lang="ts">
defineOptions({ name: 'SongList' });

import { ref, watch, onActivated } from 'vue';
import { useAuth } from '../composables/useAuth';
import { usePlaylist } from '../composables/usePlaylist';
import { useSongActions } from '../composables/useSongActions';
import { useSongs } from '../composables/useSongs';
import { useScrollPosition, type ScrollTarget } from '../composables/useScrollPosition';
import { useNavigationDrawer } from '../composables/useNavigationDrawer';
import SongCard from '../components/SongCard.vue';
import AppBarActions from '../components/AppBarActions.vue';

const { toggleDrawer } = useNavigationDrawer();
const { isAuthenticated } = useAuth();
const { songs, search, selectedTag, availableTags, totalSongsCount, loading } = useSongs();
const { isInPlaylist } = usePlaylist();
const {
  snackbar,
  snackbarText,
  deleteDialog,
  songToDelete,
  isDeleting,
  handleTogglePlaylist,
  handleShare,
  requestDeleteSong,
  cancelDeleteSong,
  confirmDeleteSong
} = useSongActions();

const virtualScrollRef = ref<ScrollTarget>(null);
const { handleScroll, resetScrollPosition } = useScrollPosition(virtualScrollRef);

// Debounced Search Implementation
const localSearch = ref(search.value);

const debounce = <T extends (...args: Parameters<T>) => void>(fn: T, delay: number) => {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
};

const updateSearch = (value: string) => {
  search.value = value;
};

const debouncedUpdateSearch = debounce(updateSearch, 300);

const clearSearch = () => {
  localSearch.value = '';
  search.value = '';
};

// Sync localSearch if search changes externally (e.g. cleared) and reset scroll to top
watch(search, (newValue) => {
  if (localSearch.value !== newValue) {
    localSearch.value = newValue;
  }
  resetScrollPosition();
});

watch(selectedTag, () => {
  resetScrollPosition();
});

onActivated(() => {
  if (window.scrollY !== 0) {
    window.scrollTo(0, 0);
  }
});
</script>

<style scoped>
.song-list-container {
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
}

.song-list-toolbar {
  z-index: 2;
}

.song-list-scroll-wrap--masked {
  -webkit-mask-image: linear-gradient(
    to bottom,
    transparent 0px,
    rgba(0, 0, 0, 0.55) 6px,
    #000 12px,
    #000 100%
  );
  mask-image: linear-gradient(
    to bottom,
    transparent 0px,
    rgba(0, 0, 0, 0.55) 6px,
    #000 12px,
    #000 100%
  );
}

.tag-filter-group :deep(.v-chip) {
  height: 34px;
  padding: 0 14px;
  font-size: 0.8125rem;
}

.tag-chip-count {
  margin-left: 6px;
  font-size: 0.75rem;
  opacity: 0.62;
  font-variant-numeric: tabular-nums;
}

.search-field :deep(.v-field) {
  border: 1px solid rgba(var(--v-theme-outline), 0.35);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.search-field :deep(.v-field--focused) {
  border-color: rgba(var(--v-theme-primary), 0.55);
  box-shadow: 0 0 0 3px rgba(var(--v-theme-primary), 0.12);
}
</style>
