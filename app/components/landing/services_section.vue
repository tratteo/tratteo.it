<template>
    <section id="services" class="services ds-container">
        <div class="services__grid ds-matrix ds-bleed">
            <DsSectionHead
                class="ds-head-row"
                index="01"
                :eyebrow="$t('services.eyebrow')"
                :title="titleLines"
                :lead="$t('services.lead')"
            />

            <!-- The cell is static: only the words inside it enter. A lane with
                 its own page becomes the link, so the grid stays the map it is.
                 NuxtLink is imported, not named as a string: a dynamic
                 component only resolves registered components, and NuxtLink is
                 auto-imported per template, so the string renders a dead
                 <NuxtLink> element with no href. -->
            <DsCell
                v-for="(service, i) in services"
                :key="service.id"
                :as="service.href ? NuxtLink : 'div'"
                :to="service.href ? localePath(service.href) : undefined"
                interactive
                padding="md"
                :index="`[${String(i + 1).padStart(2, '0')}]`"
                class="services__cell"
            >
                <div class="services__icon">
                    <u-icon :name="service.icon" class="size-[1.15rem]" />
                </div>

                <div class="services__copy">
                    <h3 class="services__title">{{ $t(`services.items.${service.id}.title`) }}</h3>
                    <p class="services__desc">{{ $t(`services.items.${service.id}.description`) }}</p>
                </div>

                <div class="services__tags">
                    <span v-for="tag in service.tags" :key="tag" class="services__tag mono-micro">{{ tag }}</span>
                </div>

                <span v-if="service.href" class="services__more mono-micro">
                    {{ $t(`services.items.${service.id}.cta`) }}
                    <u-icon name="material-symbols:arrow-outward-rounded" class="size-3" />
                </span>
            </DsCell>
        </div>
    </section>
</template>

<script lang="ts" setup>
import NuxtLink from "#app/components/nuxt-link";

import { services } from "~/data/landing";

const localePath = useLocalePath();
const titleLines = useLocaleList("services.title");
</script>

<style lang="css" scoped>
@reference "~/assets/css/main.css";

.services__grid {
    grid-template-columns: 1fr;
}

.services__cell {
    display: flex;
    flex-direction: column;
    gap: 0.8rem;
}

.services__icon {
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

/* The text run takes the room, so the tag row stays on the floor of the card. */
.services__copy {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 0.8rem;
}

.services__title {
    margin-top: 0.4rem;
    font-family: var(--font-heading);
    font-size: 1.05rem;
    font-weight: 500;
    letter-spacing: -0.02em;
    color: var(--ds-text);
}

.services__desc {
    flex: 1;
    font-size: 0.875rem;
    line-height: 1.6;
    color: var(--ds-text-muted);
}

.services__tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.15rem 0;
    padding-top: 0.35rem;
}

.services__tag {
    color: var(--ds-text-muted);
}

.services__tag + .services__tag::before {
    content: "·";
    padding-inline: 0.35rem;
    color: var(--ds-text-faint);
}

/* The lane with a page says so on its floor, aligned with the tags. */
.services__more {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding-top: 0.55rem;
    color: var(--ds-text);
}

@media (min-width: 640px) {
    .services__grid {
        grid-template-columns: repeat(2, 1fr);
    }
}

@media (min-width: 1024px) {
    .services__grid {
        grid-template-columns: repeat(4, 1fr);
    }
}
</style>
