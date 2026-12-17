<template>
    <!-- A monochrome "thinking" orb: a dot-lattice sphere inside a hairline
         instrument frame, with three motion states that follow the phases of the
         AI training path. Decorative by construction: the section lists the
         same phases as text. -->
    <div ref="root" class="orb" :class="[`orb--${activeState}`, { 'orb--paused': paused, 'orb--static': mounted && isReduced }]" aria-hidden="true">
        <svg class="orb__svg" viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false" role="presentation">
            <defs>
                <clipPath id="ai-orb-clip">
                    <circle cx="120" cy="120" r="86" />
                </clipPath>
                <pattern id="ai-orb-dots" width="9" height="9" patternUnits="userSpaceOnUse">
                    <circle class="orb__dot" cx="2.5" cy="2.5" r="1.15" />
                </pattern>
                <radialGradient id="ai-orb-fade" cx="38%" cy="32%" r="78%">
                    <stop offset="0" stop-color="#fff" stop-opacity="0.95" />
                    <stop offset="0.55" stop-color="#fff" stop-opacity="0.45" />
                    <stop offset="1" stop-color="#fff" stop-opacity="0.14" />
                </radialGradient>
                <mask id="ai-orb-mask" maskUnits="userSpaceOnUse" x="30" y="30" width="180" height="180">
                    <circle cx="120" cy="120" r="86" fill="url(#ai-orb-fade)" />
                </mask>
            </defs>

            <!-- instrument frame -->
            <circle class="orb__frame" cx="120" cy="120" r="106" />
            <g class="orb__ticks">
                <path d="M120 2v8" />
                <path d="M120 230v8" />
                <path d="M2 120h8" />
                <path d="M230 120h8" />
            </g>

            <!-- sphere surface, dot lattice and faint meridians -->
            <circle class="orb__sphere" cx="120" cy="120" r="88" />
            <rect class="orb__lattice" x="32" y="32" width="176" height="176" fill="url(#ai-orb-dots)" clip-path="url(#ai-orb-clip)" mask="url(#ai-orb-mask)" />
            <g class="orb__meridians" clip-path="url(#ai-orb-clip)">
                <ellipse cx="120" cy="120" rx="54" ry="86" />
                <ellipse cx="120" cy="120" rx="18" ry="86" />
                <ellipse cx="120" cy="120" rx="86" ry="38" />
            </g>

            <!-- Morphing scene: the same shapes carry every state. Bands are a
                 circle at r=70 whose transform and rx morph them from
                 concentric rings (base) into tilted orbits (flow) and then the
                 diamond mesh (systems); riders spin only while on an orbit and
                 the four nodes travel from the core to the mesh corners. -->
            <g class="band band--a">
                <rect class="band__shape orb__anim" x="50" y="50" width="140" height="140" rx="70" ry="70" />
                <g class="band__spin band__spin--a orb__anim">
                    <circle class="rider rider--a" cx="120" cy="50" r="4.6" />
                </g>
            </g>

            <g class="band band--b">
                <rect class="band__shape orb__anim" x="50" y="50" width="140" height="140" rx="70" ry="70" />
                <g class="band__spin band__spin--b orb__anim">
                    <circle class="rider rider--b" cx="120" cy="50" r="3.8" />
                </g>
            </g>

            <g class="band band--c">
                <rect class="band__shape orb__anim" x="50" y="50" width="140" height="140" rx="70" ry="70" />
                <g class="band__spin band__spin--c orb__anim">
                    <circle class="rider rider--c" cx="120" cy="50" r="4.2" />
                </g>
            </g>

            <circle class="node node--n orb__anim" cx="120" cy="120" r="4" />
            <circle class="node node--e orb__anim" cx="120" cy="120" r="4" />
            <circle class="node node--s orb__anim" cx="120" cy="120" r="4" />
            <circle class="node node--w orb__anim" cx="120" cy="120" r="4" />

            <!-- core: always present, a focal hub for every state -->
            <circle class="orb__anim orb__core" cx="120" cy="120" r="6" />
        </svg>
    </div>
</template>

<script lang="ts" setup>
/* The orb owns its own state clock, visibility and reduced-motion handling, so
   a parent only binds `v-model:state` (or lets it cycle on its own). Each state
   is the same handful of shapes morphed with CSS transitions (transform, rx)
   plus short CSS loops, no rAF; the interval only ticks while the orb is in
   view and the tab is visible. */
type OrbState = "base" | "flow" | "systems";

const props = withDefaults(
    defineProps<{
        /** Order in which the states cycle. */
        states?: readonly OrbState[];
        /** Milliseconds each state stays on screen. */
        interval?: number;
    }>(),
    {
        states: () => ["base", "flow", "systems"] as const,
        interval: 3800,
    },
);

