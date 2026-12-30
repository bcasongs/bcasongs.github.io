import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { flushPromises } from '@vue/test-utils';
import { mountWithLayout } from '../test-utils';
import { defineComponent, KeepAlive, ref } from 'vue';
import SongList from './SongList.vue';
import { useSongs } from '../composables/useSongs';
import type { Mock } from 'vitest';
import type { Ref } from 'vue';

// --- Mocks ---

vi.mock('../composables/useAuth', () => ({
    useAuth: vi.fn(() => ({
        isAuthenticated: ref(true),
        isAuthenticating: ref(false),
        initializeAuth: vi.fn()
    }))
}));

vi.mock('../composables/usePlaylist', () => ({
    usePlaylist: vi.fn(() => ({
        isInPlaylist: vi.fn(() => false),
        playlistCount: ref(0)
    }))
}));

const mockToggleTheme = vi.fn();
const mockIsDark = ref(false);

vi.mock('../composables/useThemeMode', () => ({
    useThemeMode: vi.fn(() => ({
        isDark: mockIsDark,
        toggleTheme: mockToggleTheme
    }))
}));

vi.mock('../composables/useSongActions', () => ({
    useSongActions: vi.fn(() => ({
        snackbar: ref(false),
        snackbarText: ref(''),
        deleteDialog: ref(false),
        songToDelete: ref(null),
        isDeleting: ref(false),
        handleTogglePlaylist: vi.fn(),
        handleShare: vi.fn(),
        requestDeleteSong: vi.fn(),
        cancelDeleteSong: vi.fn(),
        confirmDeleteSong: vi.fn()
    }))
}));

// Mock useSongs
vi.mock('../composables/useSongs', async () => {
    const { ref } = await vi.importActual<typeof import('vue')>('vue');

    const songs = ref<{ id: string; title: string; content: string }[]>([]);
    const search = ref('');
    const selectedTag = ref<string | null>(null);
    const availableTags = ref<{ id: string; label: string; count: number }[]>([]);
    const totalSongsCount = ref(0);
    const loading = ref(false);

    const fn = vi.fn(() => ({
        songs,
        search,
        selectedTag,
        availableTags,
        totalSongsCount,
        loading
    })) as Mock & {
        mockState: {
            songs: Ref;
            search: Ref<string>;
            selectedTag: Ref<string | null>;
            availableTags: Ref<{ id: string; label: string; count: number }[]>;
            totalSongsCount: Ref<number>;
            loading: Ref<boolean>;
        };
    };

    fn.mockState = { songs, search, selectedTag, availableTags, totalSongsCount, loading };

    return {
        useSongs: fn
    };
});


