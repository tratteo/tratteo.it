<template>
    <div class="ai ds-page">
        <!-- 01 · hero -->
        <section class="ds-container">
            <div class="ai__grid ds-matrix ds-bleed">
                <div class="ds-head-row ai__hero">
                    <div class="ai__meta">
                        <DsBadge tone="ok" :label="$t('service.hero.availability')" />
                        <span class="ai__rule" aria-hidden="true" />
                        <span class="eyebrow">{{ $t("service.hero.eyebrow") }}</span>
                    </div>

                    <h1 class="display-2xl ai__title">
                        <span v-for="line in titleLines" :key="line" class="ai__line">{{ line }}</span>
                    </h1>

                    <p class="lead ai__lead">{{ $t("service.hero.lead") }}</p>

                    <div class="ai__actions">
                        <DsButton :to="`mailto:${email}`" icon="material-symbols:arrow-outward-rounded">{{ $t("service.hero.primaryCta") }}</DsButton>
                        <DsButton variant="ghost" to="#method" icon="material-symbols:south-rounded" glyph="down">{{ $t("service.hero.secondaryCta") }}</DsButton>
                    </div>
                </div>

                <!-- The path at a glance: what a buyer wants before reading three
                     phases of prose. It also keeps the hero from reading as a
                     single left-aligned column on a wide screen. -->
                <aside class="ai__path">
                    <span class="mono-micro ai__path-label">{{ $t("service.hero.pathLabel") }}</span>
                    <NuxtLink v-for="id in phases" :key="id" :to="{ hash: '#method' }" class="ai__path-row">
                        <span class="mono-micro ai__path-index">{{ $t(`service.method.phases.${id}.index`) }}</span>
                        <span class="ai__path-text">
                            <span class="mono-micro ai__path-tag">{{ $t(`service.method.phases.${id}.tag`) }}</span>
                            <span class="ai__path-title">{{ $t(`service.method.phases.${id}.title`) }}</span>
                        </span>
                        <u-icon name="material-symbols:south-rounded" class="size-3.5 ai__path-glyph" />
                    </NuxtLink>

                    <dl class="ai__specs">
                        <div v-for="spec in heroSpecs" :key="spec.label" class="ai__spec">
                            <dt class="mono-micro ai__spec-label">{{ spec.label }}</dt>
                            <dd class="ai__spec-value">{{ spec.value }}</dd>
                        </div>
                    </dl>

                    <span class="mono-micro ai__path-foot">{{ $t("service.hero.pathFoot") }}</span>
                </aside>

                <div v-for="(stat, i) in heroStats" :key="i" class="ai__stat">
                    <span class="ai__stat-value">{{ stat.value }}</span>
                    <span class="mono-micro ai__stat-label">{{ stat.label }}</span>
                </div>
            </div>
        </section>

        <!-- 02 · the problem -->
        <section class="ds-container">
            <div class="ai__grid ds-matrix ds-bleed">
                <DsSectionHead
                    class="ds-head-row"
                    index="02"
                    :eyebrow="$t('service.problem.eyebrow')"
                    :title="problemTitle"
                    :lead="$t('service.problem.lead')"
                />

                <article v-for="id in problems" :key="id" class="ds-cell ai__cell">
                    <h3 class="ai__cell-title">{{ $t(`service.problem.items.${id}.title`) }}</h3>
                    <p class="ai__cell-body">{{ $t(`service.problem.items.${id}.body`) }}</p>
                </article>

                <!-- Empty slot on the two-column layout: without it the matrix
                     paint shows through as a grey block. -->
                <span class="ds-cell ds-cell--void ai__void ai__void--sm" aria-hidden="true" />

                <p class="ai__band-note">{{ $t("service.problem.closing") }}</p>
            </div>
        </section>

        <!-- 03 · the self-check: the buyer's own question, answered by them -->
        <section class="ds-container">
            <div class="ai__grid ds-matrix ds-bleed">
                <DsSectionHead
                    class="ds-head-row"
                    index="03"
                    :eyebrow="$t('service.selfCheck.eyebrow')"
                    :title="$t('service.selfCheck.title')"
                    :lead="$t('service.selfCheck.lead')"
                />

                <div class="ds-cell ai__check">
                    <ServiceSelfCheck />
                </div>
            </div>
        </section>

        <!-- 04 · the method -->
        <section class="ds-container">
            <div id="method" class="ai__grid ds-matrix ds-bleed">
                <DsSectionHead
                    class="ds-head-row"
                    index="04"
                    :eyebrow="$t('service.method.eyebrow')"
                    :title="methodTitle"
                    :lead="$t('service.method.lead')"
                />

                <article v-for="id in phases" :key="id" class="ds-cell ai__phase">
                    <div class="ai__phase-top">
                        <span class="mono-micro ai__phase-index">{{ $t(`service.method.phases.${id}.index`) }}</span>
                        <span class="eyebrow">{{ $t(`service.method.phases.${id}.tag`) }}</span>
                    </div>

                    <h3 class="ai__cell-title">{{ $t(`service.method.phases.${id}.title`) }}</h3>
                    <p class="ai__phase-objective">{{ $t(`service.method.phases.${id}.objective`) }}</p>
                    <p class="ai__cell-body">{{ $t(`service.method.phases.${id}.body`) }}</p>
                </article>

                <span class="ds-cell ds-cell--void ai__void ai__void--sm" aria-hidden="true" />

                <!-- The four weeks as a rail: the schedule is the part a buyer
                     scans first, and it reads in one line instead of a table. -->
                <div class="ds-cell ai__weeks">
                    <span class="mono-micro ai__weeks-label">{{ $t("service.method.weeksLabel") }}</span>
                    <div class="ai__weeks-grid">
                        <div v-for="week in weeks" :key="week.index" class="ai__week">
                            <span class="mono-micro ai__week-index">{{ week.index }}</span>
                            <span class="ai__week-title">{{ week.title }}</span>
                        </div>
                    </div>
                </div>

                <p class="ai__band-note">{{ $t("service.method.note") }}</p>
            </div>
        </section>

        <!-- 05 · what stays -->
        <section class="ds-container">
            <div class="ai__grid ai__grid--3 ds-matrix ds-bleed">
                <DsSectionHead
                    class="ds-head-row"
                    index="05"
                    :eyebrow="$t('service.deliverables.eyebrow')"
                    :title="deliverablesTitle"
                    :lead="$t('service.deliverables.lead')"
                />

                <article v-for="id in deliverables" :key="id" class="ds-cell ai__cell">
                    <h3 class="ai__cell-title">{{ $t(`service.deliverables.items.${id}.title`) }}</h3>
                    <p class="ai__cell-body">{{ $t(`service.deliverables.items.${id}.body`) }}</p>
                </article>

                <span class="ds-cell ds-cell--void ai__void ai__void--all" aria-hidden="true" />
            </div>
        </section>

        <!-- 06 · evidence -->
        <section class="ds-container">
            <div class="ai__grid ds-matrix ds-bleed">
                <DsSectionHead
                    class="ds-head-row"
                    index="06"
                    :eyebrow="$t('service.proof.eyebrow')"
                    :title="proofTitle"
                    :lead="$t('service.proof.lead')"
                />

                <div class="ds-cell ai__proof">
                    <DsDeltaChart :rows="timeRows" :title="$t('service.proof.time.title')" :unit="$t('service.proof.unit')">
                        <p class="ai__caption">{{ $t("service.proof.time.caption") }}</p>
                    </DsDeltaChart>
                </div>
            </div>
        </section>

        <!-- 07 · calculator -->
        <section class="ds-container">
            <div class="ai__grid ds-matrix ds-bleed">
                <DsSectionHead
                    class="ds-head-row"
                    index="07"
                    :eyebrow="$t('service.calculator.eyebrow')"
                    :title="$t('service.calculator.title')"
                    :lead="$t('service.calculator.lead')"
                />

                <div class="ds-cell ai__calc">
                    <ServiceRoiCalculator />
                </div>
            </div>
        </section>

        <!-- 08 · clients -->
        <section class="ds-container">
            <div class="ai__grid ds-matrix ds-bleed">
                <DsSectionHead
                    class="ds-head-row"
                    index="08"
                    :eyebrow="$t('service.clients.eyebrow')"
                    :title="$t('service.clients.title')"
                    :lead="$t('service.clients.lead')"
                />

                <!-- A wall, not a gallery: the marks sit on the page with no frame,
                     no box and no caption competing with the logo itself. -->
                <div class="ai__clients">
                    <span v-for="client in clients" :key="client.id" class="ai__logo">
                        <img v-if="client.logo" :src="client.logo" :alt="client.name" :title="client.name" class="ai__logo-img" loading="lazy" />
                        <template v-else-if="client.logoDark || client.logoLight">
                            <img v-if="client.logoLight" :src="client.logoLight" :alt="client.name" :title="client.name" class="ai__logo-img light-only" loading="lazy" />
                            <img v-if="client.logoDark" :src="client.logoDark" :alt="client.name" :title="client.name" class="ai__logo-img dark-only" loading="lazy" />
                        </template>
                        <span v-if="!client.logo || client.lockup" class="ai__logo-word">{{ client.name }}</span>
                    </span>
                </div>

                <p class="ai__band-note">{{ $t("service.clients.note") }}</p>
            </div>
        </section>

        <!-- 09 · questions -->
        <section class="ds-container">
            <div class="ai__grid ds-matrix ds-bleed">
                <DsSectionHead
                    class="ds-head-row"
                    index="09"
                    :eyebrow="$t('service.faq.eyebrow')"
                    :title="faqTitle"
                />

                <details v-for="(item, i) in faqs" :key="item.question" class="ds-cell ai__faq">
                    <summary class="ai__faq-summary">
                        <span class="mono-micro ai__faq-index">[{{ String(i + 1).padStart(2, "0") }}]</span>
                        <span class="ai__faq-question">{{ item.question }}</span>
                        <span class="ai__faq-mark" aria-hidden="true" />
                    </summary>
                    <p class="ai__faq-answer">{{ item.answer }}</p>
                </details>
            </div>
        </section>

        <!-- 10 · one step -->
        <section class="ds-container">
            <div class="ai__grid ds-matrix ds-matrix--closed ds-bleed">
                <div class="ds-head-row ai__cta">
                    <span class="eyebrow">{{ $t("service.cta.eyebrow") }}</span>
                    <h2 class="display-xl ai__cta-title">
                        <span v-for="line in ctaTitle" :key="line" class="ai__line">{{ line }}</span>
                    </h2>
                    <p class="lead ai__cta-lead">{{ $t("service.cta.lead") }}</p>

                    <div class="ai__actions">
                        <DsMagnetic :strength="0.18" :max="12">
                            <DsButton :to="mailto" icon="material-symbols:arrow-outward-rounded">{{ $t("service.cta.button") }}</DsButton>
                        </DsMagnetic>
                        <DsCopyField :value="email" />
                    </div>

                    <span class="mono-micro ai__cta-note">
                        <u-icon name="twemoji:flag-italy" class="size-3.5" />
                        {{ $t("service.cta.note") }}
                    </span>
                </div>
            </div>
        </section>
    </div>
