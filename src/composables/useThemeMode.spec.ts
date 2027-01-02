import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { defineComponent, h } from 'vue';
import { mount, config } from '@vue/test-utils';
import { createVuetify } from 'vuetify';
import {
  useThemeMode,
  getSavedThemeName,
  applyThemeMetaColor,
  applyThemeCssVars,
  THEME_STORAGE_KEY,
  LIGHT_THEME,
  DARK_THEME,
  THEME_META_COLORS,
  THEME_CSS_VARS,
  THEME_PALETTES,
  type ThemeName
} from './useThemeMode';
import { VUETIFY_THEMES } from '../themes/palettes';

describe('useThemeMode', () => {
  beforeEach(() => {
    localStorage.clear();
    document.head.innerHTML = '<meta name="theme-color" content="#FAE4EE" />';
    document.documentElement.removeAttribute('style');
  });

  afterEach(() => {
    localStorage.clear();
    document.head.innerHTML = '';
    document.documentElement.removeAttribute('style');
  });

  function mountThemeHost(initialTheme: ThemeName = LIGHT_THEME) {
    const testVuetify = createVuetify({
      theme: {
        defaultTheme: initialTheme,
        themes: VUETIFY_THEMES
      }
    });

    let api!: ReturnType<typeof useThemeMode>;
    const Host = defineComponent({
      setup() {
        api = useThemeMode();
        return () => h('div');
      }
    });

    const prevPlugins = config.global.plugins;
    config.global.plugins = [testVuetify];
    try {
      mount(Host);
    } finally {
      config.global.plugins = prevPlugins;
    }
    return { api, testVuetify };
  }

  it('defaults to light sunset theme when nothing is stored in localStorage', () => {
    expect(getSavedThemeName()).toBe(LIGHT_THEME);
  });

  it('reads persisted theme (including custom palettes) from localStorage', () => {
    localStorage.setItem(THEME_STORAGE_KEY, DARK_THEME);
    expect(getSavedThemeName()).toBe(DARK_THEME);

    localStorage.setItem(THEME_STORAGE_KEY, 'bcasongsOcean');
    expect(getSavedThemeName()).toBe('bcasongsOcean');

    localStorage.setItem(THEME_STORAGE_KEY, 'bcasongsForestDark');
    expect(getSavedThemeName()).toBe('bcasongsForestDark');
  });

  it('falls back to light theme when localStorage has an invalid value', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'unknownTheme');
    expect(getSavedThemeName()).toBe(LIGHT_THEME);
  });

  it('toggles between light and dark theme while preserving the active palette and persisting to localStorage', () => {
    const { api } = mountThemeHost('bcasongsOcean');
    expect(api.isDark.value).toBe(false);
    expect(api.activePalette.value).toBe('ocean');

    api.toggleTheme();

    expect(api.isDark.value).toBe(true);
    expect(api.activePalette.value).toBe('ocean');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('bcasongsOceanDark');
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe(
      THEME_META_COLORS.bcasongsOceanDark
    );
    expect(document.documentElement.style.colorScheme).toBe('dark');
    expect(document.documentElement.style.getPropertyValue('--app-bg-gradient')).toBe(
      THEME_CSS_VARS.bcasongsOceanDark['--app-bg-gradient']
    );

    api.toggleTheme();

    expect(api.isDark.value).toBe(false);
    expect(api.activePalette.value).toBe('ocean');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('bcasongsOcean');
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe(
      THEME_META_COLORS.bcasongsOcean
    );
    expect(document.documentElement.style.colorScheme).toBe('light');
  });

  it('switches palette while keeping dark/light mode and persisting to localStorage', () => {
    const { api } = mountThemeHost(DARK_THEME);
    expect(api.palettes).toHaveLength(THEME_PALETTES.length);
    expect(api.isDark.value).toBe(true);
    expect(api.activePalette.value).toBe('sunset');

    const initialMetaNode = document.querySelector('meta[name="theme-color"]');
    api.setPalette('lavender');

    const updatedMetaNode = document.querySelector('meta[name="theme-color"]');
    expect(updatedMetaNode).not.toBe(initialMetaNode);
    expect(api.isDark.value).toBe(true);
    expect(api.activePalette.value).toBe('lavender');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('bcasongsLavenderDark');
    expect(updatedMetaNode?.getAttribute('content')).toBe(
      THEME_META_COLORS.bcasongsLavenderDark
    );
  });

  it('applyThemeMetaColor and applyThemeCssVars handle DOM updates safely', () => {
    document.head.innerHTML = '';
    expect(() => applyThemeMetaColor(DARK_THEME)).not.toThrow();

    applyThemeCssVars('bcasongsAmber');
    expect(document.documentElement.style.colorScheme).toBe('light');
    expect(document.documentElement.style.getPropertyValue('--app-bg-gradient')).toBe(
      THEME_CSS_VARS.bcasongsAmber['--app-bg-gradient']
    );
  });
});
