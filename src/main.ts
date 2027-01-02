import { createApp } from 'vue'
import App from './App.vue'
import vuetify from './plugins/vuetify'
import router from './router'
import './style.css'
import { registerSW } from 'virtual:pwa-register'

// Register Service Worker
registerSW({
  onNeedRefresh() {
    // Handle refresh logic here if needed (e.g., show a toast)
    console.log('New content available, click on reload button to update.')
  },
  onOfflineReady() {
    console.log('App is ready to work offline.')
  },
})

// Plus Jakarta Sans Font (latin + latin-ext for Romanian diacritics)
import '@fontsource/plus-jakarta-sans/latin-400.css';
import '@fontsource/plus-jakarta-sans/latin-ext-400.css';
import '@fontsource/plus-jakarta-sans/latin-500.css';
import '@fontsource/plus-jakarta-sans/latin-ext-500.css';
import '@fontsource/plus-jakarta-sans/latin-600.css';
import '@fontsource/plus-jakarta-sans/latin-ext-600.css';
import '@fontsource/plus-jakarta-sans/latin-700.css';
import '@fontsource/plus-jakarta-sans/latin-ext-700.css';

import { useAuth } from './composables/useAuth'

const { initializeAuth, authReady, consumeOAuthReturnPath } = useAuth()
initializeAuth()

createApp(App)
  .use(vuetify)
  .use(router)
  .mount('#app')

const oauthReturnPath = consumeOAuthReturnPath()
if (oauthReturnPath) {
  Promise.all([router.isReady(), authReady]).then(() => {
    if (
      router.currentRoute.value.fullPath !== oauthReturnPath ||
      router.currentRoute.value.hash !== ''
    ) {
      router.replace(oauthReturnPath)
    }
  })
}
