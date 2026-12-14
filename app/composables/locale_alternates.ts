import { appMeta } from "~/app.meta";

/**
 * Canonical and hreflang for the current page, one pair per locale.
 *
 * The default pairing is the route's own translation, which is right for every
 * page whose slug is the same in both languages. A page whose slug differs (an
 * article) passes the real counterpart paths, and because the entries carry the
 * same keys, the page wins over the site-wide default instead of adding a
 * second, contradictory set of links.
 *
 * The document language is not part of this: `@nuxtjs/i18n` already writes
 * `<html lang>` per route. Declaring it here as an `htmlAttrs` entry is what
 * makes unhead rewrite `<html>` while Vue is still hydrating the nav's
 * teleported menu, and the framework reports a hydration node mismatch on every
 * page, so this composable stays on links only.
 */
export const useLocaleAlternates = (paths?: () => Record<string, string> | null | undefined) => {
    const { locale, locales } = useI18n();
    const switchLocalePath = useSwitchLocalePath();
    const runtime = useRuntimeConfig();

    /* The configured default, not the active locale: the i18n instance does not
       expose the option portably across versions, and asking it for the default
       silently falls back to the current one. */
    const defaultLocale = (runtime.public.i18n as { defaultLocale?: string } | undefined)?.defaultLocale ?? "en";

    const absolute = (path: string) => new URL(path, appMeta.url).toString();

    useHead(() => {
        const explicit = paths?.();
        const codes = locales.value.map((entry) => (typeof entry === "string" ? entry : entry.code));
        const current = explicit?.[locale.value] ?? (switchLocalePath(locale.value) || "/");

        const link = [
            { key: "alt-canonical", rel: "canonical", href: absolute(current) },
            ...codes.map((code) => ({
                key: `alt-${code}`,
                rel: "alternate",
                hreflang: code,
                href: absolute(explicit?.[code] ?? (switchLocalePath(code) || "/")),
            })),
            {
                key: "alt-default",
                rel: "alternate",
                hreflang: "x-default",
                href: absolute(explicit?.[defaultLocale] ?? (switchLocalePath(defaultLocale) || "/")),
            },
        ];

        return { link };
    });
};
