<template>
    <div class="lang" role="group" :aria-label="$t('nav.language')">
        <NuxtLink
            v-for="option in options"
            :key="option.code"
            :to="target(option.code)"
            :hreflang="option.code"
            :lang="option.code"
            :title="option.name"
            :aria-current="option.code === locale ? 'true' : undefined"
            class="lang__item mono-micro"
            :class="option.code === locale && 'is-active'"
        >
            {{ option.code }}
        </NuxtLink>
    </div>
</template>

<script lang="ts" setup>
/**
 * Two segments, one hairline: the language is a switch, not a menu, because
 * there are two of them. A page that knows its counterpart (an article, whose
 * slug differs per language) publishes it on the shared state, so the switch
 * lands on the translation instead of a 404.
 */
interface LocaleOption {
    code: string;
    name: string;
}

const { locale, locales } = useI18n();
const switchLocalePath = useSwitchLocalePath();
const override = useState<Record<string, string> | null>("locale-switch-override", () => null);

const options = computed<LocaleOption[]>(() => (locales.value as LocaleOption[]).map((entry) => ({ code: entry.code, name: entry.name })));

function target(code: string): string {
    return override.value?.[code] ?? switchLocalePath(code) ?? "/";
}
</script>

<style lang="css" scoped>
@reference "~/assets/css/main.css";

/* The same control language as the theme toggle: one frame, square segments,
   the active one filled with the inverted surface. */
.lang {
    display: inline-flex;
    flex-shrink: 0;
    overflow: hidden;
    border: var(--ds-hair) solid var(--ds-line);
    border-radius: var(--ds-r-control);
    background: var(--ds-surface-1);
}

.lang__item {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 2rem;
    height: 2.25rem;
    color: var(--ds-text-dim);
    transition:
        background-color var(--ds-quick) var(--ds-ease-out),
        color var(--ds-quick) var(--ds-ease-out);
}

.lang__item + .lang__item {
    border-left: var(--ds-hair) solid var(--ds-line);
}

.lang__item:hover {
    color: var(--ds-text);
    background: var(--ds-surface-2);
}

.lang__item.is-active {
    background: var(--ds-invert);
    color: var(--ds-on-invert);
}
</style>
