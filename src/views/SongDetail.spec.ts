import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { ref, defineComponent, h } from 'vue';
import SongDetail from './SongDetail.vue';
import { useSongEditor } from '../composables/useSongEditor';
import { useKeyManager } from '../composables/useKeyManager';
import { useSongActions } from '../composables/useSongActions';
import { VLayout } from 'vuetify/components';
import type { Mock } from 'vitest';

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
    playlistCount: ref(2)
  }))
}));

vi.mock('../composables/useThemeMode', () => ({
  useThemeMode: vi.fn(() => ({
    isDark: ref(false),
    toggleTheme: vi.fn()
  }))
}));

vi.mock('../composables/useSongSettings', () => ({
  useSongSettings: vi.fn(() => ({
    fontSizeClass: ref('lyrics-text-1'),
    cycleFontSize: vi.fn()
  }))
}));

vi.mock('../composables/useSongActions', () => ({
  useSongActions: vi.fn(() => ({
    snackbar: ref(false),
    snackbarText: ref(''),
    handleTogglePlaylist: vi.fn(),
    handleShare: vi.fn()
  }))
}));

vi.mock('../composables/useSongEditor', () => ({
  useSongEditor: vi.fn(() => ({
    isEditMode: ref(false),
    isSaving: ref(false),
    editTitle: ref(''),
    paragraphs: ref([]),
    initializeEditor: vi.fn(),
    addParagraph: vi.fn(),
    removeParagraph: vi.fn(),
    toggleEditMode: vi.fn()
  }))
}));

vi.mock('../composables/useKeyManager', () => ({
  useKeyManager: vi.fn(() => ({
    keyDialog: ref(false),
    selectedRoot: ref('C'),
    selectedAccidental: ref(''),
    selectedQuality: ref(''),
    openKeyDialog: vi.fn(),
    saveKeyChange: vi.fn()
  }))
}));

vi.mock('../composables/useCurrentSong', () => ({
  useCurrentSong: vi.fn(() => ({
    song: ref({ id: '1', title: 'Mock Song', content: 'content', originalKey: 'G' }),
    loading: ref(false)
  }))
}));

vi.mock('../composables/useAppNavigation', () => ({
  useAppNavigation: vi.fn(() => ({
    goBack: vi.fn()
  }))
}));

vi.mock('../services/SongsRepository', () => ({
  default: {
    getSong: vi.fn(() => ({ id: '1', title: 'Mock Song', content: 'content', originalKey: 'G' })),
    initialize: vi.fn(),
    loading: ref(false)
  }
}));

vi.mock('vue-router', () => ({
  useRoute: vi.fn(() => ({ params: { id: '1' } })),
  useRouter: vi.fn(() => ({ back: vi.fn() }))
}));

const mountAndWait = async () => {
  const Root = defineComponent({
    render() { return h(VLayout, null, { default: () => h(SongDetail) }) }
  })
  const wrapper = mount(Root, {
    global: {
      stubs: {
        UserAuth: true
      }
    }
  }).findComponent(SongDetail);
  await flushPromises();
  return wrapper;
};

