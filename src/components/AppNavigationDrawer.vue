<template>
  <v-navigation-drawer
    v-model="isDrawerOpen"
    temporary
    location="left"
    color="surface"
    data-testid="app-navigation-drawer"
  >
    <div class="px-4 pt-5 pb-3">
      <div class="text-h6 font-weight-medium text-on-surface">
        BCA
      </div>
      <div class="text-caption text-medium-emphasis">
        Cântece și plan de citire
      </div>
    </div>

    <v-divider></v-divider>

    <v-list nav density="comfortable" class="pa-2">
      <v-list-item
        prepend-icon="music_note"
        title="Cântece"
        to="/"
        :active="isSongsRoute"
        color="primary"
        rounded="lg"
        data-testid="nav-item-songs"
        @click="closeDrawer"
      ></v-list-item>

      <v-list-item
        prepend-icon="book_open"
        title="Plan de citire"
        to="/plan"
        :active="isPlanRoute"
        color="primary"
        rounded="lg"
        data-testid="nav-item-plan"
        @click="closeDrawer"
      ></v-list-item>
    </v-list>

    <template #append>
      <v-divider></v-divider>
      <UserAuth @action-complete="closeDrawer" />
    </template>
  </v-navigation-drawer>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useNavigationDrawer } from '../composables/useNavigationDrawer';
import UserAuth from './UserAuth.vue';

const route = useRoute();
const { isDrawerOpen, closeDrawer } = useNavigationDrawer();

const isPlanRoute = computed(() =>
  route.name === 'ReadingPlan' || route.name === 'ReadingPlanYear'
);

const isSongsRoute = computed(() => !isPlanRoute.value);
</script>
