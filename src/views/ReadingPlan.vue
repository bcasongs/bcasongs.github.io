<template>
  <v-container fluid class="reading-plan-container pa-0 d-flex flex-column">
    <v-toolbar
      flat
      color="transparent"
      class="app-bar-glass reading-plan-toolbar"
      data-testid="reading-plan-toolbar"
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

        <template v-if="activePlan">
          <v-menu v-if="plans.length > 0" location="bottom start">
            <template #activator="{ props }">
              <v-btn
                v-bind="props"
                variant="tonal"
                color="surface-variant"
                rounded="lg"
                density="comfortable"
                append-icon="arrow_drop_down"
                class="font-weight-medium"
                data-testid="plan-year-menu-btn"
              >
                {{ activePlan.year }}
              </v-btn>
            </template>

            <v-list density="comfortable" rounded="lg" data-testid="plan-year-menu-list">
              <v-list-item
                v-for="plan in plans"
                :key="plan.id"
                :to="{ name: 'ReadingPlanYear', params: { year: String(plan.year) } }"
                :active="activePlan.year === plan.year"
                :title="String(plan.year)"
                :subtitle="plan.title"
                color="primary"
                :data-testid="`plan-year-option-${plan.year}`"
              ></v-list-item>
            </v-list>
          </v-menu>

          <v-btn
            v-if="hasCurrentYearPlan"
            variant="tonal"
            color="primary"
            rounded="lg"
            density="comfortable"
            class="ml-2 text-none font-weight-medium"
            data-testid="plan-today-btn"
            @click="handleGoToToday"
          >
            Azi
          </v-btn>
        </template>

        <div
          v-else
          class="text-h6 font-weight-regular text-truncate"
          data-testid="plan-list-toolbar-title"
        >
          Plan de citire
        </div>

        <v-spacer></v-spacer>

        <AppBarActions :show-playlist="false" />
      </v-container>
    </v-toolbar>

    <div
      v-if="loading && plans.length === 0"
      class="d-flex justify-center my-8"
      data-testid="plan-loading"
    >
      <v-progress-circular indeterminate color="primary"></v-progress-circular>
    </div>

    <div
      v-else-if="error && plans.length === 0"
      class="pa-4"
      data-testid="plan-error"
    >
      <v-alert type="error" variant="tonal" rounded="lg">
        Nu s-a putut încărca planul de citire. Încearcă din nou mai târziu.
      </v-alert>
    </div>

    <div
      v-else-if="plans.length === 0"
      class="text-center mt-8 px-4 text-medium-emphasis"
      data-testid="plan-empty"
    >
      Nu există încă planuri de citire disponibile.
    </div>

    <div
      v-else-if="shouldShowPlansList"
      class="flex-grow-1 overflow-y-auto px-3 py-4"
      data-testid="reading-plans-list"
    >
      <v-alert
        v-if="selectedYearParam === null && !hasCurrentYearPlan"
        type="info"
        variant="tonal"
        rounded="lg"
        density="compact"
        class="mb-4"
        data-testid="missing-current-year-notice"
      >
        Nu există un plan de citire pentru anul {{ currentYear }}. Alege un plan disponibil:
      </v-alert>

      <div class="d-flex flex-column ga-3">
        <v-card
          v-for="plan in plans"
          :key="plan.id"
          :to="{ name: 'ReadingPlanYear', params: { year: String(plan.year) } }"
          color="surface"
          variant="flat"
          :ripple="false"
          class="reading-plan-summary-card rounded-lg"
          :data-testid="`plan-list-card-${plan.year}`"
        >
          <v-card-text class="py-3 px-4 d-flex align-center">
            <v-chip
              color="primary"
              variant="tonal"
              rounded="lg"
              class="font-weight-bold mr-3 flex-shrink-0"
            >
              {{ plan.year }}
            </v-chip>

            <div class="flex-grow-1 min-width-0">
              <div class="text-subtitle-1 font-weight-medium text-truncate">
                {{ plan.title }}
              </div>
              <div class="text-caption text-medium-emphasis">
                {{ plan.days.length }} zile
              </div>
            </div>

            <v-icon
              icon="chevron_right"
              color="surface-variant"
              class="ml-2 flex-shrink-0"
            ></v-icon>
          </v-card-text>
        </v-card>
      </div>
    </div>

    <template v-else-if="activePlan">
      <div class="px-3 pt-3 pb-0 shrink-0" data-testid="plan-header">
        <div
          class="text-subtitle-1 font-weight-medium text-on-surface"
          data-testid="plan-title"
        >
          {{ activePlan.title }}
        </div>
      </div>

      <div
        v-if="availableMonths.length > 0"
        ref="monthBarRef"
        class="month-jump-bar px-3 pt-2 pb-1 shrink-0"
        data-testid="month-jump-bar"
      >
        <v-chip-group
          :model-value="activeMonth"
          mandatory
          center-active
          class="month-jump-group py-0"
          @update:model-value="handleSelectMonth"
        >
          <v-chip
            v-for="month in availableMonths"
            :key="month.index"
            :value="month.index"
            rounded="lg"
            :variant="activeMonth === month.index ? 'tonal' : 'outlined'"
            :color="activeMonth === month.index ? 'primary' : 'surface-variant'"
            :ripple="false"
            class="tag-filter-chip font-weight-medium my-0 mr-2"
            :class="{ 'tag-filter-chip--active': activeMonth === month.index }"
            :data-testid="`month-chip-${month.index}`"
          >
            {{ month.label }}
          </v-chip>
        </v-chip-group>
      </div>

      <div
        class="flex-grow-1 reading-plan-scroll-wrap"
        style="min-height: 0;"
      >
        <v-virtual-scroll
          ref="virtualScrollRef"
          :items="days"
          item-key="day"
          :item-height="READING_PLAN_ITEM_HEIGHT"
          class="h-100 pb-8"
          data-testid="reading-plan-virtual-scroll"
          @scroll.passive="handleListScroll"
        >
          <template #default="{ item }">
            <ReadingPlanDayCard :day="item" />
          </template>
        </v-virtual-scroll>
      </div>
    </template>
  </v-container>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch, type ComponentPublicInstance } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  READING_PLAN_ITEM_HEIGHT,
  calculateCenteredScrollTop,
  useReadingPlan
} from '../composables/useReadingPlan';
import { useNavigationDrawer } from '../composables/useNavigationDrawer';
import AppBarActions from '../components/AppBarActions.vue';
import ReadingPlanDayCard from '../components/ReadingPlanDayCard.vue';