</template>

<script lang="ts" setup>
import { appMeta } from "~/app.meta";
import { clients, deliverables, phases, problems, timeSaved } from "~/data/services";
import type { DeltaRow } from "~/data/services";

const { t } = useI18n();
const localePath = useLocalePath();
const email = appMeta.author.email;

const titleLines = useLocaleList("service.hero.title");
const problemTitle = useLocaleList("service.problem.title");
const methodTitle = useLocaleList("service.method.title");
const deliverablesTitle = useLocaleList("service.deliverables.title");
const proofTitle = useLocaleList("service.proof.title");
const faqTitle = useLocaleList("service.faq.title");
const ctaTitle = useLocaleList("service.cta.title");

const heroStats = useLocaleRecords<{ value: string; label: string }>("service.hero.stats");
const heroSpecs = useLocaleRecords<{ label: string; value: string }>("service.hero.specs");
const weeks = useLocaleRecords<{ index: string; title: string }>("service.method.weeks");
const faqs = useLocaleRecords<{ question: string; answer: string }>("service.faq.items");

const timeRows = computed<DeltaRow[]>(() =>
    timeSaved.rows.map((row) => ({
        id: row.id,
        label: t(`service.proof.activities.${row.id}`),
        before: row.before,
        after: row.after,
        badge: t(`service.proof.basis.${row.basis}`),
    })),
);

