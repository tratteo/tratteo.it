---
title: "Crea un bottone accattivante per i tuoi progetti Nuxt"
headline: Sviluppo Web
translationKey: "sticky-button-in-nuxt"
date: 2025-10-29
description: Scopri come creare un bottone con una microinterazione sticky davvero niente male con Nuxt 4.
tags: [nuxt, motion, ui/ux]
author:
    name: Matteo Beltrame
    avatar: /trat.jpg
    url: https://tratteo.it
thumbnail: /articles/create-an-addicting-sticky-button-in-nuxt/thumbnail.jpg
github_repo: https://github.com/tratteo/nuxt_template
youtube_tutorial: https://www.youtube.com/watch?v=LKjLeUI7_V0
techstack: [nuxt, typescript, css3]
---

::callout{icon="ri:target-fill" }
Creeremo un componente `StickyElement` che arricchirà qualsiasi altro componente con una microinterazione sticky davvero niente male
::div{class="flex justify-center"}
    ::sticky-element-mockup{self-center}
    ::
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

Per cominciare, crea un nuovo componente chiamato `StickyElement` dentro la tua cartella dei componenti. Useremo questo componente per dare a qualsiasi altro componente la nostra microinterazione sticky.

### Preparare le callback
La sezione template sarà piuttosto semplice, useremo soltanto un `motion.div`:

```vue [sticky_element.vue] 
<template>
    <motion.div 
        ref="elementRef" 
        class="w-fit h-fit" :style="{ x, y }" 
        @hover-start="handlePointerEnter" 
        @hover-end="handlePointerLeave">
        <slot></slot>
    </motion.div>
</template>

<script lang="ts" setup>
// Import all the required stuff
import { frame, motion, type SpringOptions, useSpring } from "motion-v"; 
</script>
```
Definiremo le due funzioni `handlePointerEnter` e `handlePointerLeave` che useremo per impostare alcuni valori di default e tenere traccia dello stato di trascinamento. Dichiara un `ref` booleano, aggiornalo nelle due funzioni e aggiungi anche un riferimento al nostro elemento:

```vue [sticky_element.vue]
<script lang="ts" setup>
import { frame, motion, type SpringOptions, useSpring } from "motion-v"; 
const dragging = ref<boolean>(false);
const elementRef = useTemplateRef("elementRef");

function handlePointerEnter() {
    dragging.value = true;
}

function handlePointerLeave() {
    dragging.value = false;
}
</script>
```
Ora, ogni volta che il mouse si muove, dovremo controllare se stiamo trascinando l'elemento e aggiornare di conseguenza la posizione. Per farlo possiamo agganciarci agli eventi di mount e registrare il nostro handler `handlePointerMove`:
```ts [sticky_element.vue] {10}
function handlePointerMove(ev: PointerEvent) {
    // We will handle sticky position logic here
}

onMounted(() => {
    window.addEventListener("pointermove", handlePointerMove);
});

onUnmounted(() => {
    // Clean listeners so we do not have s**t hanging around!
    window.removeEventListener("pointermove", handlePointerMove);
});
```
Ora iniziamo a implementare la logica vera e propria della stickyness.

### Implementare la logica

Useremo due _springs_ come animazioni sui due assi x e y.
Con motion possiamo usare il composable `useSpring`:
```ts [sticky_element.vue]

// Define some props to customize the behaviour
const props = withDefaults(defineProps<{ amplitude?: number; spring?: SpringOptions }>(), {
    amplitude: 10,
    spring: () => <SpringOptions>{ damping: 50, stiffness: 2000 },
});

const y = useSpring(0, props.spring);
const x = useSpring(0, props.spring);
```

Prima che ce ne dimentichiamo, ogni volta che smettiamo di trascinare azzeriamo i valori delle spring:
```ts [sticky_element.vue]
function handlePointerLeave() {
    x.set(0);
    y.set(0);
    dragging.value = false;
}
```
Ora, dentro la funzione `handlePointerMove`, implementiamo la logica seguente:
```ts [sticky_element.vue]
function handlePointerMove(ev: PointerEvent) {
    if (!dragging.value) return;
    // To access the actual element reference of a motion.div we need to access the $el property
    const el = elementRef.value?.$el;
    if (!el) return;
    const rect = (el as HTMLElement).getBoundingClientRect();
    frame.read(() => {
        const targetX = ev.clientX - (rect.left + rect.width / 2);
        const targetY = ev.clientY - (rect.top + rect.height / 2);
        const restX = targetX;
        const restY = targetY;
        x.set(restX);
        y.set(restY);
    });
}
```

Dentro la callback di `frame.read` calcoliamo semplicemente il vettore che punta al cursore del mouse partendo dal centro dell'elemento. Poi impostiamo il target x e y delle spring.

