---
title: "Come impostare un dominio personalizzato in Firebase Auth"
headline: Sviluppo Web
translationKey: "custom-domain-firebase-auth"
date: 2026-01-27
description: Scopri come usare un dominio personalizzato nella tua app Firebase in pochi semplici passaggi.
tags: [backend, firebase]
author:
    name: Matteo Beltrame
    avatar: /trat.jpg
    url: https://tratteo.it
thumbnail: /articles/custom-domain-in-firebase-auth/thumbnail.jpg
github_repo: null
youtube_tutorial: https://youtu.be/rwq_vLEfPMU
techstack: [firebase, typescript]
---

::callout{icon="ri:target-fill" }
Imposteremo un dominio di autenticazione personalizzato per il nostro progetto [Firebase](https://firebase.com){target=\_blank}, così che la nostra app abbia un aspetto più professionale.
::

## Requisiti
Per seguire il tutorial si presume che tu abbia già i seguenti requisiti:
1. Hai un progetto Firebase attivo
2. Possiedi un dominio valido

Non entrerò nei dettagli su come creare o integrare Firebase con il tuo framework web. Se però non hai un progetto, puoi crearne uno nuovo nella [Firebase Console](https://console.firebase.google.com).

::callout{icon="logos:youtube-icon" to="https://youtu.be/BSuBX_mt2aw" target="_blank"}
Se vuoi imparare a costruire un'app web **fullstack** in Nuxt usando Firebase come backend, dai un'occhiata al tutorial completo sul mio canale YouTube! 
::

Quando crei un progetto Firebase per la prima volta, il dominio di autenticazione predefinito ha la seguente struttura: `yourappid.firebaseapp.com`. È il dominio che compare quando gli utenti effettuano l'accesso con provider esterni, come Google.


## Configurare i provider di Firebase Auth

Per questo tutorial useremo il provider Google per verificare che il dominio sia stato configurato correttamente, dato che è il provider più semplice da abilitare.

Vai nella sezione `Authentication` di Firebase e apri la scheda `Sign-in method`.
Qui cliccherai su `Add new provider` e selezionerai Google. Se vuoi puoi modificare alcuni parametri di default, come il project id, poi inserisci l'email di supporto e conferma.

::note
Per abilitare i provider nelle app mobile devi soddisfare altri requisiti. Consulta la [documentazione ufficiale](https://developers.google.com/android/guides/client-auth) per saperne di più. Ti suggerisco di testare la configurazione del dominio con un'app web, che è estremamente semplice da realizzare a scopo di test.
::

## Configurare il dominio personalizzato

A questo punto dobbiamo aggiungere il nostro dominio personalizzato. Dovremo farlo in un paio di punti diversi: nelle impostazioni di Auth e in quelle di Hosting.

#### Impostazioni Auth
Vai nella scheda `Settings` della sezione Authentication e poi nella sezione `Authorized domains` puoi aggiungere il tuo dominio personalizzato. 
Dovresti avere già alcuni domini predefiniti configurati da Firebase.
::tip
Nelle impostazioni di Auth devi aggiungere il dominio radice. Nell'esempio qui sotto ho aggiunto il dominio `depthlog.net` per la mia app [Depthlog](https://depthlog.net){target=\_blank}, anche se per il provider di autenticazione useremo un sottodominio. 
::

Puoi aggiungere qualsiasi dominio personalizzato tu voglia, puoi vedere che ho aggiunto anche `depthlog.vercel.app` dato che la mia app è ospitata su [Vercel](https://vercel.com){target=\_blank}.
![Impostazioni domini Firebase auth](/articles/custom-domain-in-firebase-auth/firebase-auth-domains-settings.jpg)


#### Impostazioni Hosting

Nelle impostazioni di Hosting dovrai aggiungere il dominio effettivo che vuoi usare nella tua app. 
::warning
Anche se non ospiti il progetto su Firebase Hosting, devi comunque aggiungere il dominio, perché il provider di autenticazione è ospitato da Firebase Hosting stesso.
::

Sarà il dominio che ospiterà il popup del provider. Nell'esempio ho aggiunto il dominio `app.depthlog.net`. È importante che il sottodominio sia libero e non venga usato per altro. 
![Impostazioni domini Firebase auth](/articles/custom-domain-in-firebase-auth/hosting-domains-settings.jpg)

Se non usi Firebase Hosting per il tuo progetto, incontrerai un fastidio quando aggiungi il dominio personalizzato: ogni volta che accederai alla sezione Hosting dovrai passare dai "passaggi di inizializzazione".
::note
Dopo aver aggiunto il dominio, Firebase può impiegare diverse ore per generare il certificato.
::

## Configurare Google Cloud Console

A questo punto abbiamo quasi finito, dobbiamo configurare il dominio nella Google Cloud Console in modo che la nostra app possa eseguire il codice e autorizzare l'URL di redirect.

Vai al seguente percorso nella Google Cloud Console [`API and services/credentials`](https://console.cloud.google.com/apis/credentials){target=\_blank} (controlla due volte che il progetto selezionato sia quello giusto) e cerca i client OAuth 2.0.

Avrai client diversi per le diverse app presenti nel tuo progetto Firebase, quindi uno per Android, uno per iOS, uno per Web e così via.

In questo caso configureremo il client Web. 

1. Cerca la voce chiamata `Web client (auto created by Google Service)` e cliccaci sopra
2. Aggiungi il dominio completo, protocollo incluso, negli **Authorized JavaScript origins**. Nel mio caso aggiungerò il seguente dominio `https://app.depthlog.net`
3. Aggiungi agli **Authorized redirecting URI** l'URI composto dal tuo dominio seguito dal suffisso `__/auth/handler`. Quindi, sempre nel mio caso, sarà `https://app.depthlog.net/__/auth/handler`.
4. Clicca su salva.

## Collegare il dominio personalizzato

Ora è tutto configurato, l'ultima cosa da fare è configurare il tuo plugin Firebase per usare il dominio di autenticazione personalizzato. Per farlo ti basta sostituire il valore di `authDomain` nell'inizializzazione di Firebase.

::note
Questo passaggio cambia a seconda della piattaforma che stai puntando e del framework che stai usando. Anche in questo caso vedremo come configurare un plugin Firebase in Javascript.
::

In Javascript, quando inizializzi l'app Firebase, cambia semplicemente la chiave `authDomain` con il tuo nuovo dominio personalizzato:

```ts [firebase.ts]
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "...",
  authDomain: "auth.depthlog.net", // <- Insert your custom auth domain here
  projectId: "...",
  storageBucket: "...",
  messagingSenderId: "...",
  appId: "...",
  measurementId: "..."
};

const app = initializeApp(firebaseConfig);
```

Ora hai tutto configurato, puoi testare il tuo dominio personalizzato provando ad accedere con il provider Google.

Alla salute!

::callout{icon="logos:youtube-icon" to="https://youtu.be/BSuBX_mt2aw" target="_blank"}
Se vuoi imparare a costruire un'app web **fullstack** in Nuxt usando Firebase come backend, dai un'occhiata al tutorial completo sul mio canale YouTube! 
::


::card-group
::card{icon="mdi:github" title="Free Nuxt 4 template" to="https://github.com/tratteo/nuxt_template" target="_blank" }
Una dashboard con layout a più colonne.
::

::card{icon="logos:youtube-icon" title="YouTube Tutorials" to="https://www.youtube.com/@matteo-beltrame" target="_blank" color="error" variant="solid"}
Pubblico cose interessanti e tutorial sul mio canale YouTube!
::

::
