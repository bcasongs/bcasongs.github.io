<template>
  <v-app-bar flat color="transparent" class="app-bar-glass px-2">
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

      <v-app-bar-title class="text-h7 font-weight-regular text-truncate ml-0 pl-0">
        Playlist
      </v-app-bar-title>

      <AppBarActions :show-playlist="false" />
  </v-app-bar>

  <div class="pb-8">
    <v-container fluid class="pa-0 d-flex flex-column flex-grow-1">
      <div v-if="loading && playlistModel.length === 0" class="d-flex justify-center my-4">
        <v-progress-circular indeterminate color="primary"></v-progress-circular>
      </div>

      <div v-else-if="playlistModel.length === 0" class="text-center mt-4 text-medium-emphasis">
        No songs in playlist.
      </div>

      <VueDraggable
        v-else
        v-model="playlistModel"
        :animation="150"
        handle=".drag-handle"
      >
        <div
          v-for="song in playlistModel"
          :key="song.id"
          class="playlist-row d-flex align-center"
          data-testid="playlist-row"
        >
          <SongCard
            :song="song"
            :is-in-playlist="true"
            class="flex-grow-1 playlist-song-card"
            @toggle-playlist="handleTogglePlaylist"
            @share="handleShare"
          />
          <v-icon
            class="drag-handle cursor-move text-medium-emphasis flex-shrink-0 mt-3 mr-3"
            icon="drag_indicator"
            data-testid="playlist-drag-handle"
          ></v-icon>
        </div>
      </VueDraggable>
    </v-container>

    <v-snackbar v-model="snackbar" :timeout="2000" color="inverse-surface">
      {{ snackbarText }}
      <template #actions>
        <v-btn color="inverse-primary" variant="text" @click="snackbar = false">Close</v-btn>
      </template>
    </v-snackbar>
  </div>
</template>

<script setup lang="ts">
import { useSongActions } from '../composables/useSongActions';
import { usePlaylistSongs } from '../composables/usePlaylistSongs';
import { useAppNavigation } from '../composables/useAppNavigation';
import SongCard from '../components/SongCard.vue';
import AppBarActions from '../components/AppBarActions.vue';
import { VueDraggable } from 'vue-draggable-plus';

const { snackbar, snackbarText, handleTogglePlaylist, handleShare } = useSongActions();
const { playlistModel, loading } = usePlaylistSongs();
const { goBack } = useAppNavigation();
</script>

<style scoped>
.playlist-row {
  width: 100%;
  max-width: 100%;
}

.playlist-song-card {
  min-width: 0;
}
</style>
