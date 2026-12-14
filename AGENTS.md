# AGENTS.md

Personal portfolio + blog for Matteo Beltrame (`tratteo.it`). Nuxt 4, statically prerendered (SSG), bilingual (EN default + IT under `/it`). Stack: Nuxt UI v4, Nuxt Content v3, `@nuxtjs/i18n`, `@nuxtjs/seo`, `motion-v`.

## Commands

- Package manager is **bun** (`bun.lock`; `purge.bat` deletes `package-lock.json`/`bun.lock`). Do not use npm/pnpm.
- `bun run dev` → `nuxt dev --host`; `bun run build` / `bun run generate` → SSG; `bun run preview`.
- **No test, lint, format, or typecheck scripts exist.** Do not invent them or add config unasked. Verify via the dev server or `bun run build`.
- Release is `deploy.bat [message]` (Windows, `deploy.sh` elsewhere), a thin wrapper around `scripts/deploy.mjs` (`bun run deploy`): it commits everything on `main`, pushes, fast-forwards `release` onto `main`, pushes `release`, returns to `main`; Vercel publishes from `release`. `--dry-run` prints the steps without pushing. The same script is shared with the other Hybrida repos; change it everywhere or nowhere. Do not hand-roll the release flow.

## Structure

- Nuxt 4 layout: source lives in `app/` (`~` = `app/`); root-level aliases use `~~/`.
- `shared/utils/**` is auto-imported on client + server (e.g. `isNullOrEmpty`, `capitalize`). Explicit imports use `~~/shared/utils/...`.
- Layout is chosen per-route via `routeRules.appLayout` in `nuxt.config.ts` (e.g. `/minecraft-mods` → `fullwidth`); default layout wraps `<u-app>` header/footer.
- `nuxt.config.ts` `imports.dirs` lists `src/**/*`, but no root `src/` exists. Components/composables resolve from `app/`.

## Content (blog)

- One collection per language in `content.config.ts`: `articles_en` reads `content/en/articles/**` under the `/articles` prefix, `articles_it` reads `content/it/articles/**` under `/it/articles`. Posts are markdown in those two folders.
- Frontmatter is validated by a strict zod schema: `translationKey`, `title`, `date`, `description`, `thumbnail`, `author{ name, avatar }` are required. `headline`, `tags`, `techstack`, `youtube_tutorial`, `github_repo`, extended `author` fields are optional. Unknown keys or a missing required field fail the build.
- `translationKey` is the pair between the two languages; the slugs are free to differ (`how-to-appear-in-ai-overview.md` vs `come-apparire-in-ai-overview.md`). Never derive the counterpart from the path.
- MDC components live in `app/components/content/` and are used in markdown as kebab-case: `morphing_gradient_mockup.vue` → `::morphing-gradient-mockup`. `::callout`, `::tip`, `::note` come from Nuxt UI prose.
- Requires the native sqlite connector; the query cache lives in `.data/` (gitignored). Delete `.data/` after moving or renaming content, or queries return stale results.

## Internationalisation

- Copy never lives in a component. It is in `i18n/locales/en.json` and `it.json`, addressed by key; `app/data/*.ts` holds only what is not language (ids, icons, hrefs, tags, images, ordering). Arrays of strings are read with `useLocaleList(key)`, arrays of records with `useLocaleRecords<T>(key)`.
- `strategy: "prefix_except_default"`: English keeps the URLs it has (`/services`, `/articles/x`), Italian lives under `/it`. The default locale is what the site already indexed; do not move it behind `/en`.
- `x-default` and the canonical come from `useLocaleAlternates()` (`app/composables/locale_alternates.ts`), declared once in `app/layouts/default.vue`. A page whose slug differs per language passes its real counterpart paths; the shared keys make the page win. `useI18n().defaultLocale` is not portable, so the default is read from `runtimeConfig.public.i18n`. Do not add `htmlAttrs` there: an unhead htmlAttrs entry breaks hydration of the nav's teleported menu, and i18n already writes `<html lang>`.
- Articles resolve the language switch in `app/middleware/article_locale_switch.global.ts`, before anything renders: the nav switch is drawn before the page setup, so a value set in the page arrives too late for the server-rendered link.
- `@nuxtjs/sitemap` emits one sitemap per language (`__sitemap__/en.xml`, `it.xml`) and, for content with different slugs, only the self alternate. The cross-language pair is carried by the `hreflang` links in the page head.
- `detectBrowserLanguage` stays off: the site is prerendered and a client redirect would resolve one URL into another. The switcher is explicit.

## Styling

- Tailwind v4 CSS-first: `tailwind.config.ts` is empty/vestigial. Design tokens live in `app/assets/css/main.css` (`@import "tailwindcss"`, `@theme static`, `@import "@nuxt/ui"`). Add tokens there, not in a JS config.
- Semantic type helpers: `typ-title`, `typ-subtitle`, `typ-label`, `typ-sublabel` (`app/assets/css/typography.css`).
- Two themes, dark by preference (`colorMode.preference: "dark"`, toggle in the nav). Style with `--ds-*` / `--ui-*` tokens and semantic helpers like `text-highlighted`, so both themes keep working; never write light/dark variants of a colour.
- Scoped SFC styles import Tailwind via `@reference "~/assets/css/main.css"` before `@apply` / `@variant`.

## Gotchas

- Prerender uses `crawlLinks: true` + `failOnError: true`: a broken internal link fails the build. `/api` and `/app` are excluded from crawl, sitemap, and robots.
- The site is dual-theme in practice (`ds-*` tokens cover both): style with `--ds-*` vars, never with light/dark variants of a colour.
- New icons must be added to the explicit `icon.clientBundle.icons` list in `nuxt.config.ts`; the scanner does not pick up every source.
- `package.json` pins `@unhead/vue` to 3.5.5 through `overrides`: a nested 3.4.3 under `nuxt` or `@nuxt/nitro-server` makes the server renderer fail on a missing `prepareHeadInput` export. Keep the override, and after a dependency change run `bun install --force` and check that no `node_modules/*/node_modules/@unhead` copy came back.
- `app/data/services.ts` carries the figures of the AI adoption page: `timeSaved` (minutes before/after per activity) is still a set of targets and the chart badges each row as such. Replace them with the minutes measured at the first client's week-four check, never by hand.
- OG images use the Takumi renderer (`@takumi-rs/core`): components are `app/components/og-image/*.takumi.vue`, invoked as `defineOgImage("Name.takumi", {...})`.
- Root `functions/` is listed in `.nuxtignore` so Nuxt skips it (Firebase-style functions coexist). Keep non-Nuxt code out of the app scan.
- `tools/` holds standalone Node scripts (image conversion) that are not wired to the app and are not in `package.json` deps (they need `sharp`). Do not treat `tools/*.ts` as build inputs.
- Site identity/URL/author is centralized in `app/app.meta.ts`; reuse `appMeta` instead of hardcoding.
