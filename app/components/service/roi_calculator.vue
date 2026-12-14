<template>
    <div class="calc">
        <div class="calc__controls">
            <label v-for="field in fields" :key="field.key" class="calc__field">
                <span class="calc__label-row">
                    <span class="calc__label">{{ $t(field.labelKey) }}</span>
                    <span class="calc__read mono-micro">{{ field.display }} {{ $t(field.unitKey) }}</span>
                </span>

                <input
                    v-model.number="field.model.value"
                    class="calc__range"
                    type="range"
                    :min="field.min"
                    :max="field.max"
                    :step="field.step"
                    :aria-label="$t(field.labelKey)"
                    :aria-valuetext="`${field.display} ${$t(field.unitKey)}`"
                />

                <span class="calc__scale mono-micro" aria-hidden="true">
                    <span>{{ field.min }} {{ $t(field.unitKey) }}</span>
                    <span>{{ field.max }} {{ $t(field.unitKey) }}</span>
                </span>
            </label>

            <DsButton variant="quiet" size="sm" icon="material-symbols:tune-rounded" glyph="none" @click="reset">{{ $t("service.calculator.reset") }}</DsButton>
        </div>

        <div class="calc__out">
            <div class="calc__result">
                <span class="mono-micro calc__result-label">{{ $t("service.calculator.outputs.week") }}</span>
                <span class="calc__result-value">{{ format(hoursWeek) }}</span>
            </div>

            <div class="calc__result">
                <span class="mono-micro calc__result-label">{{ $t("service.calculator.outputs.year") }}</span>
                <span class="calc__result-value">{{ format(hoursYear) }}</span>
            </div>

            <div class="calc__result calc__result--wide">
                <span class="mono-micro calc__result-label">{{ $t("service.calculator.outputs.value") }}</span>
                <span class="calc__result-value calc__result-value--money">{{ money(valueYear) }}</span>
            </div>

            <div class="calc__result calc__result--wide">
                <span class="mono-micro calc__result-label">{{ $t("service.calculator.outputs.weeks") }}</span>
                <span class="calc__result-value">{{ format(weeks) }}</span>
            </div>

            <p class="calc__note">{{ $t("service.calculator.disclaimer") }}</p>

            <div class="calc__action">
                <DsButton :to="mailto" icon="material-symbols:arrow-outward-rounded">{{ $t("service.calculator.cta") }}</DsButton>
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { appMeta } from "~/app.meta";

/**
 * Four sliders, four readings. The arithmetic is deliberately plain: the block
 * is there to make an order of magnitude feel concrete, not to promise a
 * measured saving. Nothing is sent anywhere; the CTA carries the numbers into
 * the email body so the reply can start from them.
 */
const { t, locale } = useI18n();

const DEFAULTS = { people: 12, hours: 3, hourly: 35, gain: 35 };

const people = ref(DEFAULTS.people);
const hours = ref(DEFAULTS.hours);
const hourly = ref(DEFAULTS.hourly);
const gain = ref(DEFAULTS.gain);

