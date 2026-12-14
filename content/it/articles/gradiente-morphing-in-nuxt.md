---
title: "Crea un elemento morphing astratto per le tue landing page"
headline: Sviluppo Web
translationKey: "morphing-gradient-in-nuxt"
date: 2025-11-04
description: Crea e usa questo gradiente morphing con microinterazioni per portare le tue landing page al livello successivo.
tags: [nuxt, motion, ui/ux]
author:
    name: Matteo Beltrame
    avatar: /trat.jpg
    url: https://tratteo.it
thumbnail: /articles/morphing-gradient-in-nuxt/thumbnail.jpg
github_repo: https://github.com/tratteo/nuxt_template
youtube_tutorial: https://youtu.be/LKjLeUI7_V0
techstack: [nuxt, typescript, css3]
---

::callout{icon="ri:target-fill" }
Creeremo un componente `MorphingGradient` che renderizzerà una blob dinamica che si trasforma automaticamente e segue il cursore del mouse con una microinterazione molto fluida.
::div{class="flex justify-center"}
    ::morphing-gradient-mockup{self-center}
    ::
::

::tip
Muovi il cursore del mouse e l'elemento ruoterà dolcemente verso di esso!
::
::

::note
Questo tutorial usa [Nuxt](https://nuxt.com/) come metaframework web. Il codice però si adatta facilmente al framework che preferisci.
::


## Installare le dipendenze necessarie
Per iniziare dobbiamo installare un paio di dipendenze. In particolare useremo [motion-v](https://motion.dev/docs/vue){target=\_blank} per gestire l'animazione.

::callout{icon="logos-youtube-icon" to="https://youtu.be/CIemLLeImjE" target="_blank" }
Dai un'occhiata al video su YouTube in cui integriamo `motion-v` in Nuxt per la prima volta.
::

Installa la dipendenza con il tuo package manager:
::code-group

```bash [pnpm]
pnpm add motion-v
```

```bash [yarn]
yarn add motion-v
```

```bash [npm]
npm install motion-v
```

```bash [bun]
bun add motion-v
```
::

Aggiungila ai moduli nella tua configurazione:

```ts [nuxt.config.ts]
export default defineNuxtConfig({
  modules: ["motion-v/nuxt"]
})
```
E ora sei pronto a partire.

## Creare il componente

Per cominciare, crea un nuovo componente chiamato `MoprhingGradient` dentro la tua cartella dei componenti. Useremo questo componente per incapsulare la funzionalità del nostro elemento morphing.

### Trasformare dinamicamente l'elemento
Creeremo una funzione chiamata `morph` che verrà eseguita a intervalli casuali. Questa funzione trasformerà l'elemento cambiandone la scala, il border radius e impostando il blur:

```vue [morphing_gradient.vue] 
<script lang="ts" setup>
const blobEl = useTemplateRef("blobEl");
const mounted = useMounted();
const props = withDefaults(defineProps<{ size?: string; blur?: number; scaleAmplitude?: number }>(), {
    size: "200px",
    scaleAmplitude: 0.2,
    blur: 10,
});

onMounted(() => {
    setTimeout(() => {
        requestAnimationFrame(morph);
    }, 400);
});

function morph() {
    if (!blobEl.value) return;
    blobEl.value.$el.style.scale = randomScale();
    blobEl.value.$el.style.borderRadius = randomBorderRadius();
    blobEl.value.$el.style.filter = `blur(${props.blur}px)`;

    setTimeout(
        () => {
            requestAnimationFrame(morph);
        }, Math.random() * 2000 + 2500);
}

function remap(v: number, domain: [number, number], newDomain: [number, number]): number {
    return newDomain[0] + (v - domain[0]) * ((newDomain[1] - newDomain[0]) / (domain[1] - domain[0]));
}

function randomScale(): string {
    if (!blobEl.value) return "1 1 1";
    const magnitude = props.scaleAmplitude;
    return `${remap(Math.random(), [0, 1], [1 - magnitude, 1 + magnitude])} ${remap(Math.random(), [0, 1], [1 - magnitude, 1 + magnitude])} ${remap(
        Math.random(),
        [0, 1],
        [1 - magnitude, 1 + magnitude]
    )}`;
}

function randomBorderRadius(): string {
    if (!blobEl.value) return "0deg";
    return `${remap(Math.random(), [0, 1], [10, 80])}% ${remap(Math.random(), [0, 1], [10, 80])}% ${remap(Math.random(), [0, 1], [10, 80])}% ${remap(
        Math.random(),
        [0, 1],
        [10, 80]
    )}% / ${remap(Math.random(), [0, 1], [10, 80])}% ${remap(Math.random(), [0, 1], [10, 80])}% ${remap(Math.random(), [0, 1], [10, 80])}% ${remap(
        Math.random(),
        [0, 1],
        [10, 80]
    )}%`;
}
</script>
```

::tip
Ricorda: quando accedi a un template ref di un elemento motion, devi accedere alla proprietà `$el` per ottenere l'elemento reale.
::

Il codice potrebbe sembrare già piuttosto lungo, ma in realtà le due funzioni `randomScale` e `randomBorderRadius` restituiscono semplicemente delle stringhe css lunghe con valori casuali. 

Dentro la funzione `morph` pianifichiamo l'esecuzione successiva aspettando un tempo casuale. Puoi modificare questo valore per far trasformare il gradiente più o meno spesso.

Puoi cambiare il modo in cui vengono scelti scala e border radius per modificare l'effetto morphing dell'elemento.
::note
La funzione `remap` è una semplice utility che, dato un valore e il suo dominio attuale, lo rimappa in modo uniforme nel nuovo dominio.
::

### Creare l'HTML
Il nostro template sarà molto semplice, sostanzialmente avvolgeremo un elemento `motion.div` e lo stileremo con un po' di css:
```vue [morphing_gradient.vue] 
<template>
    <div 
        v-if="mounted" 
        class="relative flex justify-center items-start pointer-events-none z-[-100]">
        <motion.div 
            ref="blobEl" 
            class="blob" 
            :animate="{ transition: { duration: 2 } }">
        </motion.div>
    </div>
</template>

<style lang="css" scoped>
@reference "~/assets/css/main.css";

.blob {
    transform-origin: center !important;
    filter: blur(0px);
    border-radius: 36%;
    z-index: -100 !important;
    animation-timing-function: cubic-bezier(0.65, 0, 0.35, 1);
    background: linear-gradient(var(--color-violet-500), var(--ui-primary));
    color: transparent;
    width: v-bind(size);
    height: v-bind(size);
    transition:
        filter 3s,
        scale 3s,
        border-radius 3s;
}
</style>
```

A questo punto dovresti avere il tuo elemento che si trasforma correttamente in automatico.

### Ruotare l'elemento verso il mouse

Dato che vogliamo che il nostro elemento guardi verso la posizione del mouse, per cominciare agganciamoci all'evento `mousemove`:


```vue [morphing_gradient.vue] 
<script lang="ts" setup>
onMounted(() => {
    window.addEventListener("mousemove", mouseMove);
});

onUnmounted(() => {
    // Always clean your s**t!
    window.removeEventListener("mousemove", mouseMove);
});

function mouseMove(ev: MouseEvent) {}

</script>
```
Poi possiamo scrivere la funzione `mouseMove` per impostare la nostra variabile `ref` e ruotare l'elemento impostando il campo rotation nella proprietà `:animate` del `motion.div`:
```vue [morphing_gradient.vue] {8}
<template>
    <div 
        v-if="mounted" 
        class="relative flex justify-center items-start pointer-events-none z-[-100]">
        <motion.div 
            ref="blobEl" 
            class="blob" 
            :animate="{ rotate: `${angle}rad`, transition: { duration: 2 } }">
        </motion.div>
    </div>
</template>

<script lang="ts" setup>
const angle = ref(0);

function mouseMove(ev: MouseEvent) {
    if (!blobEl.value?.$el) return;
    const rect = blobEl.value.$el.getBoundingClientRect();
    const deltaX = ev.clientX - (rect.left + rect.width / 2);
    const deltaY = ev.clientY - (rect.top + rect.height / 2);
    angle.value = Math.atan2(deltaY, deltaX);
}
</script>
```


Ora il nostro elemento ruota verso il mouse, ma c'è un problema strano.

::warning
Ogni volta che ruotiamo attorno all'elemento di più di 180°, l'elemento inizia a ruotare nel verso opposto. Succede perché l'angolo diventa negativo quando ruotiamo di più di $\pi/2$.
::

### Raddolcire la rotazione

Per risolvere, possiamo creare una funzione molto semplice chiamata `getSmoothAngle` che userà alcune variabili `ref` per tenere traccia dell'angolo precedente e del conteggio totale delle rotazioni. 

Poi usiamo questa funzione dentro la callback `mouseMove` per impostare l'angolo smussato:

```vue [morphing_gradient.vue] {23} 
<script lang="ts" setup>
const previousAngle = ref(0);
const totalRotation = ref(0);
const angle = ref(0);

function getSmoothAngle(angle: number) {
    let angleDiff = angle - previousAngle.value;
    if (angleDiff > Math.PI) {
        angleDiff -= 2 * Math.PI;
    } else if (angleDiff < -Math.PI) {
        angleDiff += 2 * Math.PI;
    }
    totalRotation.value += angleDiff;
    previousAngle.value = angle;
    return totalRotation.value;
}

function mouseMove(ev: MouseEvent) {
    if (!blobEl.value?.$el) return;
    const rect = blobEl.value.$el.getBoundingClientRect();
    const deltaX = ev.clientX - (rect.left + rect.width / 2);
    const deltaY = ev.clientY - (rect.top + rect.height / 2);
    angle.value = getSmoothAngle(Math.atan2(deltaY, deltaX));
}
</script>
```


## Il codice finale

Mettendo tutto insieme, ora hai un componente davvero niente male che puoi usare nelle tue landing page.

::tip
Modifica il codice come vuoi per adattarlo meglio al tuo brand e alle tue esigenze!
::

::callout{icon="mdi:github" to="https://github.com/tratteo/nuxt_template" target="_blank"}
Ricordati di lasciare una stella al mio template **Nuxt gratuito** per altri componenti e funzionalità altrettanto interessanti.
::


::card-group
::card{icon="mdi:github" title="Free Nuxt 4 template" to="https://github.com/tratteo/nuxt_template" target="_blank" }
Una dashboard con layout a più colonne.
::

::card{icon="logos:youtube-icon" title="YouTube Tutorials" to="https://www.youtube.com/@matteo-beltrame" target="_blank" color="error" variant="solid"}
Pubblico cose interessanti e tutorial sul mio canale YouTube!
::
::

Ecco il codice finale del componente. Buon divertimento!

::code-collapse
```vue [morphing_gradient.vue]
<template>
    <div 
        v-if="mounted"
        class="relative flex justify-center items-start pointer-events-none z-[-100]">
        <motion.div 
            ref="blobEl" 
            class="blob" :animate="{ rotate: `${angle}rad`, transition: { duration: 2 } }">
        </motion.div>
    </div>
</template>

<script lang="ts" setup>
import { motion } from "motion-v";

const blobEl = useTemplateRef("blobEl");
const mounted = useMounted();
const previousAngle = ref(0);
const totalRotation = ref(0);
const angle = ref(0);
const props = withDefaults(defineProps<{ size?: string; blur?: number; scaleAmplitude?: number }>(), {
    size: "200px",
    scaleAmplitude: 0.2,
    blur: 10,
});

onMounted(() => {
    setTimeout(() => {
        requestAnimationFrame(morph);
    }, 400);

    window.addEventListener("mousemove", mouseMove);
});

onUnmounted(() => {
    window.removeEventListener("mousemove", mouseMove);
});

function remap(v: number, domain: [number, number], newDomain: [number, number]): number {
    return newDomain[0] + (v - domain[0]) * ((newDomain[1] - newDomain[0]) / (domain[1] - domain[0]));
}

function getSmoothAngle(angle: number) {
    let angleDiff = angle - previousAngle.value;
    if (angleDiff > Math.PI) {
        angleDiff -= 2 * Math.PI;
    } else if (angleDiff < -Math.PI) {
        angleDiff += 2 * Math.PI;
    }
    totalRotation.value += angleDiff;
    previousAngle.value = angle;
    return totalRotation.value;
}

function mouseMove(ev: MouseEvent) {
    if (!blobEl.value?.$el) return;
    const rect = blobEl.value.$el.getBoundingClientRect();
    const deltaX = ev.clientX - (rect.left + rect.width / 2);
    const deltaY = ev.clientY - (rect.top + rect.height / 2);
    angle.value = getSmoothAngle(Math.atan2(deltaY, deltaX));
}

function randomScale(): string {
    if (!blobEl.value) return "1 1 1";
    const magnitude = props.scaleAmplitude;
    return `${remap(Math.random(), [0, 1], [1 - magnitude, 1 + magnitude])} ${remap(Math.random(), [0, 1], [1 - magnitude, 1 + magnitude])} ${remap(
        Math.random(),
        [0, 1],
        [1 - magnitude, 1 + magnitude]
    )}`;
}

function randomBorderRadius(): string {
    if (!blobEl.value) return "0deg";
    return `${remap(Math.random(), [0, 1], [10, 80])}% ${remap(Math.random(), [0, 1], [10, 80])}% ${remap(Math.random(), [0, 1], [10, 80])}% ${remap(
        Math.random(),
        [0, 1],
        [10, 80]
    )}% / ${remap(Math.random(), [0, 1], [10, 80])}% ${remap(Math.random(), [0, 1], [10, 80])}% ${remap(Math.random(), [0, 1], [10, 80])}% ${remap(
        Math.random(),
        [0, 1],
        [10, 80]
    )}%`;
}

function morph() {
    if (!blobEl.value) return;
    blobEl.value.$el.style.scale = randomScale();
    blobEl.value.$el.style.borderRadius = randomBorderRadius();
    blobEl.value.$el.style.filter = `blur(${props.blur}px)`;

    setTimeout(
        () => {
            requestAnimationFrame(morph);
        },
        Math.random() * 2000 + 2500
    );
}
</script>

<style lang="css" scoped>
@reference "~/assets/css/main.css";

.blob {
    transform-origin: center !important;
    filter: blur(0px);
    border-radius: 36%;
    z-index: -100 !important;
    animation-timing-function: cubic-bezier(0.65, 0, 0.35, 1);
    background: linear-gradient(var(--color-violet-500), var(--ui-primary));
    color: transparent;
    width: v-bind(size);
    height: v-bind(size);
    transition:
        filter 3s,
        scale 3s,
        border-radius 3s;
}
</style>

```
::



