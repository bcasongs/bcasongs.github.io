import type { ThemeDefinition } from 'vuetify';

export type ThemePaletteId = 'sunset' | 'ocean' | 'forest' | 'lavender' | 'amber';

export const LIGHT_THEME = 'bcasongs' as const;
export const DARK_THEME = 'bcasongsDark' as const;

export type ThemeName =
  | 'bcasongs'
  | 'bcasongsDark'
  | 'bcasongsOcean'
  | 'bcasongsOceanDark'
  | 'bcasongsForest'
  | 'bcasongsForestDark'
  | 'bcasongsLavender'
  | 'bcasongsLavenderDark'
  | 'bcasongsAmber'
  | 'bcasongsAmberDark';

export const DEFAULT_PALETTE_ID: ThemePaletteId = 'sunset';

/**
 * Shared neutral pearl color used for PWA manifest `theme_color` and the top
 * anchor of all Light mode gradients so the Android status bar blends seamlessly
 * across themes (including in Firefox Android PWA, which locks the status bar to
 * the static manifest `theme_color`).
 */
export const LIGHT_STATUS_BAR_COLOR = '#F6F4F7' as const;

const LIGHT_TOP_FADE_GRADIENT =
  'linear-gradient(180deg, #f6f4f7 0px, rgba(246, 244, 247, 0.68) 44px, rgba(246, 244, 247, 0) 96px)';

export interface ThemeCssVars {
  '--app-bg-gradient': string;
  '--app-bar-glass-bg': string;
  '--app-bar-glass-bottom-bg': string;
  '--app-bar-glass-border': string;
  '--app-drawer-glass-bg': string;
  '--app-drawer-glass-border': string;
  '--app-card-border': string;
  '--app-card-shadow': string;
  '--app-card-hover-border': string;
  '--app-sunday-border': string;
  '--app-hero-bg': string;
  '--app-hero-border': string;
  '--app-lyrics-bg': string;
  '--app-lyrics-border': string;
  '--app-lyrics-shadow': string;
  '--app-lyrics-chorus-bg': string;
  '--app-lyrics-chorus-border': string;
  '--app-lyrics-chorus-accent': string;
  '--app-lyrics-chorus-shadow': string;
  '--app-lyrics-coda-bg': string;
  '--app-lyrics-coda-border': string;
  '--app-lyrics-coda-accent': string;
  '--app-lyrics-coda-shadow': string;
  '--app-tag-chip-bg': string;
  '--app-tag-chip-border': string;
  '--app-tag-chip-active-bg': string;
  '--app-tag-chip-active-border': string;
}

export interface ThemePaletteConfig {
  id: ThemePaletteId;
  label: string;
  lightThemeName: ThemeName;
  darkThemeName: ThemeName;
  swatchLight: string;
  swatchDark: string;
  metaColorLight: string;
  metaColorDark: string;
  vuetifyLight: ThemeDefinition;
  vuetifyDark: ThemeDefinition;
  cssVarsLight: ThemeCssVars;
  cssVarsDark: ThemeCssVars;
}

