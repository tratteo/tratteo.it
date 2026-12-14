/**
 * Articles have a different slug per language, so the language switch in the
 * nav cannot work out the counterpart from the route alone. The middleware
 * resolves it before anything renders: by the time the switch is drawn, the
 * pair is already on the shared state and the link points at the real
 * translation instead of the same slug under the other prefix.
 */
export default defineNuxtRouteMiddleware(async (to) => {
    const switcher = useState<Record<string, string> | null>("locale-switch-override", () => null);
    switcher.value = null;

    const match = to.path.match(/^(\/it)?\/articles\/([^/]+)$/);
    if (!match) return;

    const italian = Boolean(match[1]);
    const other = italian ? "en" : "it";

    const current = await queryCollection(italian ? "articles_it" : "articles_en")
        .path(to.path)
        .first();
    if (!current) return;

    const counterpart = await queryCollection(italian ? "articles_en" : "articles_it")
        .where("translationKey", "=", current.translationKey)
        .first();

    switcher.value = {
        ...(italian ? { it: to.path } : { en: to.path }),
        [other]: counterpart?.path ?? (italian ? "/articles" : "/it/articles"),
    };
});
