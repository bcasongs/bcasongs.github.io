import { computed } from 'vue';
import { useTheme } from 'vuetify';
import {
  LIGHT_THEME,
  DARK_THEME,
  THEME_PALETTES,
  THEME_META_COLORS,
  THEME_CSS_VARS,
  isValidThemeName,
  isDarkThemeName,
  getPaletteIdFromThemeName,
  resolveThemeName,
  type ThemeName,
  type ThemePaletteId,
  type ThemePaletteConfig
} from '../themes/palettes';

export const THEME_STORAGE_KEY = 'bcasongs_theme';

export {
  LIGHT_THEME,
  DARK_THEME,
  THEME_PALETTES,
  THEME_META_COLORS,
  THEME_CSS_VARS,
  isValidThemeName,
  isDarkThemeName,
  getPaletteIdFromThemeName,
  resolveThemeName
};

export type { ThemeName, ThemePaletteId, ThemePaletteConfig };

export function getSavedThemeName(): ThemeName {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (isValidThemeName(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return LIGHT_THEME;
}

export function applyThemeMetaColor(themeName: ThemeName): void {
  if (typeof document === 'undefined' || !document.head) return;
  const existing = document.querySelectorAll('meta[name="theme-color"]');
  if (existing.length === 0) return;

  existing.forEach((node) => node.remove());
  const next = document.createElement('meta');
  next.setAttribute('name', 'theme-color');
  next.setAttribute('content', THEME_META_COLORS[themeName]);
  document.head.appendChild(next);
}

export function applyThemeCssVars(themeName: ThemeName): void {
  if (typeof document === 'undefined') return;
  const rootStyle = document.documentElement.style;
  const vars = THEME_CSS_VARS[themeName];
  for (const [key, value] of Object.entries(vars)) {
    rootStyle.setProperty(key, value);
  }

  const color = THEME_META_COLORS[themeName];
  rootStyle.colorScheme = isDarkThemeName(themeName) ? 'dark' : 'light';
  rootStyle.backgroundColor = color;
  if (document.body) {
    document.body.style.backgroundColor = color;
  }
}

export function applyThemeEffects(themeName: ThemeName): void {
  applyThemeMetaColor(themeName);
  applyThemeCssVars(themeName);
}

export function useThemeMode() {
  const theme = useTheme();

  const currentThemeName = computed<ThemeName>(() => {
    const raw = theme.global.name.value;
    return isValidThemeName(raw) ? raw : LIGHT_THEME;
  });

  const isDark = computed(() => isDarkThemeName(currentThemeName.value));

  const activePalette = computed<ThemePaletteId>(() =>
    getPaletteIdFromThemeName(currentThemeName.value)
  );

  const setTheme = (themeName: ThemeName): void => {
    theme.change(themeName);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, themeName);
    } catch {
      // Ignore storage write errors
    }
    applyThemeEffects(themeName);
  };

  const setPalette = (paletteId: ThemePaletteId): void => {
    setTheme(resolveThemeName(paletteId, isDark.value));
  };

  const toggleTheme = (): void => {
    setTheme(resolveThemeName(activePalette.value, !isDark.value));
  };

  return {
    isDark,
    activePalette,
    palettes: THEME_PALETTES,
    setTheme,
    setPalette,
    toggleTheme
  };
}