const model = defineModel<OrbState>("state", { default: "base" });

const root = useTemplateRef<HTMLElement>("root");
const reducedMotion = usePreferredReducedMotion();
const isReduced = computed(() => reducedMotion.value === "reduce");

const activeState = computed<OrbState>(() => {
    const states = props.states;
    return states.includes(model.value) ? model.value : (states[0] ?? "base");
});

let timer: ReturnType<typeof setInterval> | undefined;
let observer: IntersectionObserver | undefined;
const mounted = ref(false);
const inView = ref(true);
const pageVisible = ref(true);

const paused = computed(() => !inView.value || !pageVisible.value);

function stop() {
    if (timer) {
        clearInterval(timer);
        timer = undefined;
    }
}

function start() {
    if (timer || isReduced.value || !inView.value || !pageVisible.value || props.states.length < 2) return;
    timer = setInterval(() => {
        const states = props.states;
        const current = states.indexOf(model.value);
        model.value = states[(current + 1) % states.length] ?? states[0] ?? "base";
    }, props.interval);
}

function sync() {
    if (isReduced.value || !inView.value || !pageVisible.value) {
        stop();
        return;
    }
    start();
}

function handleVisibility() {
    pageVisible.value = !document.hidden;
    sync();
}

watch(isReduced, (reduced) => {
    if (reduced) {
        stop();
        model.value = "base";
    } else {
        sync();
    }
});

onMounted(() => {
    mounted.value = true;
    pageVisible.value = !document.hidden;
    if (isReduced.value) model.value = "base";
    document.addEventListener("visibilitychange", handleVisibility);

    if (typeof IntersectionObserver !== "undefined" && root.value) {
        observer = new IntersectionObserver(
            (entries) => {
                inView.value = entries.some((entry) => entry.isIntersecting);
                sync();
            },
            { threshold: 0.2 },
        );
        observer.observe(root.value);
    }

    sync();
});

onUnmounted(() => {
    stop();
    observer?.disconnect();
    document.removeEventListener("visibilitychange", handleVisibility);
});
</script>

<style lang="css" scoped>
@reference "~/assets/css/main.css";

.orb {
    position: relative;
    width: 100%;
    max-width: 15rem;
    aspect-ratio: 1 / 1;
    color: var(--ds-text);
}

.orb__svg {
    display: block;
    width: 100%;
    height: 100%;
}

/* ---- frame and sphere ---- */
.orb__frame,
.orb__sphere,
.band__shape {
    fill: none;
}

.orb__frame {
    stroke: var(--ds-line);
    stroke-width: 1;
}

.orb__ticks path {
    stroke: var(--ds-line-strong);
    stroke-width: 1;
}

.orb__sphere {
    fill: var(--ds-surface-1);
    stroke: var(--ds-line-strong);
    stroke-width: 1;
}

.orb__dot {
    fill: var(--ds-text-muted);
    opacity: 0.7;
}

.orb__meridians ellipse {
    stroke: var(--ds-line-strong);
    stroke-width: 0.75;
    opacity: 0.4;
}

/* ---- morphing bands ----
   One persistent shape per band: a 140-unit square with rx=70 is a circle at
   r=70, then scale and rotation turn it into each state. The path length never
   changes, so a transform transition morphs geometry continuously. */
.band,
.band__shape,
.band__spin {
    transform-box: view-box;
    transform-origin: 120px 120px;
}

.band {
    transition: transform 820ms var(--ds-ease);
}

/* base · concentric rings (r = 26, 44, 62) */
.band--a {
    transform: scale(0.3714);
}

.band--b {
    transform: scale(0.6286);
}

.band--c {
    transform: scale(0.8857);
}

.band__shape {
    rx: 70px;
    ry: 70px;
    stroke: var(--ds-text-muted);
    stroke-width: 1;
    vector-effect: non-scaling-stroke;
    transition:
        rx 820ms var(--ds-ease),
        ry 820ms var(--ds-ease),
        transform 420ms var(--ds-ease),
        stroke 520ms var(--ds-ease),
        opacity 620ms var(--ds-ease);
}

.orb--base .band--a .band__shape {
    opacity: 0.65;
    animation: orb-breathe 4.8s var(--ds-ease-in-out) infinite;
}

.orb--base .band--b .band__shape {
    opacity: 0.45;
    animation: orb-breathe 4.8s var(--ds-ease-in-out) 0.8s infinite;
}

.orb--base .band--c .band__shape {
    opacity: 0.3;
    animation: orb-breathe 4.8s var(--ds-ease-in-out) 1.6s infinite;
}