::warning
Ti accorgerai però che c'è un piccolo problema: l'elemento salta in modo strano quando muoviamo il mouse.
::

### Sistemare il movimento con la matematica

Questo problema nasce perché a ogni frame aggiorniamo la differenza vettoriale tra la posizione attuale dell'elemento e il cursore del mouse e, dato che l'elemento si sta muovendo, il risultato diventa strano.

Per risolverlo possiamo usare una funzione matematica che, dato un valore, lo _rimappa dolcemente_ su uno più piccolo. Il candidato perfetto è $log(x)$.
La modificheremo un po' in modo che rispetti i nostri requisiti.
1. Non vogliamo gestire valori infiniti, quindi spostiamo di $1$ sulla $x$
2. La vogliamo simmetrica rispetto all'asse $y$, quindi usiamo la potenza di 2
3. Il $log(x)$ classico è troppo "aggressivo", quindi moltiplichiamo la $x$ per una costante per ridurne la pendenza (ricorda che stiamo lavorando in pixel)
3. Infine vogliamo poter regolare l'_ampiezza_, quindi moltiplichiamo per una costante $a$.

Il risultato finale è il seguente:

$$
f(x)=a \cdot log \bigg( \frac{x^2}{1000} + 1 \bigg)
$$

![logx](/articles/create-an-addicting-sticky-button-in-nuxt/logx.png)


::tip
Per giocare con la matematica puoi usare dei calcolatori grafici online come [Geogebra](https://geogebra.org){target=\_blank}.
::

Traduciamo questa funzione in codice e aggiungiamola al nostro handler `handlePointerMove`:

```ts [sticky_element.vue] {13, 14}
function asymptoteFun(val: number) {
    return props.amplitude * Math.sign(val) * Math.log(1e-3 * val * val + 1);
}

function handlePointerMove(ev: PointerEvent) {
    if (!dragging.value) return;
    const el = elementRef.value?.$el;
    if (!el) return;
    const rect = (el as HTMLElement).getBoundingClientRect();
    frame.read(() => {
        const targetX = ev.clientX - (rect.left + rect.width / 2);
        const targetY = ev.clientY - (rect.top + rect.height / 2);
        const restX = asymptoteFun(targetX);
        const restY = asymptoteFun(targetY);
        x.set(restX);
        y.set(restY);
    });
}
```

Un'ultima cosa: come puoi notare, dentro `asymptoteFun` moltiplichiamo per il segno del valore. Questo perché vogliamo che la funzione sia simmetrica, ma ovviamente vogliamo anche che l'elemento si muova nella stessa direzione del mouse.

## Il codice finale

Mettendo tutto insieme, ora hai un componente davvero niente male che puoi usare per arricchire qualsiasi altro componente con una microinterazione fluida.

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

Ecco il codice finale, alla salute!

::code-collapse
```vue [sticky_element.vue]
<template>
    <motion.div 
        ref="elementRef" 
        class="w-fit h-fit" 
        :style="{ x, y }" @hover-start="handlePointerEnter" @hover-end="handlePointerLeave">
        <slot></slot>
    </motion.div>
</template>

<script setup lang="ts">
import { frame, motion, type SpringOptions, useSpring } from "motion-v";

const props = withDefaults(defineProps<{ amplitude?: number; spring?: SpringOptions }>(), {
    amplitude: 10,
    spring: () => <SpringOptions>{ damping: 50, stiffness: 2000 },
});

const elementRef = useTemplateRef("elementRef");
const dragging = ref(false);
const y = useSpring(0, props.spring);
const x = useSpring(0, props.spring);

function asymptoteFun(val: number) {
    return props.amplitude * Math.sign(val) * Math.log(1e-3 * val * val + 1);
}

function handlePointerMove(ev: PointerEvent) {
    if (!dragging.value) return;
    const el = elementRef.value?.$el;
    if (!el) return;
    const rect = (el as HTMLElement).getBoundingClientRect();
    frame.read(() => {
        const targetX = ev.clientX - (rect.left + rect.width / 2);
        const targetY = ev.clientY - (rect.top + rect.height / 2);
        const restX = asymptoteFun(targetX);
        const restY = asymptoteFun(targetY);
        x.set(restX);
        y.set(restY);
    });
}

onMounted(() => {
    window.addEventListener("pointermove", handlePointerMove);
});

onUnmounted(() => {
    window.removeEventListener("pointermove", handlePointerMove);
});

function handlePointerEnter() {
    dragging.value = true;
}

function handlePointerLeave() {
    x.set(0);
    y.set(0);
    dragging.value = false;
}
</script>

<style></style>

```
::