export const THEME_PALETTES: readonly ThemePaletteConfig[] = [
  {
    id: 'sunset',
    label: 'Apus',
    lightThemeName: 'bcasongs',
    darkThemeName: 'bcasongsDark',
    swatchLight: 'linear-gradient(135deg, #ffd9a8 0%, #f59bb5 55%, #b882c8 100%)',
    swatchDark: 'linear-gradient(135deg, #a8764c 0%, #8f415a 55%, #6e4578 100%)',
    metaColorLight: LIGHT_STATUS_BAR_COLOR,
    metaColorDark: '#291C26',
    vuetifyLight: {
      dark: false,
      colors: {
        primary: '#5E3F53',
        'on-primary': '#FFFFFF',
        'primary-container': '#F1E3EC',
        'on-primary-container': '#351E2D',
        secondary: '#5A4652',
        'on-secondary': '#FFFFFF',
        'secondary-container': '#F2E6EC',
        'on-secondary-container': '#2E2129',
        tertiary: '#A45A2A',
        'on-tertiary': '#FFFFFF',
        'tertiary-container': '#FDE8D8',
        'on-tertiary-container': '#522A0E',
        error: '#A93838',
        'on-error': '#FFFFFF',
        'error-container': '#FEE2E2',
        'on-error-container': '#7F1D1D',
        background: '#FAE4EE',
        'on-background': '#231820',
        surface: '#FFFFFF',
        'surface-bright': '#FFFFFF',
        'surface-dim': '#F5DFE6',
        'surface-variant': '#5A4652',
        'on-surface': '#231820',
        'on-surface-variant': '#5A4652',
        'surface-container-lowest': '#FFFFFF',
        'surface-container-low': '#FFF9FB',
        'surface-container': '#F9EEF2',
        'surface-container-high': '#F3E3E9',
        'surface-container-highest': '#ECD7DF',
        outline: '#A68C9B',
        'outline-variant': '#EADBE3',
        'inverse-surface': '#2B1E27',
        'inverse-on-surface': '#FFF7FA',
        'inverse-primary': '#F2B5D4',
        scrim: '#231820',
        shadow: '#231820'
      }
    },
    vuetifyDark: {
      dark: true,
      colors: {
        primary: '#D9B6CC',
        'on-primary': '#2F1B29',
        'primary-container': '#4D3445',
        'on-primary-container': '#F4E4EE',
        secondary: '#CFC0C9',
        'on-secondary': '#2B2128',
        'secondary-container': '#43353F',
        'on-secondary-container': '#EFE6EC',
        tertiary: '#E8B486',
        'on-tertiary': '#3E2108',
        'tertiary-container': '#5D3818',
        'on-tertiary-container': '#FDE8D8',
        error: '#F5A3A3',
        'on-error': '#450E0E',
        'error-container': '#782424',
        'on-error-container': '#FEE2E2',
        background: '#291C26',
        'on-background': '#FAF2F6',
        surface: '#31252E',
        'surface-bright': '#3E303B',
        'surface-dim': '#1F171E',
        'surface-variant': '#CFC0C9',
        'on-surface': '#FAF2F6',
        'on-surface-variant': '#CFC0C9',
        'surface-container-lowest': '#1A1319',
        'surface-container-low': '#271D25',
        'surface-container': '#31252E',
        'surface-container-high': '#3B2D38',
        'surface-container-highest': '#463642',
        outline: '#84717E',
        'outline-variant': '#4B3B47',
        'inverse-surface': '#F6ECF2',
        'inverse-on-surface': '#231820',
        'inverse-primary': '#5E3F53',
        scrim: '#100B0F',
        shadow: '#000000'
      }
    },
    cssVarsLight: {
      '--app-bg-gradient': `${LIGHT_TOP_FADE_GRADIENT}, linear-gradient(62deg, #ffebc6 0%, #ffdfca 24%, #ffc5d1 52%, #f3c2db 76%, #e7bfe5 100%)`,
      '--app-bar-glass-bg': 'rgba(255, 250, 251, 0.52)',
      '--app-bar-glass-bottom-bg': 'rgba(255, 250, 251, 0.56)',
      '--app-bar-glass-border': 'rgba(136, 102, 118, 0.16)',
      '--app-drawer-glass-bg': 'rgba(255, 249, 251, 0.65)',
      '--app-drawer-glass-border': 'rgba(136, 102, 118, 0.18)',
      '--app-card-border': 'rgba(136, 102, 118, 0.2)',
      '--app-card-shadow': '0 1px 3px rgba(35, 24, 32, 0.05)',
      '--app-card-hover-border': 'rgba(var(--v-theme-primary), 0.35)',
      '--app-sunday-border': 'rgba(var(--v-theme-tertiary), 0.7)',
      '--app-hero-bg': 'rgba(255, 255, 255, 0.22)',
      '--app-hero-border': 'rgba(255, 255, 255, 0.34)',
      '--app-lyrics-bg': 'rgba(255, 255, 255, 0.24)',
      '--app-lyrics-border': 'rgba(255, 255, 255, 0.36)',
      '--app-lyrics-shadow': '0 1px 2px rgba(35, 24, 32, 0.02)',
      '--app-lyrics-chorus-bg': 'rgba(255, 248, 252, 0.36)',
      '--app-lyrics-chorus-border': 'rgba(94, 63, 83, 0.16)',
      '--app-lyrics-chorus-accent': 'rgba(94, 63, 83, 0.52)',
      '--app-lyrics-chorus-shadow': '0 1px 3px rgba(35, 24, 32, 0.04)',
      '--app-lyrics-coda-bg': 'rgba(255, 250, 244, 0.32)',
      '--app-lyrics-coda-border': 'rgba(164, 90, 42, 0.18)',
      '--app-lyrics-coda-accent': 'rgba(164, 90, 42, 0.52)',
      '--app-lyrics-coda-shadow': '0 1px 2px rgba(35, 24, 32, 0.03)',
      '--app-tag-chip-bg': 'rgba(255, 255, 255, 0.28)',
      '--app-tag-chip-border': 'rgba(90, 70, 82, 0.18)',
      '--app-tag-chip-active-bg': 'rgba(94, 63, 83, 0.15)',
      '--app-tag-chip-active-border': 'rgba(94, 63, 83, 0.28)'
    },
    cssVarsDark: {
      '--app-bg-gradient': 'linear-gradient(62deg, #4c3825 0%, #4c3028 24%, #4c1e2c 52%, #441c33 76%, #3c1b3a 100%)',
      '--app-bar-glass-bg': 'rgba(34, 24, 32, 0.56)',
      '--app-bar-glass-bottom-bg': 'rgba(34, 24, 32, 0.62)',
      '--app-bar-glass-border': 'rgba(217, 182, 204, 0.14)',
      '--app-drawer-glass-bg': 'rgba(34, 24, 32, 0.69)',
      '--app-drawer-glass-border': 'rgba(217, 182, 204, 0.16)',
      '--app-card-border': 'rgba(217, 182, 204, 0.16)',
      '--app-card-shadow': '0 2px 6px rgba(15, 10, 14, 0.24)',
      '--app-card-hover-border': 'rgba(var(--v-theme-primary), 0.45)',
      '--app-sunday-border': 'rgba(var(--v-theme-tertiary), 0.75)',
      '--app-hero-bg': 'rgba(49, 37, 46, 0.22)',
      '--app-hero-border': 'rgba(217, 182, 204, 0.12)',
      '--app-lyrics-bg': 'rgba(49, 37, 46, 0.24)',
      '--app-lyrics-border': 'rgba(217, 182, 204, 0.12)',
      '--app-lyrics-shadow': 'none',
      '--app-lyrics-chorus-bg': 'rgba(65, 45, 60, 0.36)',
      '--app-lyrics-chorus-border': 'rgba(217, 182, 204, 0.2)',
      '--app-lyrics-chorus-accent': 'rgba(217, 182, 204, 0.58)',
      '--app-lyrics-chorus-shadow': '0 2px 6px rgba(15, 10, 14, 0.14)',
      '--app-lyrics-coda-bg': 'rgba(62, 45, 38, 0.32)',
      '--app-lyrics-coda-border': 'rgba(232, 180, 134, 0.2)',
      '--app-lyrics-coda-accent': 'rgba(232, 180, 134, 0.58)',
      '--app-lyrics-coda-shadow': 'none',
      '--app-tag-chip-bg': 'rgba(49, 37, 46, 0.32)',
      '--app-tag-chip-border': 'rgba(207, 192, 201, 0.18)',
      '--app-tag-chip-active-bg': 'rgba(217, 182, 204, 0.2)',
      '--app-tag-chip-active-border': 'rgba(217, 182, 204, 0.34)'
    }
  },
  {
    id: 'ocean',
    label: 'Ocean',
    lightThemeName: 'bcasongsOcean',
    darkThemeName: 'bcasongsOceanDark',
    swatchLight: 'linear-gradient(135deg, #9ce6c8 0%, #78c4eb 55%, #668be0 100%)',
    swatchDark: 'linear-gradient(135deg, #2d7a78 0%, #2d628c 55%, #3c4b8c 100%)',
    metaColorLight: LIGHT_STATUS_BAR_COLOR,
    metaColorDark: '#162533',
    vuetifyLight: {
      dark: false,
      colors: {
        primary: '#284B63',
        'on-primary': '#FFFFFF',
        'primary-container': '#DCEBF5',
        'on-primary-container': '#102A3C',
        secondary: '#365366',
        'on-secondary': '#FFFFFF',
        'secondary-container': '#E0EEF6',
        'on-secondary-container': '#172C3B',
        tertiary: '#1F7A6E',
        'on-tertiary': '#FFFFFF',
        'tertiary-container': '#D4F2EC',
        'on-tertiary-container': '#0B3B35',
        error: '#A93838',
        'on-error': '#FFFFFF',
        'error-container': '#FEE2E2',
        'on-error-container': '#7F1D1D',
        background: '#D5EAF7',
        'on-background': '#14232E',
        surface: '#FFFFFF',
        'surface-bright': '#FFFFFF',
        'surface-dim': '#DCEAF3',
        'surface-variant': '#365366',
        'on-surface': '#14232E',
        'on-surface-variant': '#365366',
        'surface-container-lowest': '#FFFFFF',
        'surface-container-low': '#F6FBFF',
        'surface-container': '#EBF4FA',
        'surface-container-high': '#E0F1F7',
        'surface-container-highest': '#D3E7F0',
        outline: '#7B98AB',
        'outline-variant': '#D1E2EC',
        'inverse-surface': '#1B2D3A',
        'inverse-on-surface': '#F2F9FD',
        'inverse-primary': '#A8D4F0',
        scrim: '#14232E',
        shadow: '#14232E'
      }
    },
    vuetifyDark: {
      dark: true,
      colors: {
        primary: '#A8D4F0',
        'on-primary': '#112736',
        'primary-container': '#233C50',
        'on-primary-container': '#DCEBF5',
        secondary: '#B8D0E0',
        'on-secondary': '#182A36',
        'secondary-container': '#283D4D',
        'on-secondary-container': '#E0EEF6',
        tertiary: '#82D4C4',
        'on-tertiary': '#0B362E',
        'tertiary-container': '#194D44',
        'on-tertiary-container': '#D4F2EC',
        error: '#F5A3A3',
        'on-error': '#450E0E',
        'error-container': '#782424',
        'on-error-container': '#FEE2E2',
        background: '#162533',
        'on-background': '#EFF7FC',
        surface: '#1B2A38',
        'surface-bright': '#26394B',
        'surface-dim': '#111C26',
        'surface-variant': '#B8D0E0',
        'on-surface': '#EFF7FC',
        'on-surface-variant': '#B8D0E0',
        'surface-container-lowest': '#0E1720',
        'surface-container-low': '#16232F',
        'surface-container': '#1B2A38',
        'surface-container-high': '#1F3442',
        'surface-container-highest': '#284051',
        outline: '#678296',
        'outline-variant': '#304657',
        'inverse-surface': '#EAF4FA',
        'inverse-on-surface': '#14232E',
        'inverse-primary': '#284B63',
        scrim: '#091118',
        shadow: '#000000'
      }
    },
    cssVarsLight: {
      '--app-bg-gradient': `${LIGHT_TOP_FADE_GRADIENT}, linear-gradient(62deg, #d8f3dc 0%, #cceef4 35%, #c7e2fb 68%, #d7d8fb 100%)`,
      '--app-bar-glass-bg': 'rgba(248, 252, 255, 0.54)',
      '--app-bar-glass-bottom-bg': 'rgba(248, 252, 255, 0.58)',
      '--app-bar-glass-border': 'rgba(40, 75, 99, 0.15)',
      '--app-drawer-glass-bg': 'rgba(246, 251, 255, 0.66)',
      '--app-drawer-glass-border': 'rgba(40, 75, 99, 0.18)',
      '--app-card-border': 'rgba(40, 75, 99, 0.18)',
      '--app-card-shadow': '0 1px 3px rgba(20, 35, 46, 0.05)',
      '--app-card-hover-border': 'rgba(var(--v-theme-primary), 0.35)',
      '--app-sunday-border': 'rgba(var(--v-theme-tertiary), 0.72)',
      '--app-hero-bg': 'rgba(255, 255, 255, 0.24)',
      '--app-hero-border': 'rgba(255, 255, 255, 0.38)',
      '--app-lyrics-bg': 'rgba(255, 255, 255, 0.26)',
      '--app-lyrics-border': 'rgba(255, 255, 255, 0.38)',
      '--app-lyrics-shadow': '0 1px 2px rgba(20, 35, 46, 0.02)',
      '--app-lyrics-chorus-bg': 'rgba(242, 250, 255, 0.38)',
      '--app-lyrics-chorus-border': 'rgba(40, 75, 99, 0.16)',
      '--app-lyrics-chorus-accent': 'rgba(40, 75, 99, 0.52)',
      '--app-lyrics-chorus-shadow': '0 1px 3px rgba(20, 35, 46, 0.04)',
      '--app-lyrics-coda-bg': 'rgba(240, 252, 249, 0.34)',
      '--app-lyrics-coda-border': 'rgba(31, 122, 110, 0.18)',
      '--app-lyrics-coda-accent': 'rgba(31, 122, 110, 0.52)',
      '--app-lyrics-coda-shadow': '0 1px 2px rgba(20, 35, 46, 0.03)',
      '--app-tag-chip-bg': 'rgba(255, 255, 255, 0.3)',
      '--app-tag-chip-border': 'rgba(54, 83, 102, 0.18)',
      '--app-tag-chip-active-bg': 'rgba(40, 75, 99, 0.14)',
      '--app-tag-chip-active-border': 'rgba(40, 75, 99, 0.28)'
    },
    cssVarsDark: {
      '--app-bg-gradient': 'linear-gradient(62deg, #163338 0%, #193042 38%, #1d2948 72%, #242347 100%)',
      '--app-bar-glass-bg': 'rgba(18, 29, 39, 0.58)',
      '--app-bar-glass-bottom-bg': 'rgba(18, 29, 39, 0.64)',
      '--app-bar-glass-border': 'rgba(168, 212, 240, 0.15)',
      '--app-drawer-glass-bg': 'rgba(18, 29, 39, 0.7)',
      '--app-drawer-glass-border': 'rgba(168, 212, 240, 0.16)',
      '--app-card-border': 'rgba(168, 212, 240, 0.16)',
      '--app-card-shadow': '0 2px 6px rgba(8, 15, 22, 0.26)',
      '--app-card-hover-border': 'rgba(var(--v-theme-primary), 0.45)',
      '--app-sunday-border': 'rgba(var(--v-theme-tertiary), 0.75)',
      '--app-hero-bg': 'rgba(27, 42, 56, 0.26)',
      '--app-hero-border': 'rgba(168, 212, 240, 0.14)',
      '--app-lyrics-bg': 'rgba(27, 42, 56, 0.28)',
      '--app-lyrics-border': 'rgba(168, 212, 240, 0.14)',
      '--app-lyrics-shadow': 'none',
      '--app-lyrics-chorus-bg': 'rgba(35, 60, 80, 0.38)',
      '--app-lyrics-chorus-border': 'rgba(168, 212, 240, 0.2)',
      '--app-lyrics-chorus-accent': 'rgba(168, 212, 240, 0.58)',
      '--app-lyrics-chorus-shadow': '0 2px 6px rgba(8, 15, 22, 0.16)',
      '--app-lyrics-coda-bg': 'rgba(25, 68, 62, 0.34)',
      '--app-lyrics-coda-border': 'rgba(130, 212, 196, 0.2)',
      '--app-lyrics-coda-accent': 'rgba(130, 212, 196, 0.58)',
      '--app-lyrics-coda-shadow': 'none',
      '--app-tag-chip-bg': 'rgba(27, 42, 56, 0.36)',
      '--app-tag-chip-border': 'rgba(184, 208, 224, 0.18)',
      '--app-tag-chip-active-bg': 'rgba(168, 212, 240, 0.2)',
      '--app-tag-chip-active-border': 'rgba(168, 212, 240, 0.34)'
    }
  },
  {
    id: 'forest',
    label: 'Pădure',
    lightThemeName: 'bcasongsForest',
    darkThemeName: 'bcasongsForestDark',
    swatchLight: 'linear-gradient(135deg, #dce09b 0%, #86c99a 55%, #5ea8a7 100%)',
    swatchDark: 'linear-gradient(135deg, #6b733e 0%, #3a7554 55%, #2f696b 100%)',
    metaColorLight: LIGHT_STATUS_BAR_COLOR,
    metaColorDark: '#192920',
    vuetifyLight: {
      dark: false,
      colors: {
        primary: '#2F523E',
        'on-primary': '#FFFFFF',
        'primary-container': '#DCECE2',
        'on-primary-container': '#132B1D',
        secondary: '#3F5C4B',
        'on-secondary': '#FFFFFF',
        'secondary-container': '#E1EFE6',
        'on-secondary-container': '#192E22',
        tertiary: '#8C6239',
        'on-tertiary': '#FFFFFF',
        'tertiary-container': '#F5E6D6',
        'on-tertiary-container': '#472E14',
        error: '#A93838',
        'on-error': '#FFFFFF',
        'error-container': '#FEE2E2',
        'on-error-container': '#7F1D1D',
        background: '#DEEFDC',
        'on-background': '#16261D',
        surface: '#FFFFFF',
        'surface-bright': '#FFFFFF',
        'surface-dim': '#DCEBD9',
        'surface-variant': '#3F5C4B',
        'on-surface': '#16261D',
        'on-surface-variant': '#3F5C4B',
        'surface-container-lowest': '#FFFFFF',
        'surface-container-low': '#F8FCF8',
        'surface-container': '#EDF5EE',
        'surface-container-high': '#E5F2E8',
        'surface-container-highest': '#D8E9DC',
        outline: '#7F9C8A',
        'outline-variant': '#D4E4D8',
        'inverse-surface': '#1C2E24',
        'inverse-on-surface': '#F3FAF5',
        'inverse-primary': '#AAD4BC',
        scrim: '#16261D',
        shadow: '#16261D'
      }
    },
    vuetifyDark: {
      dark: true,
      colors: {
        primary: '#AAD4BC',
        'on-primary': '#13291D',
        'primary-container': '#254132',
        'on-primary-container': '#DCECE2',
        secondary: '#BAD2C4',
        'on-secondary': '#192B21',
        'secondary-container': '#2B4034',
        'on-secondary-container': '#E1EFE6',
        tertiary: '#DFB98C',
        'on-tertiary': '#3B240C',
        'tertiary-container': '#573B1C',
        'on-tertiary-container': '#F5E6D6',
        error: '#F5A3A3',
        'on-error': '#450E0E',
        'error-container': '#782424',
        'on-error-container': '#FEE2E2',
        background: '#192920',
        'on-background': '#F0F7F3',
        surface: '#1F2E26',
        'surface-bright': '#2B3E33',
        'surface-dim': '#141F19',
        'surface-variant': '#BAD2C4',
        'on-surface': '#F0F7F3',
        'on-surface-variant': '#BAD2C4',
        'surface-container-lowest': '#0F1813',
        'surface-container-low': '#18251E',
        'surface-container': '#1F2E26',
        'surface-container-high': '#26382E',
        'surface-container-highest': '#304539',
        outline: '#6B8576',
        'outline-variant': '#32483C',
        'inverse-surface': '#ECF5EF',
        'inverse-on-surface': '#16261D',
        'inverse-primary': '#2F523E',
        scrim: '#0A120E',
        shadow: '#000000'
      }
    },
    cssVarsLight: {
      '--app-bg-gradient': `${LIGHT_TOP_FADE_GRADIENT}, linear-gradient(62deg, #f3f0c8 0%, #dff0d5 38%, #cbe9d8 72%, #cde4e8 100%)`,
      '--app-bar-glass-bg': 'rgba(250, 253, 249, 0.54)',
      '--app-bar-glass-bottom-bg': 'rgba(250, 253, 249, 0.58)',
      '--app-bar-glass-border': 'rgba(47, 82, 62, 0.15)',
      '--app-drawer-glass-bg': 'rgba(248, 252, 248, 0.66)',
      '--app-drawer-glass-border': 'rgba(47, 82, 62, 0.18)',
      '--app-card-border': 'rgba(47, 82, 62, 0.18)',
      '--app-card-shadow': '0 1px 3px rgba(22, 38, 29, 0.05)',
      '--app-card-hover-border': 'rgba(var(--v-theme-primary), 0.35)',
      '--app-sunday-border': 'rgba(var(--v-theme-tertiary), 0.72)',
      '--app-hero-bg': 'rgba(255, 255, 255, 0.24)',
      '--app-hero-border': 'rgba(255, 255, 255, 0.38)',
      '--app-lyrics-bg': 'rgba(255, 255, 255, 0.26)',
      '--app-lyrics-border': 'rgba(255, 255, 255, 0.38)',
      '--app-lyrics-shadow': '0 1px 2px rgba(22, 38, 29, 0.02)',
      '--app-lyrics-chorus-bg': 'rgba(244, 252, 246, 0.38)',
      '--app-lyrics-chorus-border': 'rgba(47, 82, 62, 0.16)',
      '--app-lyrics-chorus-accent': 'rgba(47, 82, 62, 0.52)',
      '--app-lyrics-chorus-shadow': '0 1px 3px rgba(22, 38, 29, 0.04)',
      '--app-lyrics-coda-bg': 'rgba(253, 249, 242, 0.34)',
      '--app-lyrics-coda-border': 'rgba(140, 98, 57, 0.18)',
      '--app-lyrics-coda-accent': 'rgba(140, 98, 57, 0.52)',
      '--app-lyrics-coda-shadow': '0 1px 2px rgba(22, 38, 29, 0.03)',
      '--app-tag-chip-bg': 'rgba(255, 255, 255, 0.3)',
      '--app-tag-chip-border': 'rgba(63, 92, 75, 0.18)',
      '--app-tag-chip-active-bg': 'rgba(47, 82, 62, 0.14)',
      '--app-tag-chip-active-border': 'rgba(47, 82, 62, 0.28)'
    },
    cssVarsDark: {
      '--app-bg-gradient': 'linear-gradient(62deg, #33351f 0%, #1e3729 42%, #19352f 75%, #1c2f36 100%)',
      '--app-bar-glass-bg': 'rgba(22, 33, 27, 0.58)',
      '--app-bar-glass-bottom-bg': 'rgba(22, 33, 27, 0.64)',
      '--app-bar-glass-border': 'rgba(170, 212, 188, 0.15)',
      '--app-drawer-glass-bg': 'rgba(22, 33, 27, 0.7)',
      '--app-drawer-glass-border': 'rgba(170, 212, 188, 0.16)',
      '--app-card-border': 'rgba(170, 212, 188, 0.16)',
      '--app-card-shadow': '0 2px 6px rgba(10, 18, 13, 0.26)',
      '--app-card-hover-border': 'rgba(var(--v-theme-primary), 0.45)',
      '--app-sunday-border': 'rgba(var(--v-theme-tertiary), 0.75)',
      '--app-hero-bg': 'rgba(31, 46, 38, 0.26)',
      '--app-hero-border': 'rgba(170, 212, 188, 0.14)',
      '--app-lyrics-bg': 'rgba(31, 46, 38, 0.28)',
      '--app-lyrics-border': 'rgba(170, 212, 188, 0.14)',
      '--app-lyrics-shadow': 'none',
      '--app-lyrics-chorus-bg': 'rgba(37, 65, 50, 0.38)',
      '--app-lyrics-chorus-border': 'rgba(170, 212, 188, 0.2)',
      '--app-lyrics-chorus-accent': 'rgba(170, 212, 188, 0.58)',
      '--app-lyrics-chorus-shadow': '0 2px 6px rgba(10, 18, 13, 0.16)',
      '--app-lyrics-coda-bg': 'rgba(60, 48, 34, 0.34)',
      '--app-lyrics-coda-border': 'rgba(223, 185, 140, 0.2)',
      '--app-lyrics-coda-accent': 'rgba(223, 185, 140, 0.58)',
      '--app-lyrics-coda-shadow': 'none',
      '--app-tag-chip-bg': 'rgba(31, 46, 38, 0.36)',
      '--app-tag-chip-border': 'rgba(186, 210, 196, 0.18)',
      '--app-tag-chip-active-bg': 'rgba(170, 212, 188, 0.2)',
      '--app-tag-chip-active-border': 'rgba(170, 212, 188, 0.34)'
    }
  },
  {
    id: 'lavender',
    label: 'Lavandă',
    lightThemeName: 'bcasongsLavender',
    darkThemeName: 'bcasongsLavenderDark',
    swatchLight: 'linear-gradient(135deg, #a7beff 0%, #b79bf7 55%, #e39fd1 100%)',
    swatchDark: 'linear-gradient(135deg, #4f5ea3 0%, #684b9e 55%, #8a4b7d 100%)',
    metaColorLight: LIGHT_STATUS_BAR_COLOR,
    metaColorDark: '#231D36',
    vuetifyLight: {
      dark: false,
      colors: {
        primary: '#4A3A6B',
        'on-primary': '#FFFFFF',
        'primary-container': '#E9E1F8',
        'on-primary-container': '#24183D',
        secondary: '#54486E',
        'on-secondary': '#FFFFFF',
        'secondary-container': '#ECE6F7',
        'on-secondary-container': '#281F3B',
        tertiary: '#94486B',
        'on-tertiary': '#FFFFFF',
        'tertiary-container': '#FADEEB',
        'on-tertiary-container': '#4A1830',
        error: '#A93838',
        'on-error': '#FFFFFF',
        'error-container': '#FEE2E2',
        'on-error-container': '#7F1D1D',
        background: '#E7DDFC',
        'on-background': '#1D1829',
        surface: '#FFFFFF',
        'surface-bright': '#FFFFFF',
        'surface-dim': '#E3DAF7',
        'surface-variant': '#54486E',
        'on-surface': '#1D1829',
        'on-surface-variant': '#54486E',
        'surface-container-lowest': '#FFFFFF',
        'surface-container-low': '#FAF8FF',
        'surface-container': '#F2EEFB',
        'surface-container-high': '#EEE7FA',
        'surface-container-highest': '#E4DAF6',
        outline: '#9486B0',
        'outline-variant': '#DFD6F0',
        'inverse-surface': '#261F36',
        'inverse-on-surface': '#F7F4FC',
        'inverse-primary': '#CBBBF0',
        scrim: '#1D1829',
        shadow: '#1D1829'
      }
    },
    vuetifyDark: {
      dark: true,
      colors: {
        primary: '#CBBBF0',
        'on-primary': '#231938',
        'primary-container': '#372B52',
        'on-primary-container': '#E9E1F8',
        secondary: '#CAC2E0',
        'on-secondary': '#231D33',
        'secondary-container': '#37304A',
        'on-secondary-container': '#ECE6F7',
        tertiary: '#E5A8C2',
        'on-tertiary': '#42162A',
        'tertiary-container': '#5E2842',
        'on-tertiary-container': '#FADEEB',
        error: '#F5A3A3',
        'on-error': '#450E0E',
        'error-container': '#782424',
        'on-error-container': '#FEE2E2',
        background: '#231D36',
        'on-background': '#F5F2FC',
        surface: '#282238',
        'surface-bright': '#352E4A',
        'surface-dim': '#1B1626',
        'surface-variant': '#CAC2E0',
        'on-surface': '#F5F2FC',
        'on-surface-variant': '#CAC2E0',
        'surface-container-lowest': '#15111F',
        'surface-container-low': '#211B2F',
        'surface-container': '#282238',
        'surface-container-high': '#312944',
        'surface-container-highest': '#3C3352',
        outline: '#7E7499',
        'outline-variant': '#423959',
        'inverse-surface': '#F1ECF9',
        'inverse-on-surface': '#1D1829',
        'inverse-primary': '#4A3A6B',
        scrim: '#0E0B16',
        shadow: '#000000'
      }
    },
    cssVarsLight: {
      '--app-bg-gradient': `${LIGHT_TOP_FADE_GRADIENT}, linear-gradient(62deg, #d9e4ff 0%, #e0d7fe 38%, #ecd4fa 72%, #f8d7ec 100%)`,
      '--app-bar-glass-bg': 'rgba(251, 249, 255, 0.54)',
      '--app-bar-glass-bottom-bg': 'rgba(251, 249, 255, 0.58)',
      '--app-bar-glass-border': 'rgba(74, 58, 107, 0.15)',
      '--app-drawer-glass-bg': 'rgba(250, 248, 255, 0.66)',
      '--app-drawer-glass-border': 'rgba(74, 58, 107, 0.18)',
      '--app-card-border': 'rgba(74, 58, 107, 0.18)',
      '--app-card-shadow': '0 1px 3px rgba(29, 24, 41, 0.05)',
      '--app-card-hover-border': 'rgba(var(--v-theme-primary), 0.35)',
      '--app-sunday-border': 'rgba(var(--v-theme-tertiary), 0.72)',
      '--app-hero-bg': 'rgba(255, 255, 255, 0.24)',
      '--app-hero-border': 'rgba(255, 255, 255, 0.38)',
      '--app-lyrics-bg': 'rgba(255, 255, 255, 0.26)',
      '--app-lyrics-border': 'rgba(255, 255, 255, 0.38)',
      '--app-lyrics-shadow': '0 1px 2px rgba(29, 24, 41, 0.02)',
      '--app-lyrics-chorus-bg': 'rgba(248, 244, 255, 0.38)',
      '--app-lyrics-chorus-border': 'rgba(74, 58, 107, 0.16)',
      '--app-lyrics-chorus-accent': 'rgba(74, 58, 107, 0.52)',
      '--app-lyrics-chorus-shadow': '0 1px 3px rgba(29, 24, 41, 0.04)',
      '--app-lyrics-coda-bg': 'rgba(255, 246, 251, 0.34)',
      '--app-lyrics-coda-border': 'rgba(148, 72, 107, 0.18)',
      '--app-lyrics-coda-accent': 'rgba(148, 72, 107, 0.52)',
      '--app-lyrics-coda-shadow': '0 1px 2px rgba(29, 24, 41, 0.03)',
      '--app-tag-chip-bg': 'rgba(255, 255, 255, 0.3)',
      '--app-tag-chip-border': 'rgba(84, 72, 110, 0.18)',
      '--app-tag-chip-active-bg': 'rgba(74, 58, 107, 0.14)',
      '--app-tag-chip-active-border': 'rgba(74, 58, 107, 0.28)'
    },
    cssVarsDark: {
      '--app-bg-gradient': 'linear-gradient(62deg, #1f2747 0%, #2d234a 42%, #3a2248 75%, #44233c 100%)',
      '--app-bar-glass-bg': 'rgba(28, 23, 41, 0.58)',
      '--app-bar-glass-bottom-bg': 'rgba(28, 23, 41, 0.64)',
      '--app-bar-glass-border': 'rgba(203, 187, 240, 0.15)',
      '--app-drawer-glass-bg': 'rgba(28, 23, 41, 0.7)',
      '--app-drawer-glass-border': 'rgba(203, 187, 240, 0.16)',
      '--app-card-border': 'rgba(203, 187, 240, 0.16)',
      '--app-card-shadow': '0 2px 6px rgba(13, 10, 22, 0.26)',
      '--app-card-hover-border': 'rgba(var(--v-theme-primary), 0.45)',
      '--app-sunday-border': 'rgba(var(--v-theme-tertiary), 0.75)',
      '--app-hero-bg': 'rgba(40, 34, 56, 0.26)',
      '--app-hero-border': 'rgba(203, 187, 240, 0.14)',
      '--app-lyrics-bg': 'rgba(40, 34, 56, 0.28)',
      '--app-lyrics-border': 'rgba(203, 187, 240, 0.14)',
      '--app-lyrics-shadow': 'none',
      '--app-lyrics-chorus-bg': 'rgba(55, 43, 82, 0.38)',
      '--app-lyrics-chorus-border': 'rgba(203, 187, 240, 0.2)',
      '--app-lyrics-chorus-accent': 'rgba(203, 187, 240, 0.58)',
      '--app-lyrics-chorus-shadow': '0 2px 6px rgba(13, 10, 22, 0.16)',
      '--app-lyrics-coda-bg': 'rgba(66, 36, 54, 0.34)',
      '--app-lyrics-coda-border': 'rgba(229, 168, 194, 0.2)',
      '--app-lyrics-coda-accent': 'rgba(229, 168, 194, 0.58)',
      '--app-lyrics-coda-shadow': 'none',
      '--app-tag-chip-bg': 'rgba(40, 34, 56, 0.36)',
      '--app-tag-chip-border': 'rgba(202, 194, 224, 0.18)',
      '--app-tag-chip-active-bg': 'rgba(203, 187, 240, 0.2)',
      '--app-tag-chip-active-border': 'rgba(203, 187, 240, 0.34)'
    }
  },
  {
    id: 'amber',
    label: 'Chihlimbar',
    lightThemeName: 'bcasongsAmber',
    darkThemeName: 'bcasongsAmberDark',
    swatchLight: 'linear-gradient(135deg, #ffe28a 0%, #f5b971 55%, #df9476 100%)',
    swatchDark: 'linear-gradient(135deg, #997834 0%, #995d32 55%, #82443a 100%)',
    metaColorLight: LIGHT_STATUS_BAR_COLOR,
    metaColorDark: '#2E2116',
    vuetifyLight: {
      dark: false,
      colors: {
        primary: '#6B4423',
        'on-primary': '#FFFFFF',
        'primary-container': '#F5E5D3',
        'on-primary-container': '#38200B',
        secondary: '#664E3A',
        'on-secondary': '#FFFFFF',
        'secondary-container': '#F4E8DC',
        'on-secondary-container': '#332316',
        tertiary: '#3B665A',
        'on-tertiary': '#FFFFFF',
        'tertiary-container': '#D9EFE8',
        'on-tertiary-container': '#14332A',
        error: '#A93838',
        'on-error': '#FFFFFF',
        'error-container': '#FEE2E2',
        'on-error-container': '#7F1D1D',
        background: '#FDE8C4',
        'on-background': '#291D14',
        surface: '#FFFFFF',
        'surface-bright': '#FFFFFF',
        'surface-dim': '#F5E2C8',
        'surface-variant': '#664E3A',
        'on-surface': '#291D14',
        'on-surface-variant': '#664E3A',
        'surface-container-lowest': '#FFFFFF',
        'surface-container-low': '#FFFBF5',
        'surface-container': '#FAF2E6',
        'surface-container-high': '#F8ECDD',
        'surface-container-highest': '#F0DFCA',
        outline: '#A88E75',
        'outline-variant': '#EBE0D3',
        'inverse-surface': '#332419',
        'inverse-on-surface': '#FFF8F0',
        'inverse-primary': '#ECC89E',
        scrim: '#291D14',
        shadow: '#291D14'
      }
    },
    vuetifyDark: {
      dark: true,
      colors: {
        primary: '#ECC89E',
        'on-primary': '#331E0C',
        'primary-container': '#4F3824',
        'on-primary-container': '#F5E5D3',
        secondary: '#DECCBA',
        'on-secondary': '#2E2115',
        'secondary-container': '#453527',
        'on-secondary-container': '#F4E8DC',
        tertiary: '#9AC9BA',
        'on-tertiary': '#123329',
        'tertiary-container': '#244A3F',
        'on-tertiary-container': '#D9EFE8',
        error: '#F5A3A3',
        'on-error': '#450E0E',
        'error-container': '#782424',
        'on-error-container': '#FEE2E2',
        background: '#2E2116',
        'on-background': '#FCF6EE',
        surface: '#36291E',
        'surface-bright': '#473628',
        'surface-dim': '#241B13',
        'surface-variant': '#DECCBA',
        'on-surface': '#FCF6EE',
        'on-surface-variant': '#DECCBA',
        'surface-container-lowest': '#1C140E',
        'surface-container-low': '#2B2017',
        'surface-container': '#36291E',
        'surface-container-high': '#403124',
        'surface-container-highest': '#4D3B2C',
        outline: '#8F7A67',
        'outline-variant': '#524032',
        'inverse-surface': '#F7EFE6',
        'inverse-on-surface': '#291D14',
        'inverse-primary': '#6B4423',
        scrim: '#140E09',
        shadow: '#000000'
      }
    },
    cssVarsLight: {
      '--app-bg-gradient': `${LIGHT_TOP_FADE_GRADIENT}, linear-gradient(62deg, #fff3c4 0%, #fee4b8 38%, #fbd5b5 72%, #f6ccb8 100%)`,
      '--app-bar-glass-bg': 'rgba(255, 252, 246, 0.54)',
      '--app-bar-glass-bottom-bg': 'rgba(255, 252, 246, 0.58)',
      '--app-bar-glass-border': 'rgba(107, 68, 35, 0.16)',
      '--app-drawer-glass-bg': 'rgba(255, 251, 245, 0.66)',
      '--app-drawer-glass-border': 'rgba(107, 68, 35, 0.18)',
      '--app-card-border': 'rgba(107, 68, 35, 0.18)',
      '--app-card-shadow': '0 1px 3px rgba(41, 29, 20, 0.05)',
      '--app-card-hover-border': 'rgba(var(--v-theme-primary), 0.35)',
      '--app-sunday-border': 'rgba(var(--v-theme-tertiary), 0.72)',
      '--app-hero-bg': 'rgba(255, 255, 255, 0.24)',
      '--app-hero-border': 'rgba(255, 255, 255, 0.38)',
      '--app-lyrics-bg': 'rgba(255, 255, 255, 0.26)',
      '--app-lyrics-border': 'rgba(255, 255, 255, 0.38)',
      '--app-lyrics-shadow': '0 1px 2px rgba(41, 29, 20, 0.02)',
      '--app-lyrics-chorus-bg': 'rgba(255, 249, 242, 0.38)',
      '--app-lyrics-chorus-border': 'rgba(107, 68, 35, 0.16)',
      '--app-lyrics-chorus-accent': 'rgba(107, 68, 35, 0.52)',
      '--app-lyrics-chorus-shadow': '0 1px 3px rgba(41, 29, 20, 0.04)',
      '--app-lyrics-coda-bg': 'rgba(242, 250, 247, 0.34)',
      '--app-lyrics-coda-border': 'rgba(59, 102, 90, 0.18)',
      '--app-lyrics-coda-accent': 'rgba(59, 102, 90, 0.52)',
      '--app-lyrics-coda-shadow': '0 1px 2px rgba(41, 29, 20, 0.03)',
      '--app-tag-chip-bg': 'rgba(255, 255, 255, 0.3)',
      '--app-tag-chip-border': 'rgba(102, 78, 58, 0.18)',
      '--app-tag-chip-active-bg': 'rgba(107, 68, 35, 0.14)',
      '--app-tag-chip-active-border': 'rgba(107, 68, 35, 0.28)'
    },
    cssVarsDark: {
      '--app-bg-gradient': 'linear-gradient(62deg, #45351b 0%, #482e1c 42%, #44261f 75%, #3b2223 100%)',
      '--app-bar-glass-bg': 'rgba(38, 28, 20, 0.58)',
      '--app-bar-glass-bottom-bg': 'rgba(38, 28, 20, 0.64)',
      '--app-bar-glass-border': 'rgba(236, 200, 158, 0.15)',
      '--app-drawer-glass-bg': 'rgba(38, 28, 20, 0.7)',
      '--app-drawer-glass-border': 'rgba(236, 200, 158, 0.16)',
      '--app-card-border': 'rgba(236, 200, 158, 0.16)',
      '--app-card-shadow': '0 2px 6px rgba(18, 12, 8, 0.26)',
      '--app-card-hover-border': 'rgba(var(--v-theme-primary), 0.45)',
      '--app-sunday-border': 'rgba(var(--v-theme-tertiary), 0.75)',
      '--app-hero-bg': 'rgba(54, 41, 30, 0.26)',
      '--app-hero-border': 'rgba(236, 200, 158, 0.14)',
      '--app-lyrics-bg': 'rgba(54, 41, 30, 0.28)',
      '--app-lyrics-border': 'rgba(236, 200, 158, 0.14)',
      '--app-lyrics-shadow': 'none',
      '--app-lyrics-chorus-bg': 'rgba(79, 56, 36, 0.38)',
      '--app-lyrics-chorus-border': 'rgba(236, 200, 158, 0.2)',
      '--app-lyrics-chorus-accent': 'rgba(236, 200, 158, 0.58)',
      '--app-lyrics-chorus-shadow': '0 2px 6px rgba(18, 12, 8, 0.16)',
      '--app-lyrics-coda-bg': 'rgba(34, 62, 54, 0.34)',
      '--app-lyrics-coda-border': 'rgba(154, 201, 186, 0.2)',
      '--app-lyrics-coda-accent': 'rgba(154, 201, 186, 0.58)',
      '--app-lyrics-coda-shadow': 'none',
      '--app-tag-chip-bg': 'rgba(54, 41, 30, 0.36)',
      '--app-tag-chip-border': 'rgba(222, 204, 186, 0.18)',
      '--app-tag-chip-active-bg': 'rgba(236, 200, 158, 0.2)',
      '--app-tag-chip-active-border': 'rgba(236, 200, 158, 0.34)'
    }
  }
];

