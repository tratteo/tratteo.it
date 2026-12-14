<template>
    <button class="ds-toggle" type="button" :aria-label="label" :title="label" @click="toggle">
        <span class="ds-toggle__icon ds-toggle__icon--dark">
            <u-icon name="material-symbols:dark-mode-rounded" class="size-[1.15rem]" />
        </span>
        <span class="ds-toggle__icon ds-toggle__icon--light">
            <u-icon name="material-symbols:light-mode-rounded" class="size-[1.15rem]" />
        </span>
    </button>
</template>

<script lang="ts" setup>
interface ViewTransitionDocument extends Document {
    startViewTransition?: (callback: () => void | Promise<void>) => unknown;
}

/**
 * Both icons are always rendered and CSS picks the one for the active theme,
 * because the theme is a class on <html>. No ClientOnly and no presence
 * animation means the server markup and the first client render are identical,
 * which is what removes the hydration mismatch the old version logged on every
 * page.
 */
const colorMode = useColorMode();
const prefersReduced = usePreferredReducedMotion();
const { t } = useI18n();

const isDark = computed(() => colorMode.value === "dark");
const label = computed(() => (isDark.value ? t("common.switchThemeLight") : t("common.switchThemeDark")));

function toggle() {
    const next = colorMode.value === "dark" ? "light" : "dark";
    const doc = document as ViewTransitionDocument;

    if (prefersReduced.value === "reduce" || typeof doc.startViewTransition !== "function") {
        colorMode.preference = next;
        return;
    }

    doc.startViewTransition(async () => {
        colorMode.preference = next;
        // Let Vue and the color-mode watcher commit the html class before the
        // "after" snapshot is captured.
        await nextTick();
    });
}
</script>

<style lang="css" scoped>
@reference "~/assets/css/main.css";

.ds-toggle {
    position: relative;
    display: flex;
    width: 2.25rem;
    height: 2.25rem;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    border: var(--ds-hair) solid var(--ds-line);
    border-radius: var(--ds-r-control);
    background: var(--ds-surface-1);
    color: var(--ds-text-muted);
    cursor: pointer;
    overflow: hidden;
    transition:
        background-color var(--ds-quick) var(--ds-ease-out),
        border-color var(--ds-quick) var(--ds-ease-out),
        color var(--ds-quick) var(--ds-ease-out);
}

.ds-toggle:hover {
    color: var(--ds-text);
    border-color: var(--ds-line-strong);
    background: var(--ds-surface-2);
}

/* One icon faces out of the square and the other rotates in, the same hand-off
   the rest of the site uses; the theme class alone decides which is which. */
.ds-toggle__icon {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    transition:
        opacity 0.25s var(--ds-ease),
        transform 0.35s var(--ds-ease);
}

html.dark .ds-toggle__icon--light,
html:not(.dark) .ds-toggle__icon--dark {
    opacity: 0;
    transform: rotate(80deg) scale(0.5);
}

html.dark .ds-toggle__icon--dark,
html:not(.dark) .ds-toggle__icon--light {
    opacity: 1;
    transform: rotate(0) scale(1);
}

@media (prefers-reduced-motion: reduce) {
    .ds-toggle__icon {
        transition: opacity 0.001ms;
    }
}
</style>
