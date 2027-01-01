<template>
  <div class="reading-day-item px-3 pt-3">
    <v-card
      :href="singleReferenceUrl || undefined"
      :target="singleReferenceUrl ? '_blank' : undefined"
      :rel="singleReferenceUrl ? 'noopener noreferrer' : undefined"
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

        <div class="flex-grow-1 min-width-0 d-flex flex-column justify-center ga-1">
          <template v-if="isSingleReference && singleReference">
            <div
              class="text-subtitle-1 font-weight-medium reading-day-reference-text"
              data-testid="reading-day-reference"
            >
              {{ singleReference.label }}
            </div>
          </template>

          <div
            v-else-if="day.references.length > 1"
            class="d-flex flex-wrap ga-2"
            data-testid="reading-day-references-list"
          >
            <v-chip
              v-for="(refItem, index) in day.references"
              :key="`${day.date}-${index}`"
              :href="refItem.bibleUrl || undefined"
              :target="refItem.bibleUrl ? '_blank' : undefined"
              :rel="refItem.bibleUrl ? 'noopener noreferrer' : undefined"
              :append-icon="refItem.bibleUrl ? 'external_link' : undefined"
              :link="Boolean(refItem.bibleUrl)"
              size="small"
              color="primary"
              variant="tonal"
              rounded="lg"
              class="font-weight-medium"
              :data-testid="`reading-day-reference-link-${index}`"
            >
              {{ refItem.label }}
            </v-chip>
          </div>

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

        <v-icon
          v-if="singleReferenceUrl"
          icon="external_link"
          size="small"
          color="surface-variant"
          class="ml-2 flex-shrink-0 reading-day-link-icon"
          data-testid="reading-day-link-icon"
        ></v-icon>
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

const isSingleReference = computed(() => props.day.references.length === 1);
const singleReference = computed(() => (isSingleReference.value ? props.day.references[0] : null));
const singleReferenceUrl = computed(() => singleReference.value?.bibleUrl ?? null);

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
