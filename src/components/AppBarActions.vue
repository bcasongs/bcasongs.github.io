<template>
  <div
    v-if="showPlaylist && !isAuthenticating && isAuthenticated"
    class="d-flex align-center"
  >
    <v-btn
      icon
      variant="tonal"
      color="surface-variant"
      rounded="lg"
      to="/playlist"
      class="ml-2"
      density="comfortable"
      data-testid="playlist-nav-btn"
    >
      <v-badge
        :content="playlistCount"
        :model-value="playlistCount > 0"
        color="primary"
      >
        <v-icon icon="queue_music"></v-icon>
      </v-badge>
    </v-btn>
  </div>
</template>

<script setup lang="ts">
import { useAuth } from '../composables/useAuth';
import { usePlaylist } from '../composables/usePlaylist';

withDefaults(defineProps<{
  showPlaylist?: boolean;
}>(), {
  showPlaylist: true
});

const { isAuthenticated, isAuthenticating } = useAuth();
const { playlistCount } = usePlaylist();
</script>