const format = (value: number) => new Intl.NumberFormat(locale.value, { maximumFractionDigits: 1 }).format(Math.round(value * 10) / 10);
const money = (value: number) => new Intl.NumberFormat(locale.value, { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(value);

const hoursWeek = computed(() => (people.value * hours.value * gain.value) / 100);
const hoursYear = computed(() => hoursWeek.value * 46);
const valueYear = computed(() => hoursYear.value * hourly.value);
const weeks = computed(() => hoursYear.value / 40);

const fields = computed(() => [
    {
        key: "people",
        labelKey: "service.calculator.people",
        unitKey: "service.calculator.units.people",
        model: people,
        min: 5,
        max: 200,
        step: 1,
        display: format(people.value),
    },
    {
        key: "hours",
        labelKey: "service.calculator.hours",
        unitKey: "service.calculator.units.hours",
        model: hours,
        min: 0.5,
        max: 10,
        step: 0.5,
        display: format(hours.value),
    },
    {
        key: "hourly",
        labelKey: "service.calculator.hourly",
        unitKey: "service.calculator.units.hourly",
        model: hourly,
        min: 20,
        max: 100,
        step: 5,
        display: format(hourly.value),
    },
    {
        key: "gain",
        labelKey: "service.calculator.gain",
        unitKey: "service.calculator.units.gain",
        model: gain,
        min: 10,
        max: 70,
        step: 5,
        display: format(gain.value),
    },
]);

const mailto = computed(() => {
    const subject = t("service.calculator.mailSubject");
    const body = t("service.calculator.mailBody", {
        people: people.value,
        hours: format(hours.value),
        hourly: hourly.value,
        gain: gain.value,
        week: format(hoursWeek.value),
        year: format(hoursYear.value),
    });

    return `mailto:${appMeta.author.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

function reset() {
    people.value = DEFAULTS.people;
    hours.value = DEFAULTS.hours;
    hourly.value = DEFAULTS.hourly;
    gain.value = DEFAULTS.gain;
}
</script>

<style lang="css" scoped>
@reference "~/assets/css/main.css";

.calc {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--ds-pad);
}

.calc__controls {
    display: flex;
    flex-direction: column;
    gap: 1.4rem;
}

.calc__field {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
}

.calc__label-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.75rem;
}

.calc__label {
    font-size: 0.8125rem;
    line-height: 1.4;
    color: var(--ds-text-muted);
}

.calc__read {
    flex-shrink: 0;
    padding: 0.15rem 0.4rem;
    border: var(--ds-hair) solid var(--ds-line-strong);
    border-radius: var(--ds-r-control);
    color: var(--ds-text);
}

/* A square thumb on a hairline track: a slider built from the same parts as
   every other control on the site, not the browser's default. */
.calc__range {
    width: 100%;
    height: 1.5rem;
    margin: 0;
    background: transparent;
    cursor: ew-resize;
    -webkit-appearance: none;
    appearance: none;
}

.calc__range::-webkit-slider-runnable-track {
    height: var(--ds-hair);
    background: var(--ds-line-strong);
}

.calc__range::-moz-range-track {
    height: var(--ds-hair);
    background: var(--ds-line-strong);
}

.calc__range::-webkit-slider-thumb {
    width: 0.6rem;
    height: 1.15rem;
    margin-top: calc((var(--ds-hair) - 1.15rem) / 2);
    border: var(--ds-hair) solid var(--ds-text);
    border-radius: 0;
    background: var(--ds-canvas);
    -webkit-appearance: none;
    appearance: none;
    transition: background-color var(--ds-quick) var(--ds-ease-out);
}

.calc__range::-moz-range-thumb {
    width: 0.6rem;
    height: 1.15rem;
    border: var(--ds-hair) solid var(--ds-text);
    border-radius: 0;
    background: var(--ds-canvas);
}

.calc__range:hover::-webkit-slider-thumb,
.calc__range:focus-visible::-webkit-slider-thumb {
    background: var(--ds-text);
}

.calc__range:focus-visible {
    outline: 2px solid var(--ds-text);
    outline-offset: 4px;
}

.calc__scale {
    display: flex;
    justify-content: space-between;
    color: var(--ds-text-faint);
}

.calc__out {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--ds-hair);
    padding: var(--ds-hair);
    background: var(--ds-line);
    align-content: start;
}

.calc__result {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    padding: var(--ds-pad);
    background: var(--ds-canvas);
}

.calc__result--wide {
    grid-column: 1 / -1;
}

.calc__result-label {
    color: var(--ds-text-faint);
}

.calc__result-value {
    font-family: var(--font-heading);
    font-size: clamp(1.5rem, 3.2vw, 2.25rem);
    font-weight: 500;
    letter-spacing: -0.04em;
    line-height: 1;
    color: var(--ds-text);
}

.calc__result-value--money {
    font-size: clamp(1.75rem, 4vw, 2.75rem);
}

.calc__note {
    grid-column: 1 / -1;
    padding: var(--ds-pad);
    background: var(--ds-canvas);
    font-size: 0.75rem;
    line-height: 1.6;
    color: var(--ds-text-dim);
}

.calc__action {
    grid-column: 1 / -1;
    padding: var(--ds-pad);
    background: var(--ds-canvas);
}

.calc__action .ds-btn {
    justify-self: start;
}

@media (min-width: 900px) {
    .calc {
        grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
        gap: calc(var(--ds-pad) * 1.6);
    }
}
</style>