type VirtualScrollInstance = ComponentPublicInstance & {
  $el?: HTMLElement;
  scrollToIndex?: (index: number) => void;
};

const route = useRoute();
const router = useRouter();
const { toggleDrawer } = useNavigationDrawer();

const selectedYearParam = computed<number | null>(() => {
  const raw = route.params.year;
  if (typeof raw !== 'string' || !/^\d{4}$/.test(raw)) {
    return null;
  }
  return Number(raw);
});

const {
  plans,
  loading,
  error,
  currentYear,
  hasCurrentYearPlan,
  activePlan,
  shouldShowPlansList,
  days,
  todayIndex,
  availableMonths,
  getMonthIndexForScrollTop
} = useReadingPlan(selectedYearParam);

const virtualScrollRef = ref<VirtualScrollInstance | null>(null);
const monthBarRef = ref<HTMLElement | null>(null);
const activeMonth = ref<number>(0);

const scrollActiveMonthChipIntoView = async (monthIndex: number) => {
  await nextTick();
  const chipEl = monthBarRef.value?.querySelector<HTMLElement>(
    `[data-testid="month-chip-${monthIndex}"]`
  );
  if (chipEl && typeof chipEl.scrollIntoView === 'function') {
    chipEl.scrollIntoView({ inline: 'center', block: 'nearest' });
  }
};

