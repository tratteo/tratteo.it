<template>
    <section id="ai-training" class="ai-path ds-container">
        <div class="ai-path__grid ds-matrix ds-bleed">
            <DsSectionHead
                class="ds-head-row"
                index="02"
                :eyebrow="$t('aiTraining.eyebrow')"
                :title="titleLines"
                :lead="$t('aiTraining.lead')"
                title-class="max-w-[36ch]"
            />

            <!-- Instrument panel: the orb cycles the three phases of the path.
                 It repeats the phase text from the cells below, so it is
                 decorative for assistive tech. -->
            <div class="ds-cell ai-path__stage" aria-hidden="true">
                <div class="ai-path__orb">
                    <LandingAiOrb v-model:state="activeState" />
                </div>

                <div class="ai-path__panel">
                    <div class="ai-path__panel-head">
                        <span class="mono-micro ai-path__live">
                            <span class="ai-path__pip" />
                            {{ $t("aiTraining.orbLabel") }}
                        </span>
                        <span class="mono-micro ai-path__counter">[{{ counter }}/{{ phases.length }}]</span>
                    </div>

                    <div class="ai-path__readout">
                        <div
                            v-for="(phase, i) in phases"
                            :key="phase.id"
                            class="ai-path__state"
                            :class="i === activeIndex && 'is-active'"
                        >
                            <span class="eyebrow">{{ phase.tag }}</span>
                            <span class="display-md ai-path__state-title">{{ phase.title }}</span>
                            <span class="ai-path__state-body">{{ phase.objective }}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div class="ds-cell ai-path__facts">
                <dl class="ai-path__stats">
                    <div v-for="fact in facts" :key="fact.id" class="ai-path__stat">
                        <dt class="mono-micro ai-path__stat-label">{{ fact.label }}</dt>
                        <dd class="ai-path__stat-value">{{ fact.value }}</dd>
                    </div>
                </dl>

                <div class="ai-path__actions">
                    <DsButton :to="localePath(aiTraining.href)" icon="material-symbols:arrow-outward-rounded" block>
                        {{ $t("aiTraining.cta") }}
                    </DsButton>
                    <p class="mono-micro ai-path__note">{{ $t("aiTraining.note") }}</p>
                </div>
            </div>

            <article
                v-for="(phase, i) in phases"
                :key="phase.id"
                class="ds-cell ai-path__phase"
                :class="i === activeIndex && 'is-active'"
            >
                <div class="ai-path__phase-head">
                    <span class="mono-micro ai-path__phase-index">[{{ String(i + 1).padStart(2, "0") }}]</span>
                    <span class="eyebrow">{{ phase.tag }}</span>
                </div>
                <h3 class="ai-path__phase-title">{{ phase.title }}</h3>
                <p class="ai-path__phase-objective">{{ phase.objective }}</p>
            </article>

            <!-- Keeps the mesh closed in the two-column layout. -->
            <span class="ds-cell ds-cell--void ai-path__void" aria-hidden="true" />
        </div>
    </section>
</template>

<script lang="ts" setup>
import { aiTraining } from "~/data/landing";

type OrbState = "base" | "flow" | "systems";

const { t } = useI18n();
const localePath = useLocalePath();
const titleLines = useLocaleList("aiTraining.title");

/* One orb state per phase, in phase order. */
const ORB_STATES: OrbState[] = ["base", "flow", "systems"];

const activeState = ref<OrbState>("base");

const phases = computed(() =>
    aiTraining.phases.map((id) => ({
        id,
        tag: t(`aiTraining.phases.${id}.tag`),
        title: t(`aiTraining.phases.${id}.title`),
        objective: t(`aiTraining.phases.${id}.objective`),
    })),
);

const facts = computed(() =>
    aiTraining.facts.map((id) => ({
        id,
        value: t(`aiTraining.facts.${id}.value`),
        label: t(`aiTraining.facts.${id}.label`),
    })),
);

const activeIndex = computed(() => Math.max(0, ORB_STATES.indexOf(activeState.value)));
const counter = computed(() => String(activeIndex.value + 1).padStart(2, "0"));
</script>

<style lang="css" scoped>
@reference "~/assets/css/main.css";

