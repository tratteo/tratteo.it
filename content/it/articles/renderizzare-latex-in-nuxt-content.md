---
title: "Come mostrare formule matematiche LaTeX in Nuxt Content"
headline: Sviluppo Web
translationKey: "latex-in-nuxt-content"
date: 2025-10-31
description: Scopri come mostrare in modo elegante le formule matematiche con la sintassi LaTeX dentro i tuoi documenti con Nuxt Content, Remark e Rehype.
tags: [nuxt, ui]
author:
    name: Matteo Beltrame
    avatar: /trat.jpg
    url: https://tratteo.it
thumbnail: /articles/how-to-render-latex-in-nuxt-content/thumbnail.jpg
github_repo: https://github.com/tratteo/nuxt_template
youtube_tutorial: https://www.youtube.com/watch?v=dElWGpSa0e8
techstack: [nuxt, typescript, css3]
---

::callout{icon="ri:target-fill" }
Potremo renderizzare formule matematiche dentro qualsiasi contenuto usando i plugin Rehype e Remark di Nuxt Content.

$$
i\hbar\frac{d}{dt}\ket{\psi(t)}=\hat{H}\ket{\psi(t)}
$$
::

::note
Questo tutorial usa [Nuxt](https://nuxt.com/) come metaframework web. Il codice però si adatta facilmente al framework che preferisci.
::


## Installare le dipendenze necessarie
Per iniziare dobbiamo installare un paio di dipendenze. In particolare installeremo [Nuxt Content](https://content.nuxt.com/docs/getting-started/installation) e due plugin, `remark-math` e `rehype-katex`, per gestire il rendering.


Installa le dipendenze con il tuo package manager:
::code-group

```bash [pnpm]
pnpm add @nuxt/content remark-math rehype-katex
```

```bash [yarn]
yarn add @nuxt/content remark-math rehype-katex
```

```bash [npm]
npm install @nuxt/content remark-math rehype-katex
```

```bash [bun]
bun add @nuxt/content remark-math rehype-katex
```
::

Aggiungi Nuxt Content ai moduli nella tua configurazione:

```ts [nuxt.config.ts]
export default defineNuxtConfig({
  modules: ["@nuxt/content"]
})
```
E ora sei pronto a partire.

## Configurare Nuxt Content

Nuxt Content richiede che tu definisca un file `content.config.ts` alla radice della cartella, dove specifichi le tue collection. 
::tip
Dai un'occhiata alla [documentazione ufficiale](https://content.nuxt.com/docs/getting-started/configuration) per capire come impostare la configurazione delle tue collection. Comunque questa è la struttura più generale per il tuo `content.config.ts`:

```ts[content.config.ts]
import { defineCollection, defineContentConfig, z } from "@nuxt/content";

export default defineContentConfig({
    collections: {
        articles: defineCollection(
            {
                source: "articles/**/*.md",
                type: "page",
                schema: z.object({
                    title: z.string(),                    
                    description: z.string(),
                    date: z.date(),
                }),
            }
        ),
    },
});

```
::

## Configurare i due plugin
Per poter usare i due plugin dobbiamo aggiungere una voce al nostro `nuxt.config.ts`:
```ts[nuxt.config.ts]{5,8}
content: {
    build: {
        markdown: {            
            remarkPlugins: {
                "remark-math": {},
            },
            rehypePlugins: { 
                "rehype-katex": {} 
            },
        },
    },
}

```
Come puoi vedere passiamo un oggetto vuoto ai due plugin perché non ci serve nessuna opzione particolare. Puoi però consultare la documentazione e personalizzare il comportamento dei plugin passando delle proprietà alla loro configurazione.

Abbiamo quasi finito, l'ultima cosa è aggiungere il file css di remark alla voce `css`:
```ts[nuxt.config.ts]{5,8}
css: ["katex/dist/katex.min.css"]
```
## Renderizzare le formule matematiche
Ci sono due modi per includere formule matematiche nei tuoi contenuti.

**Modalità inline**  
Il primo è semplicemente usare la modalità inline per renderizzare le formule tra il testo.
In questo caso ti basta racchiudere la formula matematica tra due `$`:
::tabs
:::tabs-item{label="Code" icon="i-lucide-code"}
```
This is an inline formula $log(x)$
```
:::

:::tabs-item{label="Preview" icon="i-lucide-eye"}
Questa è una formula inline $log(x)$
:::
::

**Modalità block**  
In questo caso la formula viene allineata automaticamente al centro e occupa tutto lo spazio necessario. Per ottenere questo vai a capo e racchiudi le formule tra due `$$`:

::tabs
:::tabs-item{label="Code" icon="i-lucide-code"}
```
This is a block formula

$$
f(x)=log(x)
$$
```
:::

:::tabs-item{label="Preview" icon="i-lucide-eye"}
Questa è una formula block

$$
f(x)=log(x)
$$
:::
::

In realtà puoi spingerti piuttosto in là e funzionerà tutto a meraviglia!

$$
\begin{aligned}
&\big(2\ket{\phi}\bra{\phi}-I\big)\ket{\psi_1}\\
&=2\ket{\phi}\braket{\phi|\psi_1}-\ket{\psi_1}\\
&=\frac{1}{\sqrt{2}}\ket{\phi}\big(\bra{00}+\bra{01}+\bra{10}+\bra{11}\big)\big(\delta^{00}_s\alpha\ket{00}+\delta^{01}_s\alpha\ket{01}+\delta^{10}_s\beta\ket{10}+\delta^{11}_s\beta\ket{11}\big)-\ket{\psi_1}\\
&=\frac{1}{\sqrt{2}}\big(\delta^{00}_s\alpha\ket{00}+\delta^{01}_s\alpha\ket{01}+\delta^{10}_s\beta\ket{10}+\delta^{11}_s\beta\ket{11}\big)\ket{\phi}-\ket{\psi_1}
\end{aligned}
$$

::warning
Quando renderizzi formule matematiche molto grandi, il testo potrebbe andare in overflow e il plugin katex non lo gestisce automaticamente.
::

### Gestire l'overflow con css personalizzato

Per evitare che le formule matematiche grandi vadano in overflow, possiamo individuare la classe css usata da katex e stilizzarla con del css personalizzato.

Se analizziamo la pagina, vediamo che katex assegna la classe css `katex-display` alle sezioni matematiche. Quindi possiamo sistemare tutto con questo codice css molto semplice:

::code-group
```css [tailwind]
.katex-display {
    @apply overflow-x-auto overflow-y-hidden text-nowrap;
}
```
```css [standard]
.katex-display {
    overflow-x: auto;
    overflow-y: hidden;
    text-wrap: no-wrap;
}
```
::

::tip
Puoi mettere questo codice css direttamente nel tag `<style>` del tuo componente vue oppure creare una classe e passarla al tuo [`ContentRenderer`](https://content.nuxt.com/docs/components/content-renderer){target=\_blank}:

```vue
<template>
    <ContentRenderer v-if="data" :value="data" class="markdown-content" />
</template>

<style lang="css">
.markdown-content {
    .katex-display {
        @apply overflow-x-auto overflow-y-hidden text-nowrap;
    }   
}
</style>
```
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
