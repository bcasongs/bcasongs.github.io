import { describe, it, expect, vi, beforeEach } from 'vitest';
import { reactive } from 'vue';
import { mountWithLayout } from '../test-utils';
import AppNavigationDrawer from './AppNavigationDrawer.vue';
import { useNavigationDrawer } from '../composables/useNavigationDrawer';

const mockRoute = reactive<{ name: string }>({ name: 'Home' });

vi.mock('vue-router', () => ({
  useRoute: () => mockRoute
}));

describe('AppNavigationDrawer.vue', () => {
  beforeEach(() => {
    mockRoute.name = 'Home';
    useNavigationDrawer().openDrawer();
  });

  it('renders navigation items for Songs and Reading Plan and closes drawer on click', async () => {
    const wrapper = mountWithLayout(AppNavigationDrawer, {
      global: {
        stubs: {
          RouterLink: true
        }
      }
    });

    const songsItem = wrapper.find('[data-testid="nav-item-songs"]');
    const planItem = wrapper.find('[data-testid="nav-item-plan"]');

    expect(songsItem.exists()).toBe(true);
    expect(songsItem.text()).toContain('Cântece');
    expect(planItem.exists()).toBe(true);
    expect(planItem.text()).toContain('Plan de citire');

    await planItem.trigger('click');
    expect(useNavigationDrawer().isDrawerOpen.value).toBe(false);
  });
});