const mailto = `mailto:${email}?subject=${encodeURIComponent(t("service.calculator.mailSubject"))}`;

useSeoMeta({
    title: t("seo.serviceAi.title"),
    description: t("seo.serviceAi.description"),
    ogTitle: t("seo.serviceAi.title"),
    ogDescription: t("seo.serviceAi.description"),
});

defineOgImage("Default.takumi", {
    title: `${t("service.hero.title.0")}\n${t("service.hero.title.1")}`,
    subtitle: t("seo.serviceAi.description"),
    eyebrow: `${appMeta.author.name} · ${t("service.hero.eyebrow")}`,
    status: t("service.hero.availability"),
    footer: ["4 weeks", "1 workflow per department", "tratteo.it", t("nav.cta")],
});

useSchemaOrg([
    defineBreadcrumb({
        itemListElement: [
            { name: "Home", item: localePath("/") },
            { name: t("service.breadcrumb.services"), item: localePath("/services") },
            { name: t("service.breadcrumb.service") },
        ],
    }),
    {
        "@type": "Service",
        "@id": `${appMeta.url}${localePath("/services/ai-training")}#service`,
        name: t("service.breadcrumb.service"),
        serviceType: t("service.hero.eyebrow"),
        description: t("seo.serviceAi.description"),
        provider: {
            "@type": "Person",
            name: appMeta.author.name,
            url: appMeta.author.url,
        },
        areaServed: { "@type": "Country", name: "IT" },
        availableLanguage: ["it", "en"],
    },
    {
        "@type": "FAQPage",
        mainEntity: faqs.value.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
    },
]);
</script>

