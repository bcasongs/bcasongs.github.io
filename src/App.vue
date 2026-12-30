<template>
  <v-app>
    <AppNavigationDrawer />

    <v-main>
      <router-view v-slot="{ Component }">
        <keep-alive include="SongList">
          <component :is="Component" />
        </keep-alive>
      </router-view>
    </v-main>
  </v-app>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import SongsRepository from './services/SongsRepository';
import PlaylistRepository from './services/PlaylistRepository';
import { useAuth } from './composables/useAuth';
import AppNavigationDrawer from './components/AppNavigationDrawer.vue';

const { initializeAuth } = useAuth();

onMounted(() => {
  initializeAuth();
  SongsRepository.initialize();
  PlaylistRepository.initialize();
});
</script>
