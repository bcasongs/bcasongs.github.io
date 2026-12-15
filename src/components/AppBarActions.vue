<template>
  <div class="d-flex align-center">
    <v-btn
      v-if="showPlaylist && !isAuthenticating && isAuthenticated"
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

    <v-btn
      icon
      variant="tonal"
      color="surface-variant"
      rounded="lg"
      class="ml-2"
      density="comfortable"
      :title="isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
      :aria-label="isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
      data-testid="theme-toggle-btn"
      @click="toggleTheme"
    >
      <v-icon :icon="isDark ? 'light_mode' : 'dark_mode'"></v-icon>
    </v-btn>

    <UserAuth size="large" :avatar-size="32" class="ml-2" />
  </div>
</template>

<script setup lang="ts">
import { useAuth } from '../composables/useAuth';
import { usePlaylist } from '../composables/usePlaylist';
import { useThemeMode } from '../composables/useThemeMode';
import UserAuth from './UserAuth.vue';

withDefaults(defineProps<{
  showPlaylist?: boolean;
}>(), {
  showPlaylist: true
});

const { isAuthenticated, isAuthenticating } = useAuth();
const { playlistCount } = usePlaylist();
const { isDark, toggleTheme } = useThemeMode();
</script>
