// Styles
import 'vuetify/styles'

// Vuetify
import { createVuetify } from 'vuetify'
import { lucideAliases, lucideIconSet } from './icons'
import { getSavedThemeName, applyThemeEffects } from '../composables/useThemeMode'
import { VUETIFY_THEMES } from '../themes/palettes'

const initialTheme = getSavedThemeName()
applyThemeEffects(initialTheme)

export default createVuetify({
  theme: {
    defaultTheme: initialTheme,
    themes: VUETIFY_THEMES,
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
