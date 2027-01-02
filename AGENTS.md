# AGENTS.md

Digital songbook PWA for managing, viewing, and organizing song lyrics, musical keys, and setlists (live performance & rehearsal). Logged-in users can add/edit/delete songs and manage playlists. Deployed to GitHub Pages from `main` via `.github/workflows/deploy.yml`.

## Tech Stack
- **Frontend**: Vue 3 (`<script setup lang="ts">`), TypeScript, Vite 7, Vue Router 5
- **UI & Icons**: Vuetify 3 (`3.11+`), inline SVGs via `@lucide/vue`
- **Backend**: Firebase / Firestore (`src/firebaseConfig.ts`, `firestore.rules`)
- **PWA**: `vite-plugin-pwa` (configured in `vite.config.js`)
- **Testing & Quality**: Vitest (`happy-dom`, `@vue/test-utils`), `vue-tsc`, ESLint 10

## Project Structure
- `src/views/` — Thin route pages (`SongList.vue`, `SongDetail.vue`, `Playlist.vue`)
- `src/components/` — Reusable UI components (`SongCard.vue`, `SongMetaBadges.vue`, `UserAuth.vue`)
- `src/composables/` — Reactive state & UI/domain orchestration (`useSongs`, `useSongActions`, `useSongEditor`, `useSongSettings`, `useKeyManager`, `usePlaylist`, `useThemeMode`, `useScrollPosition`, etc.)
- `src/services/` — Data access & pure domain logic (`SongsRepository.ts`, `PlaylistRepository.ts`, `LyricsService.ts`)
- `src/plugins/` — Vuetify theme config (`vuetify.ts`) and Lucide icon set (`icons.ts`)
- `src/router/index.ts` — Route definitions and scroll behavior
- `src/utils/` — Pure helpers (e.g., `musicKey.ts`)
- `public/` — Static assets, `icon.svg`, and generated PWA PNGs (`public/icons/`)
- `scripts/` — Tooling (`generate-icons.js`, `migrateToFirebase.js`)

## Environment & Commands
- **Local Docker**: When developing locally with the Docker container running (`docker-compose.yml`, service `app`), execute npm commands via `docker compose exec app <cmd>`.
- **Cloud / CI Sandboxes**: When no Docker container is running (e.g., CI or cloud devbox with Node 20/22 installed), run `npm` commands directly.
- **Env Vars**: Managed via `.env` (never commit secrets).

### Verification Checklist (matches `.github/workflows/ci.yml`)
Run before finishing code changes:
- `npm run type-check` — TypeScript check (`vue-tsc --noEmit`)
- `npm run lint` — ESLint on `src/` (0 errors required)
- `npm run test:run` — Full Vitest suite
- `npm run build` — Production & PWA build check
- `npm run generate-icons` — Regenerate `public/icons/icon-{192,512}.png` after editing `public/icon.svg`

## Architecture & Coding Rules
- **Composition API + TypeScript**: Always use `<script setup lang="ts">`. Avoid introducing `any`.
- **Thin Views**: Keep `src/views/*` limited to template wiring, routing, and lifecycle hooks. Put business logic, validation, transformations, and persistence in `src/composables/` or `src/services/` so they are unit-testable without mounting Vuetify.
- **Standard Vuetify UI**: Prefer standard Vuetify 3 components (`<v-card>`, `<v-btn>`, `<v-chip>`, `<v-virtual-scroll>`, etc.) over custom HTML replacements.

## Project-Specific Gotchas
- **Icons (`@lucide/vue`)**: Use `@lucide/vue` (never `lucide-vue-next` or the removed `material-symbols` webfont). Any icon or alias referenced in `src/plugins/icons.ts` must exist in `ICON_MAP` (enforced by `src/plugins/icons.spec.ts`). Do not apply `.v-icon__svg` to Lucide SVGs because Vuetify sets `fill: currentColor`.
- **Themes (`bcasongs` / `bcasongsDark`)**:
  - Switch themes with Vuetify 3.11's `theme.change(name)` (do not assign `theme.global.name.value`).
  - `surface-variant` is used as the foreground text/icon color on `variant="tonal"` controls — keep it dark in light mode and light in dark mode.
  - Keep default `theme-color` aligned across `src/themes/palettes.ts` (`THEME_META_COLORS`) and `index.html`; intentionally omit static `theme_color` from `vite.config.js` manifest so Firefox Android PWA does not lock the status bar to a single color across user-selected themes.
- **Virtual Scroll (`SongList.vue` & `SongCard.vue`)**: `:item-height="104"` is calibrated to the `px-3 pt-3` (12px) wrapper + `.song-card` `height: 92px` with `rgba(var(--v-theme-surface), 0.75)` background. Do not add vertical margins or `backdrop-filter` to `.song-card` or `.reading-day-card`.
- **Firestore Cache (`SongsRepository.ts`)**: CRUD mutations (`addSong`, `save`, `deleteSong`) must complete in Firestore first and only then update the in-memory `_songs` cache (keeping sorted order).
- **PWA Icons**: `scripts/generate-icons.js` strips rounded corners (`rx="0"`) so iOS `apple-touch-icon` and Android maskable icons render full-bleed without corner artifacts.

## Testing
- Tests are colocated next to source files as `*.spec.ts` (shared helpers in `src/test-utils.ts`).
- **Selectors**: Target UI elements in tests exclusively with `data-testid` attributes. Never assert or query via CSS/Vuetify classes (e.g., `.v-card`, `.text-h4`).

## Git Workflow
- **Conventional Commits**: Use descriptive messages (`feat:`, `fix:`, `style:`, `perf:`, `refactor:`, `docs:`, `chore:`).
- **Push Policy**: Commit and push **ONLY** when explicitly requested by the user.
- **Explicit Branch**: Always specify the target branch on push (e.g., `git push origin main`).
- **No AI Co-Authors**: Never add `Co-Authored-By` trailers for AI agents.
