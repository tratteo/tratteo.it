/**
 * Structure, ordering and the half of the content that is not language:
 * identifiers, icons, links, images. Every string that a reader sees lives in
 * `i18n/locales/*.json` and is addressed by the key stored here, so a component
 * never carries a sentence of its own.
 */

import { appMeta } from "~/app.meta";

export interface NavItem {
    labelKey: string;
    /** Locale-neutral href. Components resolve it with localePath. */
    href: string;
    /** Landing section id, when the item points at one. */
    section?: string;
    /** Route prefix the item owns outside the landing. */
    match?: string;
}

export const nav: NavItem[] = [
    { labelKey: "nav.services", href: "/services", match: "/services" },
    { labelKey: "nav.work", href: "/#work", section: "work" },
    { labelKey: "nav.about", href: "/#about", section: "about" },
    { labelKey: "nav.offScreen", href: "/#interests", section: "interests" },
    { labelKey: "nav.contact", href: "/#contact", section: "contact" },
];

/** The landing sections the pinned navigation watches. */
export const navSectionIds = nav.map((item) => item.section).filter((id): id is string => Boolean(id));

export interface HeroSlide {
    /** Message key under hero.roles. */
    key: string;
    image: string;
}

export const hero = {
    primaryHref: `mailto:${appMeta.author.email}`,
    secondaryHref: "#work",
    slides: [
        { key: "hero.roles.diving", image: "/avatar/trat_dive.webp" },
        { key: "hero.roles.climbing", image: "/avatar/trat_climb.webp" },
        { key: "hero.roles.skiing", image: "/avatar/trat_ski.webp" },
        { key: "hero.roles.hiking", image: "/avatar/trat_hike.webp" },
        { key: "hero.roles.lifting", image: "/avatar/trat_train.webp" },
    ] as HeroSlide[],
};

export interface Service {
    /** Message key under services.items. */
    id: string;
    icon: string;
    tags: string[];
    /** Where the tile leads, when the lane has its own page. */
    href?: string;
}

export const services: Service[] = [
    { id: "software", icon: "material-symbols:code-rounded", tags: ["web", "mobile", "embedded"] },
    { id: "mvp", icon: "material-symbols:bolt-rounded", tags: ["startups", "speed", "lean"] },
    { id: "ai", icon: "material-symbols:auto-awesome-rounded", tags: ["llm", "agents", "automation"] },
    { id: "seo", icon: "material-symbols:travel-explore-rounded", tags: ["seo", "aeo", "geo"] },
    { id: "consultancy", icon: "material-symbols:business-center-rounded", tags: ["strategy", "architecture", "audit"] },
    { id: "fractionalCto", icon: "material-symbols:rocket-launch-rounded", tags: ["leadership", "hiring", "roadmap"] },
    {
        id: "coaching",
        icon: "material-symbols:school-rounded",
        tags: ["training", "adoption", "teams"],
        href: "/services/ai-training",
    },
    { id: "growth", icon: "material-symbols:trending-up-rounded", tags: ["performance", "scale", "revenue"] },
];

/** The dedicated AI training path band on the landing: where it leads and the
 *  facts and phases it quotes from the service page. */
export const aiTraining = {
    href: "/services/ai-training",
    phases: ["base", "departments", "systems"],
    facts: ["weeks", "flow", "licences"],
};

export interface Stat {
    /** Message key under about.stats. */
    id: string;
    value: string;
}

export const stats: Stat[] = [
    { id: "cumLaude", value: "110/110" },
    { id: "shipped", value: "6" },
    { id: "cto", value: "CTO" },
    { id: "espresso", value: "∞" },
];

export interface Experience {
    /** Message key under about.experience.items. */
    id: string;
    org: string;
    orgHref?: string;
}

export const experience: Experience[] = [
    { id: "hybrida", org: "Hybrida", orgHref: "https://hybrida.io" },
    { id: "reviy", org: "Reviy", orgHref: "https://reviy.app?utm_source=personal_site" },
    { id: "mentally", org: "Mentally.ai" },
    { id: "leonardo", org: "Leonardo S.p.A." },
];

export interface Education {
    /** Message key under about.education.items. */
    id: string;
    school: string;
    schoolHref: string;
}

export const education: Education[] = [
    { id: "msc", school: "University of Trento", schoolHref: "https://www.unitn.it/" },
    { id: "bsc", school: "Sapienza University of Rome", schoolHref: "https://www.uniroma1.it/" },
];

export interface Interest {
    /** Message key under interests.items. */
    id: string;
    image: string;
}

export const interests: Interest[] = [
    { id: "diving", image: "/avatar/trat_dive.webp" },
    { id: "climbing", image: "/avatar/trat_climb.webp" },
    { id: "skiing", image: "/avatar/trat_ski.webp" },
    { id: "hiking", image: "/avatar/trat_hike.webp" },
    { id: "training", image: "/avatar/trat_train.webp" },
];

export const contact = {
    email: appMeta.author.email,
    primaryHref: `mailto:${appMeta.author.email}?subject=${encodeURIComponent("Let's talk")}`,
};

export const mods = {
    href: "/minecraft-mods",
    downloads: "550k+",
    modCount: 5,
};