export const THEME_META_COLORS: Record<ThemeName, string> = THEME_PALETTES.reduce(
  (acc, palette) => {
    acc[palette.lightThemeName] = palette.metaColorLight;
    acc[palette.darkThemeName] = palette.metaColorDark;
    return acc;
  },
  {} as Record<ThemeName, string>
);

export const VUETIFY_THEMES: Record<ThemeName, ThemeDefinition> = THEME_PALETTES.reduce(
  (acc, palette) => {
    acc[palette.lightThemeName] = palette.vuetifyLight;
    acc[palette.darkThemeName] = palette.vuetifyDark;
    return acc;
  },
  {} as Record<ThemeName, ThemeDefinition>
);

export const THEME_CSS_VARS: Record<ThemeName, ThemeCssVars> = THEME_PALETTES.reduce(
  (acc, palette) => {
    acc[palette.lightThemeName] = palette.cssVarsLight;
    acc[palette.darkThemeName] = palette.cssVarsDark;
    return acc;
  },
  {} as Record<ThemeName, ThemeCssVars>
);

const VALID_THEME_NAMES = new Set<string>(Object.keys(VUETIFY_THEMES));

export function isValidThemeName(value: string | null): value is ThemeName {
  return value !== null && VALID_THEME_NAMES.has(value);
}

export function isDarkThemeName(themeName: ThemeName): boolean {
  return VUETIFY_THEMES[themeName].dark === true;
}

export function getPaletteById(paletteId: ThemePaletteId): ThemePaletteConfig {
  return THEME_PALETTES.find((p) => p.id === paletteId) ?? THEME_PALETTES[0];
}

export function getPaletteIdFromThemeName(themeName: ThemeName): ThemePaletteId {
  const found = THEME_PALETTES.find(
    (p) => p.lightThemeName === themeName || p.darkThemeName === themeName
  );
  return found ? found.id : DEFAULT_PALETTE_ID;
}

export function resolveThemeName(paletteId: ThemePaletteId, dark: boolean): ThemeName {
  const palette = getPaletteById(paletteId);
  return dark ? palette.darkThemeName : palette.lightThemeName;
}
