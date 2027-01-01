<template>
  <div class="reading-day-item px-3 pt-3">
    <v-card
      :color="cardColor"
      variant="flat"
      :ripple="false"
      class="reading-day-card rounded-lg d-flex align-center"
      :class="{
        'reading-day-card--sunday': day.isSunday && !day.isToday,
        'reading-day-card--today': day.isToday
      }"
      :data-testid="`reading-day-card-${day.date}`"
      :data-is-today="day.isToday ? 'true' : 'false'"
      :data-is-sunday="day.isSunday ? 'true' : 'false'"
    >
      <v-card-text class="py-2 px-3 d-flex align-center flex-grow-1 min-width-0">
        <div class="reading-day-date d-flex flex-column align-center justify-center flex-shrink-0">
          <span
            class="text-h6 font-weight-bold reading-day-number"
            :class="day.isToday ? 'text-primary' : 'text-on-surface'"
          >
            {{ day.dayNumber }}
          </span>
          <span class="text-caption text-medium-emphasis text-uppercase reading-day-month">
            {{ day.monthShort }}
          </span>
        </div>

        <v-divider vertical class="mx-3 my-1 align-self-stretch"></v-divider>

        <div class="flex-grow-1 min-width-0 d-flex flex-column justify-center">
          <v-list
            v-if="day.references.length > 0"
            bg-color="transparent"
            density="compact"
            class="pa-0 reading-day-ref-list"
            data-testid="reading-day-references-list"
          >
            <v-list-item
              v-for="(refItem, index) in day.references"
              :key="`${day.date}-${index}`"
              :href="refItem.bibleUrl || undefined"
              :target="refItem.bibleUrl ? '_blank' : undefined"
              :rel="refItem.bibleUrl ? 'noopener noreferrer' : undefined"
              rounded="md"
              density="compact"
              :min-height="28"
              class="reading-day-ref-item px-2 py-1"
              :data-testid="`reading-day-reference-link-${index}`"
            >
              <div class="d-flex align-center ga-2 min-width-0">
                <span
                  class="text-subtitle-1 font-weight-medium text-truncate reading-day-reference-text"
                  :data-testid="`reading-day-reference-label-${index}`"
                >
                  {{ refItem.label }}
                </span>
                <v-icon
                  v-if="refItem.bibleUrl"
                  icon="external_link"
                  size="16"
                  color="surface-variant"
                  class="flex-shrink-0 reading-day-link-icon"
                  :data-testid="`reading-day-link-icon-${index}`"
                ></v-icon>
              </div>
            </v-list-item>
          </v-list>

          <div class="d-flex align-center ga-2">
            <v-chip
              v-if="day.isToday"
              size="x-small"
              color="primary"
              variant="flat"
              rounded="md"
              class="font-weight-medium"
              data-testid="today-badge"
            >
              Azi
            </v-chip>

            <v-chip
              v-if="day.isSunday"
              size="x-small"
              color="tertiary"
              variant="tonal"
              rounded="md"
              class="font-weight-medium"
              data-testid="sunday-badge"
            >
              {{ day.weekdayName }}
            </v-chip>

            <span
              v-else
              class="text-caption text-medium-emphasis reading-day-weekday"
              data-testid="weekday-label"
            >
              {{ day.weekdayName }}
            </span>
          </div>
        </div>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { ReadingPlanDayView } from '../composables/useReadingPlan';

const props = defineProps<{
  day: ReadingPlanDayView;
}>();

const cardColor = computed(() => {
  if (props.day.isToday) return 'primary-container';
  if (props.day.isSunday) return 'surface-container-high';
  return 'surface';
});
</script>

<style scoped>
.reading-day-item {
  min-width: 0;
}

.reading-day-date {
  width: 44px;
  font-variant-numeric: tabular-nums;
}

.reading-day-number {
  line-height: 1.1;
}

.reading-day-month {
  line-height: 1.1;
  letter-spacing: 0.04em;
}

.reading-day-ref-list {
  margin: -4px -8px 0 -8px;
}

.reading-day-reference-text {
  line-height: 1.25;
}

.reading-day-weekday {
  line-height: 1.2;
}

.min-width-0 {
  min-width: 0;
}

.reading-day-link-icon {
  opacity: 0.65;
}
</style>
