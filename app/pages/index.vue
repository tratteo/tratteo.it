<template>
    <div class="landing ds-page">
        <LandingHeroSection />
        <LandingMarqueeStrip />
        <LandingServicesSection />
        <LandingAiTrainingSection />
        <LandingWorkSection />
        <LandingAboutSection />
        <LandingInterestsSection />
        <LandingModsSection />
        <LandingContactSection />
    </div>
</template>

<script lang="ts" setup>
const { t } = useI18n();

useSeoMeta({
    title: t("seo.home.title"),
    description: t("seo.home.description"),
    ogTitle: t("seo.home.title"),
    ogDescription: t("seo.home.description"),
});

defineOgImage("Default.takumi", { avatarUrl: "/web-app-manifest-512x512.png" });
</script>