<style lang="css" scoped>
@reference "~/assets/css/main.css";

.ai__grid {
    grid-template-columns: 1fr;
}

/* Filler for a grid whose last row is not full: the matrix paints its own seams
   in --ds-line, so an empty slot otherwise reads as a grey block. The fill is
   the cell surface, not the page canvas. `--sm` covers the two-column layout
   only, `--all` every layout from 640px. */
.ai__grid .ai__void {
    background: var(--ds-surface-1);
}

.ai__void {
    display: none;
}

@media (min-width: 640px) {
    .ai__void--sm,
    .ai__void--all {
        display: block;
    }
}

@media (min-width: 1024px) {
    .ai__void--sm {
        display: none;
    }
}

/* Sections that own the whole row, whatever the column count of the matrix. */
.ai__hero,
.ai__proof,
.ai__calc {
    grid-column: 1 / -1;
}

/* ---- hero ---- */
.ai__hero {
    display: flex;
    flex-direction: column;
    gap: 1.3rem;
}

/* Beside the copy from 1024px, under it on a narrow screen: the path stays an
   index, not a second headline. */
.ai__path {
    display: flex;
    flex-direction: column;
    padding: var(--ds-pad);
    background: var(--ds-surface-1);
}

.ai__path-label {
    padding-bottom: 0.75rem;
    border-bottom: var(--ds-hair) solid var(--ds-line);
    color: var(--ds-text-faint);
}

.ai__path-row {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.7rem 0;
    border-bottom: var(--ds-hair) solid var(--ds-line);
    color: inherit;
    transition: color var(--ds-quick) var(--ds-ease-out);
}

.ai__path-row:hover {
    color: var(--ds-text);
}

.ai__path-index {
    color: var(--ds-text-faint);
}

.ai__path-text {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    min-width: 0;
}

.ai__path-tag {
    color: var(--ds-text-dim);
}

