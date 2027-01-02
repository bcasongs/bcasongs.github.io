<template>
  <v-navigation-drawer
    v-model="isDrawerOpen"
    temporary
    location="left"
    color="transparent"
    class="app-nav-drawer-glass"
    data-testid="app-navigation-drawer"
  >
    <div class="px-4 pt-5 pb-3 d-flex align-center ga-3">
      <img
        :src="logoUrl"
        alt="BCA"
        width="40"
        height="40"
        class="app-drawer-logo flex-shrink-0"
        data-testid="drawer-logo"
      />
      <div class="min-width-0">
        <div class="text-h6 font-weight-medium text-on-surface">
          BCA
        </div>
        <div class="text-caption text-medium-emphasis text-truncate">
          Cântece și plan de citire
        </div>
      </div>
    </div>

    <v-divider></v-divider>

    <v-list nav density="comfortable" bg-color="transparent" class="pa-2">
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

      <div class="px-4 pt-3 pb-1" data-testid="theme-palette-picker">
        <div
          class="text-caption text-medium-emphasis mb-2"
          data-testid="active-theme-label"
        >
          Temă · {{ activePaletteLabel }}
        </div>
        <div class="d-flex align-center justify-space-between ga-2">
          <v-btn
            v-for="palette in palettes"
            :key="palette.id"
            icon
            variant="flat"
            size="32"
            :ripple="false"
            class="theme-swatch-btn"
            :class="{ 'theme-swatch-btn--active': activePalette === palette.id }"
            :style="{ background: isDark ? palette.swatchDark : palette.swatchLight }"
            :aria-label="`Temă ${palette.label}`"
            :aria-pressed="activePalette === palette.id"
            :title="palette.label"
            :data-testid="`theme-swatch-${palette.id}`"
            @click="setPalette(palette.id)"
          >
            <v-icon
              v-if="activePalette === palette.id"
              icon="check"
              size="16"
              :color="isDark ? 'white' : 'primary'"
              :data-testid="`theme-swatch-check-${palette.id}`"
            ></v-icon>
          </v-btn>
        </div>
      </div>

      <v-list nav density="comfortable" bg-color="transparent" class="pa-2">
        <v-list-item
          :prepend-icon="isDark ? 'light_mode' : 'dark_mode'"
          title="Mod întunecat"
          rounded="lg"
          :aria-label="isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
          data-testid="theme-toggle-btn"
          @click="toggleTheme"
        >
          <template #append>
            <v-switch
              :model-value="isDark"
              color="primary"
              density="compact"
              hide-details
              readonly
              tabindex="-1"
              data-testid="theme-toggle-switch"
            ></v-switch>
          </template>
        </v-list-item>
      </v-list>

      <v-divider></v-divider>
      <UserAuth @action-complete="closeDrawer" />
    </template>
  </v-navigation-drawer>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useNavigationDrawer } from '../composables/useNavigationDrawer';
import { useThemeMode } from '../composables/useThemeMode';
import UserAuth from './UserAuth.vue';

const route = useRoute();
const { isDrawerOpen, closeDrawer } = useNavigationDrawer();
const { isDark, activePalette, palettes, setPalette, toggleTheme } = useThemeMode();

const logoUrl = `${import.meta.env.BASE_URL}icon.svg`;

const activePaletteLabel = computed(
  () => palettes.find((p) => p.id === activePalette.value)?.label ?? ''
);

const isPlanRoute = computed(() =>
  route.name === 'ReadingPlan' || route.name === 'ReadingPlanYear'
);

const isSongsRoute = computed(() => !isPlanRoute.value);
</script>

<style scoped>
.app-drawer-logo {
  border-radius: 10px;
  box-shadow: 0 1px 3px rgba(35, 24, 32, 0.14);
}

.theme-swatch-btn {
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.14);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.theme-swatch-btn--active {
  transform: scale(1.06);
  box-shadow:
    0 0 0 2px rgb(var(--v-theme-surface)),
    0 0 0 4px rgb(var(--v-theme-primary));
}

.min-width-0 {
  min-width: 0;
}
</style>
