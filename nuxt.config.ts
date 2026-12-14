// https://nuxt.com/docs/api/configuration/nuxt-config
import { definePerson } from "nuxt-schema-org/schema";

import { appMeta } from "./app/app.meta";

export default defineNuxtConfig({
    devtools: { enabled: true },

    sitemap: {
        autoLastmod: true,
        discoverImages: true,
        exclude: ["/app/**", "/api/**", "/_nuxt/**", "/__nuxt_content/**", "/lab/**"],
        debug: false,
        xslColumns: [
            { label: "URL", width: "60%" },
            {
                label: "Images",
                width: "20%",
                select: "count(image:image)",
            },
            { label: "Last Modified", select: "sitemap:lastmod", width: "20%" },
        ],
    },
    content: {
        experimental: {
            sqliteConnector: "native",
        },
        build: {
            markdown: {
                highlight: {
                    theme: "dark-plus",
                    langs: ["js", "jsx", "json", "ts", "tsx", "vue", "css", "html", "vue", "bash", "md", "mdc", "yaml", "cpp", "c", "py"],
                },
                toc: {
                    depth: 3,
                    searchDepth: 3,
                },
                remarkPlugins: {
                    "remark-reading-time": {},
                    "remark-math": {},
                },
                rehypePlugins: { "rehype-katex": {} },
            },
        },
    },
    app: {
        head: {
            script: [
                {
                    /* Flags the document as scriptable before the body renders, so
                       the reveal masks only ever apply when something can lift
                       them. Without script, text is simply visible. */
                    innerHTML: 'document.documentElement.setAttribute("data-js","")',
                    tagPosition: "head",
                },
            ],
            meta: [
                {
                    name: "apple-mobile-web-app-title",
                    content: appMeta.name,
                },
            ],
            link: [
                { rel: "icon", type: "image/png", href: "/favicon-96x96.png", sizes: "96x96" },
                { rel: "shortcut icon", href: "/favicon.ico" },
                { rel: "apple-touch-icon", href: "/apple-touch-icon.png", sizes: "180x180" },
                { rel: "manifest", href: "/site.webmanifest" },
            ],
            /* The document language is written per route by i18n (useLocaleHead),
               so it is not pinned here. */
        },
    },
    robots: {
        disallow: ["/app/**", "/api/**", "/_nuxt/**", "/lab/**"],
    },
    site: {
        url: appMeta.url,
        name: appMeta.name,
        defaultLocale: "en",
    },
    schemaOrg: {
        identity: definePerson(appMeta.author),
    },
    router: {
        options: { scrollBehaviorType: "smooth" },
    },
    icon: {
        fetchTimeout: 8000,
        clientBundle: {
            // The default scan glob skips plain .ts files, so icons declared in
            // app/data/*.ts were never bundled. Include them.
            scan: {
                globInclude: ["**/*.{vue,jsx,tsx,md,mdc,mdx,ts}"],
            },
            // Explicit list of every icon the landing page needs, so bundling
            // never depends on the scanner.
            icons: [
                "material-symbols:arrow-outward-rounded",
                "material-symbols:south-rounded",
                "material-symbols:north-rounded",
                "material-symbols:dark-mode-rounded",
                "material-symbols:light-mode-rounded",
                "material-symbols:mail-outline-rounded",
                "material-symbols:content-copy-outline-rounded",
                "material-symbols:check-rounded",
                "material-symbols:code-rounded",
                "material-symbols:bolt-rounded",
                "material-symbols:auto-awesome-rounded",
                "material-symbols:travel-explore-rounded",
                "material-symbols:business-center-rounded",
                "material-symbols:rocket-launch-rounded",
                "material-symbols:school-rounded",
                "material-symbols:trending-up-rounded",
                "material-symbols:archive-outline-rounded",
                "material-symbols:visibility-outline-rounded",
                "material-symbols:rocket-launch-outline-rounded",
                "material-symbols:favorite-rounded",
                "mdi:github",
                "mdi:instagram",
                "mdi:linkedin",
                "ion:logo-youtube",
                "logos:paypal",
                "fluent-emoji-flat:kiwi-fruit",
                "twemoji:flag-italy",
                "logos:nuxt-icon",
                "logos:typescript-icon",
                "logos:javascript",
                "logos:vue",
                "logos:css-3",
                "logos:html-5",
                "logos:c-plusplus",
                "logos:c",
                "logos:nodejs-icon",
                "logos:python",
                "logos:firebase-icon",
                "logos:tailwindcss-icon",
                "logos:git-icon",
                "logos:markdown",
                "logos:arduino",
                "logos:bun",
                "material-symbols:groups-rounded",
                "material-symbols:schedule-rounded",
                "material-symbols:lock-rounded",
                "material-symbols:tune-rounded",
                "material-symbols:menu-book-rounded",
                "material-symbols:language-rounded",
                "material-symbols:check-circle-rounded",
                "material-symbols:playlist-add-check-rounded",
                "twemoji:flag-for-flag-united-kingdom",
            ],
            sizeLimitKb: 1024,
        },
    },
    vite: {},
    css: ["katex/dist/katex.min.css", "~/assets/css/main.css"],
    imports: {
        dirs: ["src/**/*", "composables/**/*"],
        global: true,
    },

    appConfig: {},
    runtimeConfig: {},
    routeRules: {
        "/_nuxt/**": {
            cache: {
                maxAge: 2592000,
                staleMaxAge: 31536000,
            },
        },
    },
    colorMode: {
        preference: "dark",
        fallback: "dark",
        classSuffix: "",
        disableTransition: true,
    },
    ui: {
        colorMode: true,
    },
    nitro: {
        debug: false,
        experimental: { openAPI: false },
        compressPublicAssets: { brotli: true },

        prerender: {
            crawlLinks: true,
            failOnError: true,
            ignore: ["/api", "/app"],
            routes: ["/"],
        },
    },
    ogImage: {
        defaults: {},
    },
    fonts: {
        defaults: {
            weights: [300, 400, 500, 600, 700],
        },
        families: [
            { name: "Geist", provider: "google", weights: [300, 400, 500, 600, 700], subsets: ["latin"] },
            // The display tier is monospace, so the technical face carries Medium.
            { name: "Geist Mono", provider: "google", weights: [400, 500, 600], subsets: ["latin"] },
        ],
    },
    /* English is the site's own language and keeps the URLs it already has;
       Italian lives under /it. A static build therefore holds one page per
       language instead of the default duplicated under /en as well. */
    i18n: {
        baseUrl: appMeta.url,
        strategy: "prefix_except_default",
        defaultLocale: "en",
        locales: [
            { code: "en", name: "English", language: "en", file: "en.json" },
            { code: "it", name: "Italiano", language: "it", file: "it.json" },
        ],
        /* No client-side redirect on a prerendered site: the switcher is explicit,
           and a bot never sees a route that resolves somewhere else. */
        detectBrowserLanguage: false,
    },
    modules: ["@nuxt/ui", "@vueuse/nuxt", "@pinia/nuxt", "@nuxt/content", "@nuxtjs/seo", "@nuxt/scripts", "@nuxtjs/i18n"],

    compatibilityDate: "2025-07-15",
});