.ai__path-title {
    font-family: var(--font-heading);
    font-size: 0.875rem;
    font-weight: 500;
    letter-spacing: -0.015em;
    color: var(--ds-text);
}

.ai__path-glyph {
    margin-left: auto;
    flex-shrink: 0;
    color: var(--ds-text-faint);
}

.ai__path-foot {
    padding-top: 0.7rem;
    color: var(--ds-text-faint);
    text-transform: none;
    letter-spacing: 0.02em;
    line-height: 1.5;
}

/* The buying facts, as a spec sheet: they fill the column that the copy leaves
   empty and answer the three questions that come before a call. */
.ai__specs {
    display: flex;
    flex-direction: column;
    padding-top: 1.1rem;
}

.ai__spec {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.45rem 0;
    border-bottom: var(--ds-hair) solid var(--ds-line);
}

.ai__spec-label {
    color: var(--ds-text-faint);
}

.ai__spec-value {
    font-family: var(--font-heading);
    font-size: 0.8125rem;
    font-weight: 500;
    color: var(--ds-text);
    text-align: right;
}

.ai__meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.6rem 0.9rem;
}

.ai__rule {
    flex: 1 1 2rem;
    height: var(--ds-hair);
    background: var(--ds-line);
}

.ai__title {
    margin: 0.25rem 0 0;
    max-width: 22ch;
}

.ai__line {
    display: block;
}

.ai__lead {
    max-width: 58ch;
}

.ai__actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
    margin-top: 0.4rem;
}

.ai__stat {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    padding: var(--ds-pad);
}

.ai__stat-value {
    font-family: var(--font-heading);
    font-size: clamp(1.75rem, 3vw, 2.4rem);
    font-weight: 500;
    letter-spacing: -0.04em;
    line-height: 1;
    color: var(--ds-text);
}

.ai__stat-label {
    color: var(--ds-text-dim);
    text-transform: none;
    letter-spacing: 0.02em;
    line-height: 1.45;
}

/* ---- cells ---- */
.ai__cell,
.ai__phase,
.ai__proof,
.ai__calc,
.ai__client {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    padding: var(--ds-pad);
}

.ai__cell-title {
    font-family: var(--font-heading);
    font-size: 1rem;
    font-weight: 500;
    letter-spacing: -0.015em;
    line-height: 1.3;
    color: var(--ds-text);
}

.ai__cell-body {
    font-size: 0.875rem;
    line-height: 1.65;
    color: var(--ds-text-muted);
}

.ai__band-note {
    grid-column: 1 / -1;
    padding: calc(var(--ds-pad) * 1.1) var(--ds-pad);
    background: var(--ds-surface-1);
    font-size: 0.8125rem;
    line-height: 1.6;
    color: var(--ds-text-dim);
}

/* ---- self-check ---- */
.ai__check {
    padding: var(--ds-pad);
    grid-column: 1 / -1;
}

/* ---- method ---- */
.ai__phase-top {
    display: flex;
    align-items: center;
    gap: 0.6rem;
}

.ai__phase-index {
    color: var(--ds-text-faint);
}

.ai__phase-objective {
    font-family: var(--font-heading);
    font-size: 0.875rem;
    font-weight: 500;
    letter-spacing: -0.01em;
    line-height: 1.4;
    color: var(--ds-text);
}

/* The four weeks: one rail, four points, read in a single pass. */
.ai__weeks {
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
    padding: var(--ds-pad);
    background: var(--ds-surface-1);
    grid-column: 1 / -1;
}

.ai__weeks-label {
    color: var(--ds-text-faint);
}

.ai__weeks-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--ds-hair);
}

.ai__week {
    display: flex;
    align-items: baseline;
    gap: 0.6rem;
    padding: 0.55rem 0;
    border-top: var(--ds-hair) solid var(--ds-line);
}

.ai__week-index {
    flex-shrink: 0;
    color: var(--ds-text-faint);
}

.ai__week-title {
    font-family: var(--font-heading);
    font-size: 0.8125rem;
    font-weight: 500;
    letter-spacing: -0.01em;
    color: var(--ds-text);
}