.ai-path__grid {
    grid-template-columns: 1fr;
}

/* ---- instrument panel ---- */
.ai-path__grid .ai-path__stage {
    display: grid;
    grid-template-columns: 1fr;
    align-items: center;
    gap: 1.25rem;
    padding: var(--ds-pad);
    background: var(--ds-surface-1);
}

.ai-path__orb {
    width: min(100%, 13rem);
    margin-inline: auto;
}

.ai-path__panel {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    min-width: 0;
}

.ai-path__panel-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding-bottom: 0.7rem;
    border-bottom: var(--ds-hair) solid var(--ds-line);
}

.ai-path__live {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    color: var(--ds-text-dim);
}

/* Static status mark: the orb carries the motion, this stays still. */
.ai-path__pip {
    width: 4px;
    height: 4px;
    flex-shrink: 0;
    background: var(--ds-ok);
}

.ai-path__counter {
    color: var(--ds-text-faint);
}

/* All three readouts share one grid cell, so swapping states never shifts the
   cell height. */
.ai-path__readout {
    display: grid;
    align-items: center;
}

.ai-path__state {
    grid-area: 1 / 1;
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    opacity: 0;
    transition: opacity 420ms var(--ds-ease);
}

.ai-path__state.is-active {
    opacity: 1;
}

.ai-path__state-body {
    font-size: 0.875rem;
    line-height: 1.55;
    color: var(--ds-text-muted);
}

/* ---- facts and cta ---- */
.ai-path__facts {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 1.25rem;
    padding: var(--ds-pad);
}

.ai-path__stats {
    display: flex;
    flex-direction: column;
}

.ai-path__stat {
    display: flex;
    flex-direction: column-reverse;
    gap: 0.3rem;
    padding: 0.65rem 0;
    border-bottom: var(--ds-hair) solid var(--ds-line);
}

.ai-path__stat:first-child {
    padding-top: 0;
}

.ai-path__stat-value {
    font-family: var(--font-heading);
    font-size: clamp(1.6rem, 2.4vw, 2.1rem);
    font-weight: 500;
    letter-spacing: -0.04em;
    line-height: 1;
    color: var(--ds-text);
}

.ai-path__stat-label {
    color: var(--ds-text-dim);
    text-transform: none;
    letter-spacing: 0.02em;
    line-height: 1.45;
}

.ai-path__actions {
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
}

.ai-path__note {
    color: var(--ds-text-dim);
    text-transform: none;
    letter-spacing: 0.02em;
    line-height: 1.5;
}

/* ---- phase cells ---- */
.ai-path__phase {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
    padding: var(--ds-pad);
    transition: background-color 420ms var(--ds-ease);
}

.ai-path__grid .ai-path__phase.is-active {
    background: var(--ds-surface-3);
}

.ai-path__phase-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
}

.ai-path__phase-index {
    color: var(--ds-text-faint);
    transition: color 420ms var(--ds-ease);
}

.ai-path__phase.is-active .ai-path__phase-index {
    color: var(--ds-text);
}

.ai-path__phase-title {
    font-family: var(--font-heading);
    font-size: 0.9375rem;
    font-weight: 500;
    letter-spacing: -0.015em;
    color: var(--ds-text);
}

.ai-path__phase-objective {
    font-size: 0.8125rem;
    line-height: 1.6;
    color: var(--ds-text-muted);
}

.ai-path__void {
    display: none;
}

@media (min-width: 640px) {
    .ai-path__grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .ai-path__stage,
    .ai-path__facts {
        grid-column: 1 / -1;
    }

    .ai-path__grid .ai-path__stage {
        grid-template-columns: minmax(0, 15rem) minmax(0, 1fr);
    }

    .ai-path__grid .ai-path__orb {
        width: min(100%, 15rem);
    }

    .ai-path__void {
        display: block;
    }
}

@media (min-width: 1024px) {
    .ai-path__grid {
        grid-template-columns: repeat(3, minmax(2rem, 1fr));
    }

    .ai-path__stage {
        grid-column: 1 / span 2;
    }

    .ai-path__facts {
        grid-column: 3;
    }

    .ai-path__void {
        display: none;
    }
}
</style>
