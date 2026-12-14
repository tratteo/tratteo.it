<template>
    <div class="check">
        <div class="check__list">
            <div v-for="(item, i) in items" :key="item" class="check__row" :class="answers[i] !== null && 'is-answered'" role="group" :aria-label="item">
                <span class="check__legend">
                    <span class="mono-micro check__index">[{{ String(i + 1).padStart(2, "0") }}]</span>
                    <span class="check__text">{{ item }}</span>
                </span>

                <div class="check__answers">
                    <label class="check__answer" :class="answers[i] === true && 'is-on'">
                        <input v-model="answers[i]" type="radio" :name="`self-check-${i}`" :value="true" class="check__input" />
                        <span>{{ $t("service.selfCheck.yes") }}</span>
                    </label>
                    <label class="check__answer" :class="answers[i] === false && 'is-on'">
                        <input v-model="answers[i]" type="radio" :name="`self-check-${i}`" :value="false" class="check__input" />
                        <span>{{ $t("service.selfCheck.no") }}</span>
                    </label>
                </div>
            </div>
        </div>

        <div class="check__out">
            <span class="mono-micro check__label">{{ $t("service.selfCheck.progress", { answered: answered, total: items.length }) }}</span>

            <div class="check__bar" aria-hidden="true">
                <span v-for="(value, i) in answers" :key="i" class="check__tick" :class="value !== null && 'is-on'" />
            </div>

            <p class="check__verdict">{{ complete ? verdict.text : $t("service.selfCheck.pending") }}</p>

            <DsButton v-if="complete" :to="mailto" icon="material-symbols:arrow-outward-rounded">{{ verdict.cta }}</DsButton>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { appMeta } from "~/app.meta";

/**
 * Five yes/no questions, not five claims to interpret: a person who has never
 * opened the tool can still answer "did more than one person use it last week".
 * Nothing is technical, and each answer is a visible choice rather than a
 * checkbox whose meaning has to be guessed.
 *
 * Everything starts unanswered, so the server and the client render the same
 * markup.
 */
const { t } = useI18n();

const items = useLocaleList("service.selfCheck.items");
const verdicts = useLocaleRecords<{ range: string; text: string; cta: string }>("service.selfCheck.verdicts");

const answers = ref<(boolean | null)[]>([]);

watch(
    items,
    (value) => {
        answers.value = value.map(() => null);
    },
    { immediate: true },
);

const answered = computed(() => answers.value.filter((value) => value !== null).length);
const complete = computed(() => items.value.length > 0 && answered.value === items.value.length);
const score = computed(() => answers.value.filter((value) => value === true).length);

const verdict = computed(() => verdicts.value[score.value <= 1 ? 0 : score.value <= 3 ? 1 : 2] ?? { range: "", text: "", cta: "" });

const mailto = computed(() => {
    const lines = items.value.map((item, i) => `${answers.value[i] ? "sì" : "no"} · ${item}`);
    const subject = t("service.selfCheck.mailSubject");
    const body = [t("service.selfCheck.progress", { answered: answered.value, total: items.value.length }), "", ...lines].join("\n");

    return `mailto:${appMeta.author.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});
</script>

<style lang="css" scoped>
@reference "~/assets/css/main.css";

.check {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--ds-pad);
}

.check__list {
    display: flex;
    flex-direction: column;
}

/* One question per row: the text on the left, the two answers on the right,
   where the hand already goes. */
.check__row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem 1.5rem;
    padding: 0.9rem 0;
    border-bottom: var(--ds-hair) solid var(--ds-line);
}

.check__row:first-child {
    border-top: var(--ds-hair) solid var(--ds-line);
}

.check__legend {
    display: flex;
    align-items: baseline;
    gap: 0.7rem;
    flex: 1 1 18rem;
    min-width: 0;
}

.check__index {
    flex-shrink: 0;
    color: var(--ds-text-faint);
}

.check__text {
    font-size: 0.9375rem;
    line-height: 1.5;
    color: var(--ds-text);
}

.check__answers {
    display: flex;
    flex-shrink: 0;
    gap: var(--ds-hair);
    padding: var(--ds-hair);
    background: var(--ds-line-strong);
}

/* A radio drawn as a segmented control: the chosen answer is filled, so a
   glance at the column tells how far the check is. */
.check__answer {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 3.5rem;
    padding: 0.4rem 0.9rem;
    background: var(--ds-surface-2);
    font-family: var(--font-heading);
    font-size: 0.8125rem;
    font-weight: 500;
    color: var(--ds-text-dim);
    cursor: pointer;
    transition:
        background-color var(--ds-quick) var(--ds-ease-out),
        color var(--ds-quick) var(--ds-ease-out);
}

.check__answer:hover {
    background: var(--ds-surface-3);
    color: var(--ds-text);
}

.check__answer.is-on {
    background: var(--ds-text);
    color: var(--ds-on-invert);
}

/* The control is the label; the input stays in the label's flow at zero size,
   so the whole segment is the hit area and no stray pixel sits elsewhere. */
.check__input {
    width: 0;
    height: 0;
    margin: 0;
    opacity: 0;
    pointer-events: none;
}

.check__answer:focus-within {
    outline: 2px solid var(--ds-text);
    outline-offset: 1px;
}

.check__out {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    gap: 0.9rem;
    padding: var(--ds-pad);
    background: var(--ds-surface-1);
}

.check__label {
    color: var(--ds-text-faint);
}

.check__bar {
    display: flex;
    gap: var(--ds-hair);
    width: 100%;
}

.check__tick {
    flex: 1;
    height: 0.35rem;
    background: var(--ds-line-strong);
    transition: background-color var(--ds-quick) var(--ds-ease-out);
}

.check__tick.is-on {
    background: var(--ds-text);
}

.check__verdict {
    font-size: 0.875rem;
    line-height: 1.6;
    color: var(--ds-text);
}

@media (min-width: 900px) {
    .check {
        grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
        gap: calc(var(--ds-pad) * 1.6);
    }
}
</style>