const getScrollElement = (): HTMLElement | null => {
  const target = virtualScrollRef.value;
  if (!target) return null;
  if (target.$el instanceof HTMLElement) return target.$el;
  return null;
};

const scrollToTodayCentered = () => {
  if (todayIndex.value < 0) return;

  const scrollerEl = getScrollElement();
  if (scrollerEl && scrollerEl.clientHeight > 0) {
    const targetTop = calculateCenteredScrollTop(
      todayIndex.value,
      READING_PLAN_ITEM_HEIGHT,
      scrollerEl.clientHeight,
      days.value.length
    );
    scrollerEl.scrollTop = targetTop;
  } else if (typeof virtualScrollRef.value?.scrollToIndex === 'function') {
    virtualScrollRef.value.scrollToIndex(todayIndex.value);
  } else if (scrollerEl) {
    scrollerEl.scrollTop = todayIndex.value * READING_PLAN_ITEM_HEIGHT;
  }

  activeMonth.value = days.value[todayIndex.value]?.monthIndex ?? 0;
};

const scrollToInitialPosition = async () => {
  await nextTick();
  if (!activePlan.value || days.value.length === 0) return;

  if (todayIndex.value >= 0) {
    scrollToTodayCentered();

    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      const expectedMinHeight = days.value.length * READING_PLAN_ITEM_HEIGHT * 0.9;
      let attempts = 0;

      const ensureCentered = () => {
        if (todayIndex.value < 0) return;
        scrollToTodayCentered();
        attempts += 1;

        const scrollerEl = getScrollElement();
        if (attempts < 6 && scrollerEl && scrollerEl.scrollHeight < expectedMinHeight) {
          window.requestAnimationFrame(ensureCentered);
        }
      };

      window.requestAnimationFrame(ensureCentered);
    }
  } else {
    const scrollerEl = getScrollElement();
    if (scrollerEl) {
      scrollerEl.scrollTop = 0;
    }
    activeMonth.value = days.value[0]?.monthIndex ?? 0;
  }
};

const handleGoToToday = async () => {
  if (!hasCurrentYearPlan.value) return;

  if (activePlan.value?.year !== currentYear) {
    await router.push({ name: 'ReadingPlanYear', params: { year: String(currentYear) } });
    return;
  }

  scrollToTodayCentered();
};

const handleSelectMonth = (monthIndex: unknown) => {
  if (typeof monthIndex !== 'number') return;

  const option = availableMonths.value.find((m) => m.index === monthIndex);
  if (!option) return;

  activeMonth.value = monthIndex;
  const scrollerEl = getScrollElement();
  if (scrollerEl) {
    scrollerEl.scrollTop = option.startIndex * READING_PLAN_ITEM_HEIGHT;
  } else if (typeof virtualScrollRef.value?.scrollToIndex === 'function') {
    virtualScrollRef.value.scrollToIndex(option.startIndex);
  }
};

const handleListScroll = (event: Event) => {
  const el = event.target as HTMLElement | null;
  if (!el) return;

  const nextMonth = getMonthIndexForScrollTop(el.scrollTop, el.clientHeight);
  if (activeMonth.value !== nextMonth) {
    activeMonth.value = nextMonth;
  }
};

watch(
  () => activePlan.value?.year ?? null,
  () => {
    void scrollToInitialPosition();
  },
  { immediate: true }
);

watch(activeMonth, (month) => {
  void scrollActiveMonthChipIntoView(month);
});
</script>

<style scoped>
.reading-plan-container {
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
}

.reading-plan-toolbar {
  z-index: 2;
}

.reading-plan-scroll-wrap {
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

.month-jump-group :deep(.v-chip) {
  height: 34px;
  padding: 0 14px;
  font-size: 0.8125rem;
}

.min-width-0 {
  min-width: 0;
}
</style>
