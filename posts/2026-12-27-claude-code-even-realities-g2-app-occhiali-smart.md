---
title: "Claude Code ed Even Realities G2: come creare le tue app"
date: 2026-12-27
description: "Ho provato gli Even Realities G2: il vero potenziale è nello store e nell'SDK. Come funzionano le app, esempi reali e guida con Claude Code."
category: Intelligenza artificiale, vibe coding
image: /images/uploads/claude-code-even-g2-copertina.webp
image_alt: "Illustrazione: un terminale crea un'app che appare nelle lenti di un paio di occhiali smart"
tags:
  - even-realities
  - vibe-coding
  - intelligenza-artificiale
---
> **In breve:** ho provato gli Even Realities G2 e il vero potenziale, per me, sta nello store di app e nell'SDK pubblico. Un'app è una pagina web che gira sul telefono e usa le lenti come schermo. Con Claude Code e il plugin ufficiale puoi descriverla a parole e provarla in un simulatore, anche senza occhiali.

Le funzioni di serie dei G2 le conosci già da qualsiasi recensione: notifiche, traduzione, navigazione, testo da leggere mentre parli. Li ho provati, e la cosa che mi è rimasta in testa è un'altra. **Sono uno schermo su cui chiunque può pubblicare qualcosa.**

C'è uno store di app, Even Hub, aperto agli sviluppatori esterni. C'è un SDK pubblico. E c'è un plugin ufficiale che insegna a Claude Code come si costruisce un'app per gli occhiali. Messe insieme, queste tre cose vogliono dire che l'app che ti manca puoi fartela.

Se non conosci l'azienda, parti dalla [storia di Even Realities](https://www.gianmarcomonaco.org/2026-12-27-even-realities-storia-occhiali-smart-senza-fotocamera.html). Qui andiamo sul pratico.

## Come funziona un'app sugli occhiali