describe('SongList.vue', () => {
    const mockUseSongs = useSongs as Mock & {
        mockState: {
            songs: Ref;
            search: Ref<string>;
            selectedTag: Ref<string | null>;
            availableTags: Ref<{ id: string; label: string; count: number }[]>;
            totalSongsCount: Ref<number>;
            loading: Ref<boolean>;
        };
    };

    beforeEach(() => {
        vi.useFakeTimers();
        // Reset state
        mockUseSongs.mockState.search.value = '';
        mockUseSongs.mockState.selectedTag.value = null;
        mockUseSongs.mockState.availableTags.value = [];
        mockUseSongs.mockState.totalSongsCount.value = 0;
        mockUseSongs.mockState.songs.value = [];
        mockUseSongs.mockState.loading.value = false;
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    const mountComponent = () => {
        return mountWithLayout(SongList, {
            global: {
                stubs: {
                    SongCard: true,
                    UserAuth: true,
                    VVirtualScroll: false // Allow rendering to check props
                }
            }
        });
    };

    it('debounces search input updates', async () => {
        const wrapper = mountComponent();
        const input = wrapper.find('input[type="text"]');

        await input.setValue('Amazing Grace');

        // Should not update immediately
        expect(mockUseSongs.mockState.search.value).toBe('');

        // Advance time
        vi.advanceTimersByTime(300);

        expect(mockUseSongs.mockState.search.value).toBe('Amazing Grace');
    });

    it('displays loading spinner when loading and no songs', async () => {
        mockUseSongs.mockState.loading.value = true;
        const wrapper = mountComponent();

        expect(wrapper.findComponent({ name: 'VProgressCircular' }).exists()).toBe(true);
    });

    it('displays "No songs found" when songs is empty and not loading', async () => {
        mockUseSongs.mockState.loading.value = false;
        mockUseSongs.mockState.songs.value = [];
        const wrapper = mountComponent();

        expect(wrapper.text()).toContain('No songs found');
    });

    it('renders virtual scroll when songs are present', async () => {
        mockUseSongs.mockState.songs.value = [
            { id: '1', title: 'Song 1', content: 'Lyrics 1' },
            { id: '2', title: 'Song 2', content: 'Lyrics 2' }
        ];
        const wrapper = mountComponent();

        const virtualScroll = wrapper.findComponent({ name: 'VVirtualScroll' });
        expect(virtualScroll.exists()).toBe(true);
        expect(virtualScroll.props('items')).toHaveLength(2);
        expect(virtualScroll.props('itemKey')).toBe('id');
    });

    it('resets virtual scroll position to top when search changes', async () => {
        mockUseSongs.mockState.songs.value = [
            { id: '1', title: 'Song 1', content: 'Lyrics 1' },
            { id: '2', title: 'Song 2', content: 'Lyrics 2' }
        ];
        const wrapper = mountComponent();
        const scroller = wrapper.find('[data-testid="song-virtual-scroll"]');
        const scrollerEl = scroller.element as HTMLElement;

        scrollerEl.scrollTop = 600;
        await scroller.trigger('scroll');

        mockUseSongs.mockState.search.value = 'Song 1';
        await flushPromises();

        expect(scrollerEl.scrollTop).toBe(0);
    });

    it('hides tag filter bar when there are no tags and shows "Toate" + tag chips when tags exist', async () => {
        mockUseSongs.mockState.songs.value = [
            { id: '1', title: 'Song 1', content: 'Lyrics 1' }
        ];
        mockUseSongs.mockState.totalSongsCount.value = 1;
        const wrapper = mountComponent();

        expect(wrapper.find('[data-testid="tag-filter-bar"]').exists()).toBe(false);

        mockUseSongs.mockState.availableTags.value = [{ id: 'colinde', label: 'Colinde', count: 30 }];
        mockUseSongs.mockState.totalSongsCount.value = 315;
        await flushPromises();

        expect(wrapper.find('[data-testid="tag-filter-bar"]').exists()).toBe(true);
        expect(wrapper.find('[data-testid="tag-chip-all"]').text()).toContain('Toate');
        expect(wrapper.find('[data-testid="tag-chip-colinde"]').text()).toContain('Colinde');

        await wrapper.find('[data-testid="tag-chip-colinde"]').trigger('click');
        expect(mockUseSongs.mockState.selectedTag.value).toBe('colinde');
    });

    it('toggles theme when top-right theme button is clicked', async () => {
        mockToggleTheme.mockClear();
        mockIsDark.value = false;
        const wrapper = mountComponent();

        const toggleBtn = wrapper.find('[data-testid="theme-toggle-btn"]');
        expect(toggleBtn.exists()).toBe(true);
        expect(toggleBtn.findComponent({ name: 'VIcon' }).props('icon')).toBe('dark_mode');

        await toggleBtn.trigger('click');
        expect(mockToggleTheme).toHaveBeenCalledTimes(1);

        mockIsDark.value = true;
        await flushPromises();
        expect(toggleBtn.findComponent({ name: 'VIcon' }).props('icon')).toBe('light_mode');
    });

    it('renders top bar as in-flow toolbar and resets window scroll on keep-alive reactivation', async () => {
        const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
        const showList = ref(true);

        const Host = defineComponent({
            components: { KeepAlive, SongList },
            setup() {
                return { showList };
            },
            template: `
                <KeepAlive include="SongList">
                    <SongList v-if="showList" />
                </KeepAlive>
            `
        });

        const wrapper = mountWithLayout(Host, {
            global: {
                stubs: {
                    SongCard: true,
                    UserAuth: true,
                    VVirtualScroll: false
                }
            }
        });

        expect(wrapper.find('[data-testid="song-list-toolbar"]').exists()).toBe(true);
        expect(wrapper.findComponent({ name: 'VAppBar' }).exists()).toBe(false);

        showList.value = false;
        await flushPromises();

        Object.defineProperty(window, 'scrollY', { value: 320, configurable: true });
        showList.value = true;
        await flushPromises();

        expect(scrollToSpy).toHaveBeenCalledWith(0, 0);

        Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
        scrollToSpy.mockRestore();
    });

    it('renders burger menu button and toggles the navigation drawer on click', async () => {
        const { useNavigationDrawer } = await import('../composables/useNavigationDrawer');
        const { isDrawerOpen, closeDrawer } = useNavigationDrawer();
        closeDrawer();

        const wrapper = mountComponent();
        const burgerBtn = wrapper.find('[data-testid="nav-drawer-toggle-btn"]');

        expect(burgerBtn.exists()).toBe(true);
        expect(isDrawerOpen.value).toBe(false);

        await burgerBtn.trigger('click');
        expect(isDrawerOpen.value).toBe(true);
        closeDrawer();
    });
});
