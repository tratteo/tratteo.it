<template>
    <footer class="footer ds-container">
        <div class="footer__matrix ds-matrix ds-matrix--closed ds-bleed">
            <div class="footer__col">
                <span class="footer__label mono-micro">{{ $t("footer.ident") }}</span>
                <p class="footer__name">© {{ year }} {{ appMeta.author.name }}</p>
                <p class="footer__ident">{{ $t("footer.identText") }}</p>
            </div>

            <nav class="footer__col" :aria-label="$t('footer.navigation')">
                <span class="footer__label mono-micro">{{ $t("footer.navigation") }}</span>
                <NuxtLink v-for="item in nav" :key="item.href" :to="localePath(item.href)" class="footer__link">
                    <span>{{ $t(item.labelKey) }}</span>
                </NuxtLink>
            </nav>

            <div class="footer__col">
                <span class="footer__label mono-micro">{{ $t("footer.elsewhere") }}</span>
                <NuxtLink :to="localePath('/articles')" class="footer__link">
                    <span>{{ $t("nav.blog") }}</span>
                </NuxtLink>
                <NuxtLink :to="localePath('/minecraft-mods')" class="footer__link">
                    <span>{{ $t("nav.mods") }}</span>
                </NuxtLink>
            </div>

            <div class="footer__col">
                <span class="footer__label mono-micro">{{ $t("footer.coordinates") }}</span>
                <a :href="`mailto:${email}`" class="footer__link">
                    <span>{{ email }}</span>
                </a>
                <span class="contact__location mono-micro">
                    <u-icon name="twemoji:flag-italy" class="footer__flag" />
                    {{ $t("contact.location") }}
                </span>
                <a href="#" class="footer__link" @click.prevent="scrollTop">
                    <span>{{ $t("footer.backToTop") }}</span>
                </a>
            </div>
        </div>
    </footer>
</template>

<script lang="ts" setup>
import { appMeta } from "~/app.meta";
import { nav } from "~/data/landing";

const email = appMeta.author.email;
const year = new Date().getFullYear();
const prefersReduced = usePreferredReducedMotion();
const localePath = useLocalePath();

/* Works on every page: no hash to push, and no dependency on the landing's own
   top anchor. */
function scrollTop() {
    window.scrollTo({ top: 0, behavior: prefersReduced.value === "reduce" ? "auto" : "smooth" });
}
</script>

<style lang="css" scoped>
@reference "~/assets/css/main.css";

/* The footer sits inside the page frame as its last row, so the rails run past
   it and it closes the shell with its own bottom rule. Padding inside the frame
   is what gives it room to breathe. */
.footer {
    padding-block: calc(var(--ds-pad) * 2.4) calc(var(--ds-pad) * 1.8);
    border-bottom: var(--ds-hair) solid var(--ds-line);
}

/* Four quadrants sharing single hairlines, aligned to the frame rails. */
.footer__matrix {
    grid-template-columns: 1fr;
}

.footer__col {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    padding: calc(var(--ds-pad) * 1.15) var(--ds-pad);
    background: var(--ds-surface-1);
}

.footer__label {
    color: var(--ds-text-faint);
    margin-bottom: 0.2rem;
}

.footer__name {
    font-family: var(--font-heading);
    font-size: 0.8125rem;
    font-weight: 500;
    color: var(--ds-text);
}

.footer__ident {
    font-size: 0.75rem;
    line-height: 1.55;
    color: var(--ds-text-dim);
    max-width: 34ch;
}

.footer__link {
    display: inline-flex;
    gap: 0.5rem;
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    font-weight: 500;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--ds-text-muted);
    transition: color var(--ds-quick) var(--ds-ease-out);
}

.footer__link:hover {
    color: var(--ds-text);
}

.footer__flag {
    margin-right: 0.35rem;
    vertical-align: -0.1em;
}

@media (min-width: 768px) {
    .footer__matrix {
        grid-template-columns: repeat(4, 1fr);
    }
}
</style>