describe('SongDetail.vue (UI Integration)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    document.body.innerHTML = '';
  });

  it('calls openKeyDialog when key button is clicked', async () => {
    const mockOpenDialog = vi.fn();
    (useKeyManager as Mock).mockReturnValue({
      keyDialog: ref(false),
      openKeyDialog: mockOpenDialog,
      selectedRoot: ref('G')
    });

    const wrapper = await mountAndWait();
    await wrapper.find('[data-testid="key-btn"]').trigger('click');
    expect(mockOpenDialog).toHaveBeenCalled();
  });

  it('shows textareas only when isEditMode is true', async () => {
    const isEditMode = ref(false);
    (useSongEditor as Mock).mockReturnValue({
      isEditMode,
      paragraphs: ref([{ id: 'p1', lines: [] }]),
      initializeEditor: vi.fn()
    });

    const wrapper = await mountAndWait();
    expect(wrapper.find('[data-testid="lyrics-textarea"]').exists()).toBe(false);

    isEditMode.value = true;
    await flushPromises();
    expect(wrapper.find('[data-testid="lyrics-textarea"]').exists()).toBe(true);
  });

  it('calls toggleEditMode when edit button is clicked', async () => {
    const mockToggle = vi.fn();
    (useSongEditor as Mock).mockReturnValue({
      isEditMode: ref(false),
      toggleEditMode: mockToggle,
      initializeEditor: vi.fn(),
      paragraphs: ref([])
    });

    const wrapper = await mountAndWait();
    await wrapper.find('[data-testid="edit-btn"]').trigger('click');
    expect(mockToggle).toHaveBeenCalled();
  });

  it('displays snackbar message from useSongActions', async () => {
    const snackbar = ref(false);
    const snackbarText = ref('Test Message');
    (useSongActions as Mock).mockReturnValue({
      snackbar,
      snackbarText,
      handleShare: vi.fn()
    });

    await mountAndWait();
    expect(document.body.innerHTML).not.toContain('Test Message');

    snackbar.value = true;
    await flushPromises();
    expect(document.body.innerHTML).toContain('Test Message');
  });

  it('renders semantic colors for Verse, Chorus, and Coda section chips', async () => {
    (useSongEditor as Mock).mockReturnValue({
      isEditMode: ref(false),
      paragraphs: ref([
        { id: 'p1', type: 'verse', lines: [{ text: 'Line 1', isSpacer: false }] },
        { id: 'p2', type: 'chorus', lines: [{ text: 'Line 2', isSpacer: false }] },
        { id: 'p3', type: 'coda', lines: [{ text: 'Line 3', isSpacer: false }] }
      ]),
      initializeEditor: vi.fn()
    });

    const wrapper = await mountAndWait();
    const sectionChips = wrapper.findAllComponents({ name: 'VChip' })
      .filter(c => c.attributes('data-testid') === 'section-chip');

    expect(sectionChips).toHaveLength(3);
    expect(sectionChips[0].text()).toBe('Verse');
    expect(sectionChips[0].props('color')).toBe('surface-variant');
    expect(sectionChips[1].text()).toBe('Chorus');
    expect(sectionChips[1].props('color')).toBe('primary');
    expect(sectionChips[2].text()).toBe('Coda');
    expect(sectionChips[2].props('color')).toBe('tertiary');
  });

  it('renders hero title and top-bar actions at top, then cross-fades to sticky title in edit mode', async () => {
    const isEditMode = ref(false);
    (useSongEditor as Mock).mockReturnValue({
      isEditMode,
      paragraphs: ref([]),
      initializeEditor: vi.fn()
    });

    const wrapper = await mountAndWait();
    expect(wrapper.find('[data-testid="song-hero-title"]').text()).toBe('Mock Song');
    expect(wrapper.find('[data-testid="song-bar-actions"]').attributes('aria-hidden')).toBe('false');
    expect(wrapper.find('[data-testid="sticky-song-title"]').attributes('aria-hidden')).toBe('true');

    isEditMode.value = true;
    await flushPromises();
    expect(wrapper.find('[data-testid="song-hero-header"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="song-bar-actions"]').attributes('aria-hidden')).toBe('true');
    expect(wrapper.find('[data-testid="sticky-song-title"]').attributes('aria-hidden')).toBe('false');
  });

  it('numbers multiple verses and wraps sections in semantic section boxes', async () => {
    (useSongEditor as Mock).mockReturnValue({
      isEditMode: ref(false),
      paragraphs: ref([
        { id: 'p1', type: 'verse', lines: [{ text: 'V1', isSpacer: false }] },
        { id: 'p2', type: 'chorus', lines: [{ text: 'C', isSpacer: false }] },
        { id: 'p3', type: 'verse', lines: [{ text: 'V2', isSpacer: false }] },
        { id: 'p4', type: 'coda', lines: [{ text: 'End', isSpacer: false }] }
      ]),
      initializeEditor: vi.fn()
    });

    const wrapper = await mountAndWait();
    const sectionChips = wrapper.findAllComponents({ name: 'VChip' })
      .filter(c => c.attributes('data-testid') === 'section-chip');

    expect(sectionChips.map(c => c.text())).toEqual(['Verse 1', 'Chorus', 'Verse 2', 'Coda']);
    expect(wrapper.findAll('[data-testid="section-box-verse"]')).toHaveLength(2);
    expect(wrapper.findAll('[data-testid="section-box-chorus"]')).toHaveLength(1);
    expect(wrapper.findAll('[data-testid="section-box-coda"]')).toHaveLength(1);
  });

  it('progressively fades hero box and activates sticky title on scroll', async () => {
    const originalScrollY = Object.getOwnPropertyDescriptor(window, 'scrollY');
    const setScrollY = (value: number) => {
      Object.defineProperty(window, 'scrollY', {
        configurable: true,
        writable: true,
        value
      });
    };

    setScrollY(0);

    try {
      (useSongEditor as Mock).mockReturnValue({
        isEditMode: ref(false),
        paragraphs: ref([]),
        initializeEditor: vi.fn()
      });

      const wrapper = await mountAndWait();
      const hero = wrapper.find('[data-testid="song-hero-header"]');
      const stickyTitle = wrapper.find('[data-testid="sticky-song-title"]');
      const barActions = wrapper.find('[data-testid="song-bar-actions"]');

      expect(stickyTitle.attributes('aria-hidden')).toBe('true');
      expect(barActions.attributes('aria-hidden')).toBe('false');
      expect((hero.element as HTMLElement).style.opacity).toBe('1');

      setScrollY(80);
      window.dispatchEvent(new Event('scroll'));
      await flushPromises();

      expect(stickyTitle.attributes('aria-hidden')).toBe('false');
      expect(barActions.attributes('aria-hidden')).toBe('true');
      expect((hero.element as HTMLElement).style.opacity).toBe('0');
      expect((stickyTitle.element as HTMLElement).style.opacity).toBe('1');

      setScrollY(0);
      window.dispatchEvent(new Event('scroll'));
      await flushPromises();

      expect(stickyTitle.attributes('aria-hidden')).toBe('true');
      expect(barActions.attributes('aria-hidden')).toBe('false');
      expect((hero.element as HTMLElement).style.opacity).toBe('1');
    } finally {
      if (originalScrollY) {
        Object.defineProperty(window, 'scrollY', originalScrollY);
      } else {
        setScrollY(0);
      }
    }
  });
});