/* flow · rings open into three tilted orbits */
.orb--flow .band--a {
    transform: rotate(-55deg) scale(0.486, 0.171);
}

.orb--flow .band--b {
    transform: rotate(30deg) scale(0.771, 0.286);
}

.orb--flow .band--c {
    transform: rotate(-24deg) scale(1, 0.42);
}

.orb--flow .band--a .band__shape {
    opacity: 0.45;
}

.orb--flow .band--b .band__shape {
    opacity: 0.55;
}

.orb--flow .band--c .band__shape {
    opacity: 0.65;
}

/* Riders keep their angle when not in flow, so pausing and returning never
   snaps a dot back to the top. */
.band__spin--a {
    animation: orb-spin 7.5s linear infinite;
    animation-play-state: paused;
}

.band__spin--b {
    animation: orb-spin-rev 15s linear infinite;
    animation-play-state: paused;
}

.band__spin--c {
    animation: orb-spin 11s linear infinite;
    animation-play-state: paused;
}

.orb--flow .band__spin--a,
.orb--flow .band__spin--b,
.orb--flow .band__spin--c {
    animation-play-state: running;
}

.rider {
    opacity: 0;
    transition: opacity 340ms var(--ds-ease);
}

.rider--a {
    fill: var(--ds-text-muted);
}

.rider--b {
    fill: var(--ds-text);
}

.rider--c {
    fill: var(--ds-ok);
}

.orb--flow .rider {
    opacity: 1;
}

/* systems · inner band squares into the diamond mesh, middle band becomes the
   hub ring, outer band collapses into the core; nodes travel to the corners */
.orb--systems .band--a {
    transform: rotate(45deg) scale(0.546);
}

.orb--systems .band--b {
    transform: rotate(0deg) scale(0.2);
}

.orb--systems .band--c {
    transform: rotate(0deg) scale(0.08);
}

.orb--systems .band--a .band__shape {
    rx: 0px;
    ry: 0px;
    opacity: 0.55;
}

.orb--systems .band--b .band__shape {
    opacity: 0.55;
    stroke: var(--ds-text-muted);
}

.orb--systems .band--c .band__shape {
    opacity: 0;
}

.node {
    fill: var(--ds-text);
    opacity: 0;
    transform: translate(0px, 0px);
    transition:
        transform 820ms var(--ds-ease),
        opacity 620ms var(--ds-ease);
}

.node--e {
    fill: var(--ds-ok);
}

.orb--systems .node {
    animation: orb-node 2.6s var(--ds-ease-in-out) infinite;
}

.orb--systems .node--n {
    transform: translate(0px, -54px);
}

.orb--systems .node--e {
    transform: translate(54px, 0px);
}

.orb--systems .node--s {
    transform: translate(0px, 54px);
}

.orb--systems .node--w {
    transform: translate(-54px, 0px);
}

.orb--systems .node--e {
    animation-delay: 0.65s;
}

.orb--systems .node--s {
    animation-delay: 1.3s;
}

.orb--systems .node--w {
    animation-delay: 1.95s;
}

/* ---- shared core ---- */
.orb__core {
    fill: var(--ds-text);
    transform-box: view-box;
    transform-origin: 120px 120px;
    animation: orb-core 3.4s var(--ds-ease-in-out) infinite;
}

/* ---- pause, static and reduced motion ---- */
.orb--paused .orb__anim {
    animation-play-state: paused !important;
}

.orb--static .orb__anim {
    animation: none !important;
}

.orb--static .band,
.orb--static .band__shape,
.orb--static .rider,
.orb--static .node {
    transition: none !important;
}

@media (prefers-reduced-motion: reduce) {
    .orb .orb__anim {
        animation: none !important;
    }

    .orb .band,
    .orb .band__shape,
    .orb .rider,
    .orb .node {
        transition: none !important;
    }
}

@keyframes orb-breathe {
    0%,
    100% {
        transform: scale(0.84);
        opacity: 0.24;
    }
    50% {
        transform: scale(1.03);
        opacity: 0.9;
    }
}

@keyframes orb-spin {
    from {
        transform: rotate(0deg);
    }
    to {
        transform: rotate(360deg);
    }
}

@keyframes orb-spin-rev {
    from {
        transform: rotate(360deg);
    }
    to {
        transform: rotate(0deg);
    }
}

@keyframes orb-node {
    0%,
    87.6%,
    100% {
        opacity: 0.4;
    }
    43.8% {
        opacity: 1;
    }
}

@keyframes orb-core {
    0%,
    100% {
        transform: scale(0.92);
        opacity: 0.88;
    }
    50% {
        transform: scale(1.08);
        opacity: 1;
    }
}
</style>