I G2 sono uno schermo. Secondo la [documentazione ufficiale](https://hub.evenrealities.com/docs/get-started/overview), un'app è una normale applicazione web che gira **sul telefono**, dentro l'app Even Realities. Gli occhiali mostrano il risultato e raccolgono i gesti.

![Come funziona un'app per Even G2: gira sul telefono, l'SDK fa da ponte, gli occhiali mostrano il testo e i gesti tornano all'app](/images/uploads/app-even-g2-come-funziona.webp)

Hai a disposizione:

- 576×288 pixel per occhio, in 16 tonalità di verde;
- tocco, doppio tocco e scorrimento sulle aste o sull'anello R1;
- quattro microfoni, ma nessuna fotocamera e nessun altoparlante sugli occhiali.

Sembra poco, ed è il motivo per cui le app migliori fanno una cosa sola.

## Quanto è aperto davvero lo store

Abbastanza da cambiare le cose, ma non senza regole. Ecco che cosa puoi fare e dove c'è un controllo:

| Che cosa vuoi fare | Che cosa serve |
| --- | --- |
| Creare un'app e provarla nel simulatore | Un computer con Node.js |
| Provarla sui tuoi occhiali | I G2 e un account sviluppatore |
| Farla usare a persone scelte da te | Un gruppo beta |
| Pubblicarla per tutti | Una revisione da parte di Even |

Secondo le [FAQ ufficiali](https://hub.evenrealities.com/docs/reference/faq) ogni versione passa dalla revisione, dopo la pubblicazione non si torna a una versione precedente, e le app a pagamento non sono ancora previste: chi vende un abbonamento lo fa fuori dallo store.

Il punto, per me, è la seconda riga. **Per un'app che serve solo a te non devi convincere nessuno.** Niente mercato, niente approvazione, niente funzioni in più per accontentare tutti.

## Esempi di app che esistono già

A novembre 2026 [Hinty](https://www.hinty.eu/blog/even-hub-apps), che sviluppa a sua volta per i G2, contava più di 200 app nel catalogo. Queste mostrano bene che cosa si può fare e come:

| App | Che cosa fa | Come funziona |
| --- | --- | --- |
| [Weather](https://github.com/nickustinov/weather-even-g2) | Previsioni | Prende i dati da Open-Meteo e li divide in schermate da scorrere |
| Books | Lettura | Oltre 70.000 classici gratuiti o i tuoi ePub, ricorda la pagina |
| DisplayPlus Music | Musica | Mostra brano e testi; per i comandi serve Spotify Premium |
| Messages | WhatsApp, Signal, Telegram | Passa da Beeper Desktop, acceso su un computer |
| Shopping List | Lista della spesa | La scrivi sul telefono, spunti dalla lente |
| [EvenChess](https://github.com/dmyster145/EvenChess) | Scacchi | Partita giocata con i gesti |
| [tesla-even-g2](https://github.com/nickustinov/tesla-even-g2) | Auto | Stato e comandi della Tesla |
| [HomeKit](https://github.com/ArmasF31/Homekit-Integration-Even-Hub) | Casa | Comanda i dispositivi Apple Home tramite un Mac |

Quelle con il link hanno il codice pubblico: puoi leggerlo, imparare e partire da lì. È il modo più veloce per capire come è fatta un'app per occhiali.

Quali installare per prime l'ho scritto nella guida alle [migliori app per Even Realities G2](https://www.gianmarcomonaco.org/2026-12-29-even-realities-g2-migliori-app-even-hub.html).

Prima di installarne una controlla chi l'ha fatta e che permessi chiede, soprattutto se usa il microfono o legge i tuoi messaggi.

## Creare la tua app con Claude Code

Qui la soglia d'ingresso si abbassa parecchio. Even pubblica [everything-evenhub](https://github.com/even-realities/everything-evenhub), un plugin gratuito e aperto che insegna a Claude Code come funziona la piattaforma: schermo, gesti, simulatore, pubblicazione.

### Passo 1: installa il plugin

Dentro Claude Code:

```text
/plugin marketplace add even-realities/everything-evenhub
/plugin install everything-evenhub@everything-evenhub
```

### Passo 2: descrivi un'app piccola

L'esempio di questo articolo si chiama **Scaletta**: mostra un punto alla volta del tuo intervento, mentre parli. Una richiesta efficace dice che cosa succede a ogni gesto e che cosa resta fuori:

```text
/quickstart scaletta

Crea un'app per Even G2 che mostra un punto alla volta di una scaletta.
Scorri giù: punto successivo. Scorri su: punto precedente.
Doppio tocco: finestra di uscita.
In alto mostra "2/4". Nessuna rete, nessun permesso, nessun microfono.
Alla fine esegui la build e provala nel simulatore.
```

### Passo 3: il codice

Il cuore dell'app sta in un file, `src/main.ts`:

```ts
import {
  waitForEvenAppBridge, TextContainerProperty,
  TextContainerUpgrade, CreateStartUpPageContainer,
} from '@evenrealities/even_hub_sdk'

// I punti del tuo intervento: cambia solo queste righe
const punti = [
  'Il problema: il cliente non trova il preventivo',
  'La prova: tre registrazioni, stesso errore',
  'La proposta: un solo pulsante, sempre visibile',
  'La richiesta: due settimane di test',
]
let i = 0
const testo = () => `${i + 1}/${punti.length}\n\n${punti[i]}`

const bridge = await waitForEvenAppBridge()

await bridge.createStartUpPageContainer(new CreateStartUpPageContainer({
  containerTotalNum: 1,
  textObject: [new TextContainerProperty({
    containerID: 1, containerName: 'main',
    xPosition: 0, yPosition: 0, width: 576, height: 288,
    borderWidth: 0, borderColor: 5, paddingLength: 12,
    content: testo(), isEventCapture: 1,
  })],
}))

bridge.onEvenHubEvent(async evento => {
  const gesto = evento.textEvent?.eventType ?? evento.sysEvent?.eventType
  if (gesto === 3) return void bridge.shutDownPageContainer(1) // doppio tocco: esci
  if (gesto === 2 && i < punti.length - 1) i++                 // scorri giù: avanti
  else if (gesto === 1 && i > 0) i--                           // scorri su: indietro
  else return
  await bridge.textContainerUpgrade(new TextContainerUpgrade({
    containerID: 1, containerName: 'main', content: testo(),
  }))
})
```

Una nota utile su come si lavora con un agente. Nella prima versione di questo esempio l'aggiornamento del testo era scritto in modo plausibile ma sbagliato, e la build si è fermata indicando la riga. Corretto quel punto, tutto ha funzionato. **Ecco perché nella richiesta va chiesto di eseguire la build:** è il controllo che trasforma «sembra giusto» in «funziona».

### Passo 4: provala senza occhiali

```bash
npm run dev
npx evenhub-simulator http://localhost:5173
```

![Quattro schermate dell'app Scaletta nel simulatore Even G2: testo verde su fondo nero, un punto alla volta da 1/4 a 4/4](/images/uploads/scaletta-even-g2-simulatore.webp)

Queste schermate vengono dal simulatore, con SDK 0.0.16, ritagliate sulla parte con il testo. Questa app di esempio è stata provata lì, non sugli occhiali: leggibilità alla luce, gesti e batteria si giudicano solo sul dispositivo vero.

Se hai i G2, il passo dopo è un codice QR da inquadrare con l'app Even Realities:

```bash
npx evenhub qr --url http://IP-DEL-TUO-COMPUTER:5173
```

### Passo 5: dalla prova allo store

Il comando `evenhub pack` crea il pacchetto da caricare. Prima passi dai tester, poi dalla revisione. La pubblicazione finale si fa dal portale per sviluppatori, non da riga di comando.

Le regole da conoscere in anticipo, sempre secondo Hinty:

- l'app deve funzionare anche con il telefono bloccato;
- il doppio tocco nella schermata principale deve proporre l'uscita;
- il nome non supera i 20 caratteri e non contiene «Even»;
- nessuna chiave API dentro il pacchetto: chiunque potrebbe estrarla.

## L'altra strada: controllare Claude Code dagli occhiali

Claude Code può anche finire *dentro* le lenti. Un agente che scrive codice lavora a lungo da solo e poi si ferma a chiederti: «Posso eseguire questo comando?». Gli occhiali servono a quei pochi secondi.

### La Terminal Mode ufficiale

Even ha un programma chiamato Even Terminal. Lo installi sul computer dove lavora Claude Code, e gli occhiali ti mostrano che cosa sta facendo l'agente. Le [istruzioni ufficiali](https://www.evenrealities.com/it-IT/terminal) si riassumono così:

```bash
npm install -g @evenrealities/even-terminal@latest
even-terminal
```

Poi attivi Terminal Mode nelle impostazioni dell'app Even Realities e inquadri il codice QR. Tre dettagli che è facile perdersi, dalla guida della versione 0.20.2:

- Serve Node.js 22.19 o successivo.
- L'agente predefinito è Codex. Per passare a Claude esegui `even-terminal config provider claude` e riavvia.
- Telefono e computer devono stare sulla stessa rete. Altrimenti si usa `even-terminal --cloud`.

Even mostra l'approvazione delle azioni semplici con un tocco dell'anello, e la dettatura tenendo premuto. L'R1 costa 269 euro a parte: prima di comprare gli occhiali per questo uso, verifica che cosa puoi fare senza.

### Le alternative della comunità

| Progetto | Che cosa fa | Da sapere |
| --- | --- | --- |
| [GlanceCode](https://github.com/sousyllc/glancecode) | Segue sessioni di Claude Code, Codex e Gemini CLI | Richiede tmux e Tailscale; voce trascritta in locale |
| [claude-code-g2](https://github.com/sam-siavoshian/claude-code-g2) | Comanda Claude Code a voce | Solo macOS; salta le richieste di permesso |
| [even-better](https://github.com/pawaca/even-better) | Replica sugli occhiali una sessione già aperta | Richiede un terminale compatibile (herdr o cmux) |

Sono progetti indipendenti e in evoluzione: leggi il codice e le istruzioni prima di installarli.

### Il rischio di cui si parla poco

**Approvare un comando da una lente è comodo proprio perché è facile. Ed è questo il problema.** Su dieci righe di testo un comando lungo arriva riassunto, e al ventesimo tocco smetti di leggere.

Il caso più delicato è claude-code-g2. Il suo stesso autore avverte che Claude lavora con le richieste di permesso disattivate, e che chi ottiene il codice di accesso può eseguire comandi sul tuo Mac.

Regole di buon senso:

1. Dagli occhiali approva solo letture, test e azioni reversibili.
2. Pubblicazioni, cancellazioni e invii aspettano lo schermo grande.
3. Lavora su una copia o su un ramo separato del progetto.
4. Non esporre il computer su internet se non sai esattamente come è protetto.

## Ne vale la pena?

**Per creare app, sì.** Per iniziare costa solo tempo e un piano Claude, perché SDK e simulatore si scaricano gratis. E un display minuscolo è un'ottima scuola di progettazione: quando hai dieci righe, devi decidere che cosa conta davvero.

**Per comprare gli occhiali solo per controllare Claude Code, quasi mai.** Ha senso se lo usi ogni giorno e lasci lavorare gli agenti a lungo. Altrimenti il telefono basta.

È lo stesso spirito di cui scrivevo a proposito di [vibe coding](https://www.gianmarcomonaco.org/2026-04-21-vibe-coding-perche-creare-app-da-soli-e-un-atto-di-resistenza-digitale-e-di-privacy.html): lo strumento giusto, a volte, è quello che ti costruisci da solo.

## Domande frequenti

### Si può usare Claude Code sugli Even Realities G2?

Sì, ma Claude Code continua a girare su un computer. Gli occhiali mostrano lo stato della sessione e inviano approvazioni e istruzioni vocali.

### Serve saper programmare per creare un'app per i G2?

Per un'app semplice puoi descriverla a Claude Code con il plugin ufficiale. Conoscere le basi delle app web aiuta a capire gli errori e a correggerli.

### Servono gli occhiali per sviluppare?

No, per iniziare basta il simulatore. Per pubblicare qualcosa di affidabile una prova sul dispositivo vero è indispensabile.

### Le app di Even Hub sono gratis?

Molte sì. Alcune richiedono un abbonamento esterno o un altro servizio già attivo.

### Funziona anche con i vecchi Even G1?

Questa guida riguarda solo i G2: strumenti e documentazione citati sono pensati per quel modello.

## In conclusione

Un paio di occhiali con le funzioni decise dal produttore è un gadget. Un paio di occhiali per cui chiunque può scrivere un'app è una piattaforma. La differenza la faranno le idee piccole e personali, quelle che nessuna azienda metterebbe mai in un listino.

Tu quale app vorresti vedere nella lente? Scrivimelo su [LinkedIn](https://www.linkedin.com/in/gianmarco-m-58ba71167/), oppure continua con gli altri articoli [sul blog](https://www.gianmarcomonaco.org/blog.html).

---

*Articolo scritto a titolo personale, senza link di affiliazione. Copertina e schema sono illustrazioni originali; le schermate dell'app vengono dal simulatore ufficiale. Comandi, versioni e prezzi sono verificati al 27 dicembre 2026 e possono cambiare in fretta.*
