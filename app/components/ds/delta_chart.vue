<template>
    <figure ref="root" class="delta" :class="grown && 'is-grown'">
        <figcaption class="delta__head">
            <span class="delta__title ds-strong">{{ title }}</span>
        </figcaption>

        <div class="delta__rows">
            <div v-for="(row, i) in rows" :key="row.id" class="delta__row" :style="{ '--delay': `${i * 70}ms` }">
                <div class="delta__meta">
                    <span class="delta__label">{{ row.label }}</span>
                    <span v-if="row.badge" class="mono-micro delta__badge">{{ row.badge }}</span>
                    <span class="delta__values mono-micro">{{ format(row.before) }} → {{ format(row.after) }} {{ unit }}</span>
                </div>

                <div class="delta__tracks" aria-hidden="true">
                    <span class="delta__track"><span class="delta__bar delta__bar--before" :style="{ '--w': percent(row.before) }" /></span>
                    <span class="delta__track"><span class="delta__bar delta__bar--after" :style="{ '--w': percent(row.after), '--delay': `calc(${i * 70}ms + 140ms)` }" /></span>
                </div>
            </div>
        </div>

        <slot />
    </figure>
</template>

<script lang="ts" setup>
import type { DeltaRow } from "~/data/services";

/**
 * Before and after as two rails per row, the old time above the new one, so
 * the shortening is the shape of the chart rather than a number to read. The
 * rails extend once the block is in view; without JavaScript they are already
 * at their width.
 */
const props = defineProps<{ rows: DeltaRow[]; title: string; unit: string }>();

const { locale } = useI18n();

const root = useTemplateRef<HTMLElement>("root");
const grown = ref(false);

const { stop } = useIntersectionObserver(
    root,
    ([entry]) => {
        if (!entry?.isIntersecting) return;
        grown.value = true;
        stop();
    },
    { threshold: 0.25 },
);

const scale = computed(() => Math.max(1, ...props.rows.map((row) => row.before)));

const percent = (value: number) => `${Math.max(1, (value / scale.value) * 100)}%`;
const format = (value: number) => new Intl.NumberFormat(locale.value, { maximumFractionDigits: 0 }).format(value);
</script>

<style lang="css" scoped>
@reference "~/assets/css/main.css";

.delta {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.delta__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem;
}

.delta__title {
    font-size: 0.9375rem;
}

.delta__rows {
    display: flex;
    flex-direction: column;
    gap: 1.1rem;
}

.delta__row {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
}

.delta__meta {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.35rem 0.75rem;
}

.delta__label {
    font-size: 0.8125rem;
    color: var(--ds-text);
}

.delta__badge {
    padding: 0.1rem 0.35rem;
    border: var(--ds-hair) solid var(--ds-line);
    border-radius: var(--ds-r-control);
    color: var(--ds-text-faint);
}

.delta__values {
    margin-left: auto;
    color: var(--ds-text-dim);
}

.delta__tracks {
    display: flex;
    flex-direction: column;
    gap: 2px;
}

.delta__track {
    display: block;
    height: 5px;
    background: var(--ds-surface-3);
}

.delta__bar {
    display: block;
    width: var(--w, 0%);
    height: 100%;
}

.delta__bar--before {
    background: var(--ds-text-faint);
}

.delta__bar--after {
    background: var(--ds-text);
}

/* The rails start empty and extend; without script they never collapse. */
html[data-js] .delta__bar {
    width: 0;
    transition: none;
}

html[data-js] .delta.is-grown .delta__bar {
    width: var(--w, 0%);
    transition: width 0.9s var(--ds-ease);
    transition-delay: var(--delay, 0ms);
}

@media (prefers-reduced-motion: reduce) {
    html[data-js] .delta__bar,
    html[data-js] .delta.is-grown .delta__bar {
        width: var(--w, 0%);
        transition: none;
    }
}
</style>
