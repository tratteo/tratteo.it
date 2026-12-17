<template>
    <div class="hub ds-page">
        <section class="ds-container">
            <div class="hub__grid ds-matrix ds-bleed">
                <div class="ds-head-row">
                    <DsSectionHead
                        as="h1"
                        index="01"
                        :eyebrow="$t('service.hub.eyebrow')"
                        :title="titleLines"
                        :lead="$t('service.hub.lead')"
                    />
                </div>

                <!-- The lane with its own page is the link; the others describe the
                     work and stay still, so the hub never promises a page it lacks.
                     NuxtLink is imported because a dynamic component only resolves
                     registered components. -->
                <component
                    :is="service.href ? NuxtLink : 'div'"
                    v-for="(service, i) in services"
                    :key="service.id"
                    :to="service.href ? localePath(service.href) : undefined"
                    class="ds-cell hub__cell"
                    :class="service.href && 'ds-cell--interactive'"
                >
                    <div class="hub__top">
                        <span class="hub__index mono-micro">[{{ String(i + 1).padStart(2, "0") }}]</span>
                        <span class="hub__icon">
                            <u-icon :name="service.icon" class="size-[1.15rem]" />
                        </span>
                        <span v-if="service.href" class="hub__open mono-micro">
                            {{ $t("service.hub.open") }}
                            <u-icon name="material-symbols:arrow-outward-rounded" class="size-3" />
                        </span>
                    </div>

                    <h2 class="hub__title">{{ $t(`services.items.${service.id}.title`) }}</h2>
                    <p class="hub__desc">{{ $t(`services.items.${service.id}.description`) }}</p>

                    <div class="hub__tags">
                        <span v-for="tag in service.tags" :key="tag" class="hub__tag mono-micro">{{ tag }}</span>
                    </div>
                </component>

                <div class="hub__flow">
                    <span class="mono-micro hub__flow-label">{{ $t("service.hub.stepsLabel") }}</span>

                    <ol class="hub__steps">
                        <li v-for="(step, i) in steps" :key="step.title" class="hub__step">
                            <span class="mono-micro hub__step-index">[{{ String(i + 1).padStart(2, "0") }}]</span>
                            <span class="hub__step-title">{{ step.title }}</span>
                            <p class="hub__step-body">{{ step.body }}</p>
                        </li>
                    </ol>

                    <p class="hub__closing">{{ $t("service.hub.closing") }}</p>

                    <DsButton :to="`mailto:${email}`" icon="material-symbols:arrow-outward-rounded">{{ $t("service.hub.cta") }}</DsButton>
                </div>
            </div>
        </section>
    </div>
</template>

<script lang="ts" setup>
import NuxtLink from "#app/components/nuxt-link";

import { services } from "~/data/landing";
import { appMeta } from "~/app.meta";

const { t } = useI18n();
const localePath = useLocalePath();
const email = appMeta.author.email;
const titleLines = useLocaleList("service.hub.title");
const steps = useLocaleRecords<{ title: string; body: string }>("service.hub.steps");

useSeoMeta({
    title: t("seo.services.title"),
    description: t("seo.services.description"),
});

defineOgImage("Default.takumi", {
    title: `${t("service.hub.title.0")}\n${t("service.hub.title.1")}`,
    subtitle: t("seo.services.description"),
    eyebrow: `${appMeta.author.name} · ${t("service.hub.eyebrow")}`,
    status: t("service.hub.eyebrow"),
    footer: ["Software", "AI", "SEO", t("nav.cta")],
});

useSchemaOrg([
    defineBreadcrumb({
        itemListElement: [
            { name: "Home", item: localePath("/") },
            { name: t("service.breadcrumb.services") },
        ],
    }),
]);
</script>

<style lang="css" scoped>
@reference "~/assets/css/main.css";

.hub__grid {
    grid-template-columns: 1fr;
}

.hub__cell {
    display: flex;
    flex-direction: column;
    gap: 0.7rem;
    padding: var(--ds-pad);
    color: inherit;
}

.hub__top {
    display: flex;
    align-items: center;
    gap: 0.7rem;
}

.hub__index {
    color: var(--ds-text-faint);
}

.hub__icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2.25rem;
    height: 2.25rem;
    border: var(--ds-hair) solid var(--ds-line);
    border-radius: var(--ds-r-control);
    background: var(--ds-surface-1);
    color: var(--ds-text);
}

.hub__open {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    margin-left: auto;
    color: var(--ds-text);
}

.hub__title {
    margin-top: 0.3rem;
    font-family: var(--font-heading);
    font-size: 1.05rem;
    font-weight: 500;
    letter-spacing: -0.02em;
    color: var(--ds-text);
}

.hub__desc {
    flex: 1;
    font-size: 0.875rem;
    line-height: 1.6;
    color: var(--ds-text-muted);
}

.hub__tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.15rem 0;
    padding-top: 0.35rem;
}

.hub__tag {
    color: var(--ds-text-muted);
}

.hub__tag + .hub__tag::before {
    content: "·";
    padding-inline: 0.35rem;
    color: var(--ds-text-faint);
}

.hub__flow {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 1.1rem;
    padding: calc(var(--ds-pad) * 1.6) var(--ds-pad);
    background: var(--ds-surface-1);
    grid-column: 1 / -1;
}

.hub__flow-label {
    color: var(--ds-text-faint);
}

/* Three steps on one rail, so the way the work runs is readable before the
   eight lanes above it are understood. */
.hub__steps {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--ds-hair);
    width: 100%;
}

.hub__step {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    padding: 0.9rem 0;
    border-top: var(--ds-hair) solid var(--ds-line);
}

.hub__step-index {
    color: var(--ds-text-faint);
}

.hub__step-title {
    font-family: var(--font-heading);
    font-size: 0.9375rem;
    font-weight: 500;
    letter-spacing: -0.015em;
    color: var(--ds-text);
}

.hub__step-body {
    max-width: 42ch;
    font-size: 0.8125rem;
    line-height: 1.6;
    color: var(--ds-text-muted);
}

.hub__closing {
    max-width: 62ch;
    font-size: 0.8125rem;
    line-height: 1.6;
    color: var(--ds-text-dim);
}

@media (min-width: 768px) {
    .hub__steps {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: calc(var(--ds-pad) * 1.4);
    }
}

@media (min-width: 640px) {
    .hub__grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

@media (min-width: 1024px) {
    .hub__grid {
        grid-template-columns: repeat(4, minmax(0, 1fr));
    }
}
</style>
