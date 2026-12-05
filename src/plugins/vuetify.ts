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
          primary: '#F2A4B3',
          'on-primary': '#4A1220',
          'primary-container': '#75293C',
          'on-primary-container': '#FDE2E7',

          secondary: '#D8C7CD',
          'on-secondary': '#352A2E',
          'secondary-container': '#493B41',
          'on-secondary-container': '#F3E9EC',

          tertiary: '#EBC088',
          'on-tertiary': '#3F2407',
          'tertiary-container': '#634118',
          'on-tertiary-container': '#FBEAD4',

          error: '#FCA5A5',
          'on-error': '#450A0A',
          'error-container': '#7F1D1D',
          'on-error-container': '#FEE2E2',

          background: '#2B2226',
          'on-background': '#FAF2F3',
          surface: '#372C31',
          'surface-bright': '#43363C',
          'surface-dim': '#241C20',
          'surface-variant': '#D8C7CD',
          'on-surface': '#FAF2F3',
          'on-surface-variant': '#D8C7CD',

          'surface-container-lowest': '#221B1E',
          'surface-container-low': '#2E2529',
          'surface-container': '#372C31',
          'surface-container-high': '#41343A',
          'surface-container-highest': '#4C3D44',

          outline: '#85747B',
          'outline-variant': '#4E4046',

          'inverse-surface': '#F5ECEE',
          'inverse-on-surface': '#2B2226',
          'inverse-primary': '#9E3B4D',

          scrim: '#120D0F',
          shadow: '#000000',
        }
      },
    },
  },
  defaults: {
    global: {
      style: {
        fontFamily: 'Roboto, sans-serif'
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