/* Four points on one rail: the schedule reads across, not down. */
@media (min-width: 768px) {
    .ai__weeks-grid {
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: calc(var(--ds-pad) * 0.9);
        padding-top: 0.2rem;
    }

    .ai__week {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.3rem;
        padding: 0.7rem 0 0;
    }
}

/* ---- proof ---- */
.ai__caption {
    font-size: 0.75rem;
    line-height: 1.6;
    color: var(--ds-text-dim);
}

/* ---- clients ---- */
/* A wall, not a gallery: no frame, no box, no caption. The marks sit on the
   page at one height, desaturated until you look at them. */
.ai__clients {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-evenly;
    gap: 1.6rem 2.4rem;
    padding: calc(var(--ds-pad) * 1.9) var(--ds-pad);
    grid-column: 1 / -1;
}

.ai__logo {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    flex-shrink: 0;
    filter: grayscale(1);
    opacity: 0.55;
    transition: opacity var(--ds-quick) var(--ds-ease-out);
}

.ai__logo:hover {
    opacity: 1;
}

.ai__logo-img {
    height: clamp(1.9rem, 3vw, 2.6rem);
    width: auto;
    max-width: 12rem;
    object-fit: contain;
}

/* The one mark that is only a symbol, plus the company whose logo is missing,
   keep their name in the site's own voice. */
.ai__logo-word {
    font-family: var(--font-heading);
    font-size: clamp(1.1rem, 1.8vw, 1.5rem);
    font-weight: 500;
    letter-spacing: -0.03em;
    color: var(--ds-text);
}

/* ---- faq ---- */
.ai__faq {
    grid-column: 1 / -1;
    padding: 0;
}

.ai__faq-summary {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: calc(var(--ds-pad) * 0.95) var(--ds-pad);
    cursor: pointer;
    list-style: none;
}

.ai__faq-summary::-webkit-details-marker {
    display: none;
}

.ai__faq-index {
    color: var(--ds-text-faint);
}

.ai__faq-question {
    font-family: var(--font-heading);
    font-size: 0.9375rem;
    font-weight: 500;
    letter-spacing: -0.015em;
    color: var(--ds-text);
    flex: 1;
    min-width: 0;
}

/* A hairline plus, turning into a minus when the answer is open. */
.ai__faq-mark {
    position: relative;
    width: 0.75rem;
    height: 0.75rem;
    flex-shrink: 0;
}

.ai__faq-mark::before,
.ai__faq-mark::after {
    content: "";
    position: absolute;
    inset: 0;
    margin: auto;
    background: var(--ds-text-muted);
    transition: transform var(--ds-quick) var(--ds-ease-out);
}

.ai__faq-mark::before {
    width: 100%;
    height: var(--ds-hair);
}

.ai__faq-mark::after {
    width: var(--ds-hair);
    height: 100%;
}

.ai__faq[open] .ai__faq-mark::after {
    transform: rotate(90deg);
}

.ai__faq-answer {
    max-width: 72ch;
    padding: 0 var(--ds-pad) calc(var(--ds-pad) * 1.1) calc(var(--ds-pad) + 2.2rem);
    font-size: 0.875rem;
    line-height: 1.7;
    color: var(--ds-text-muted);
}

/* ---- cta ---- */
.ai__cta {
    display: flex;
    flex-direction: column;
    gap: 1.1rem;
}

.ai__cta-title {
    margin: 0;
}

.ai__cta-lead {
    max-width: 54ch;
}

.ai__cta-note {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    color: var(--ds-text-dim);
    text-transform: none;
    letter-spacing: 0.02em;
}

@media (min-width: 640px) {
    .ai__grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .ai__grid--3 {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

@media (min-width: 1024px) {
    .ai__grid--3 {
        grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    .ai__grid:not(.ai__grid--3):not(.ai__grid--2) {
        grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    /* The hero copy takes two tracks, the path index the third. */
    .ai__hero {
        grid-column: 1 / span 2;
    }

    .ai__path {
        grid-column: 3;
    }
}
</style>
