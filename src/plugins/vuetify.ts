// Styles
import 'vuetify/styles'

// Vuetify
import { createVuetify } from 'vuetify'
import { lucideAliases, lucideIconSet } from './icons'
import { getSavedThemeName, applyThemeMetaColor, LIGHT_THEME, DARK_THEME } from '../composables/useThemeMode'

const initialTheme = getSavedThemeName()
applyThemeMetaColor(initialTheme)

export default createVuetify({
  theme: {
    defaultTheme: initialTheme,
    themes: {
      [LIGHT_THEME]: {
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
          shadow: '#231820',
        }
      },
      [DARK_THEME]: {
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
          shadow: '#000000',
        }
      },
    },
  },
  defaults: {
    global: {
      style: {
        fontFamily: "'Plus Jakarta Sans', sans-serif"
      }
    }
  },
  icons: {
    defaultSet: 'lucide',
    aliases: lucideAliases,
    sets: {
      lucide: lucideIconSet,
    },
  },
})
