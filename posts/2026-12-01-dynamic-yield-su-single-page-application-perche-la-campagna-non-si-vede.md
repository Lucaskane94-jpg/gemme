---
title: "Dynamic Yield su single page application: perché la campagna non si vede"
date: 2026-12-01
description: >-
  Le campagne Dynamic Yield funzionano in anteprima ma spariscono in produzione
  sulle SPA. Le quattro cause più frequenti, come riconoscerle e come
  risolverle.
category: >-
  digital marketing, Dynamic Yield, tool di personalizzazione, single page
  application
image: /images/uploads/copertina-dynamic-yield-spa.png
---
C'è una situazione che chiunque lavori con Dynamic Yield su un sito moderno ha vissuto almeno una volta. La campagna è attiva, il targeting è corretto, l'anteprima nell'editor funziona perfettamente. Poi vai in produzione, apri la pagina e non succede niente. Oppure succede la prima volta, e poi mai più.

Nove volte su dieci il colpevole non è Dynamic Yield: è il fatto che il sito è una **single page application**. E le SPA rompono le assunzioni su cui si basa qualsiasi strumento di personalizzazione lato client.

Questo articolo raccoglie le quattro cause più frequenti, come si riconoscono e come si risolvono. Sono problemi che chiunque lavori con strumenti di personalizzazione lato client prima o poi incontra, e che non ho trovato documentati quasi da nessuna parte: quello che segue mette insieme la documentazione ufficiale e un po' di tentativi ed errori.

## Il problema di fondo: la pagina non si ricarica mai

In un sito tradizionale ogni navigazione è un nuovo documento. Lo script di personalizzazione parte, trova il DOM già pronto, applica le modifiche e finisce lì.

In una SPA il documento viene caricato **una volta sola**. Da quel momento è JavaScript a sostituire i contenuti, a cambiare l'URL e a ridisegnare pezzi di interfaccia, senza che il browser ricarichi niente. Lo script di Dynamic Yield è partito all'inizio, quando metà degli elementi che ti servono non esisteva ancora.

Dynamic Yield lo sa e prova a gestirlo. Secondo la [documentazione ufficiale](https://dy.dev/docs/spa), lo script rileva il cambio di pagina osservando quattro segnali: le modifiche all'URL tramite History API ed eventi `hashchange`, le modifiche al tag `title` o a `Document.title`, le modifiche all'oggetto `DY.recommendationContext`, e le mutazioni del DOM tramite `MutationObserver`.

Ci sono però due dettagli che spiegano buona parte dei malfunzionamenti, ed è bene conoscerli prima di aprire un ticket:

- **Le modifiche ai soli parametri in query string vengono ignorate.** Se la tua navigazione cambia solo `?tab=dettagli`, per Dynamic Yield non è successo nulla.
- **Se il tipo di contesto e i suoi dati sono identici a prima, non viene registrata una nuova pagina.** L'esempio della documentazione è chiaro: se l'URL cambia ma resti su una pagina prodotto con lo stesso SKU, per lo script sei sempre lì.

Tenendo a mente questo, le quattro cause.

## Causa 1 — Il selettore cerca un elemento che non esiste ancora

**Il sintomo:** la campagna funziona se ricarichi la pagina con F5, non funziona se ci arrivi navigando dal menu.

È il caso più frequente in assoluto. Il codice parte, cerca `.product-price`, non lo trova perché il componente non è ancora stato montato, e termina senza fare nulla. Nessun errore in console: dal suo punto di vista ha lavorato correttamente, semplicemente non c'era niente da modificare.

La tentazione è risolverlo con un `setTimeout` di qualche secondo. Non farlo: su una connessione lenta il tempo non basta, su una veloce introduci un ritardo visibile e l'utente vede il contenuto cambiare sotto gli occhi.

Dynamic Yield mette a disposizione una funzione pensata esattamente per questo, documentata ma poco usata: `DYO.waitForElement`. La firma completa è:

```js
DYO.waitForElement(selector, callback, minElements, interval, maximumRetries)

```

Il `selector` e il `callback` sono obbligatori. Gli altri tre sono opzionali: `minElements` è il numero minimo di elementi che devono essere presenti prima di eseguire il callback (default 1), `interval` è ogni quanti millisecondi ricontrollare (default 100), `maximumRetries` è dopo quanti tentativi arrendersi (default: infinito).

Quel terzo parametro è più utile di quanto sembri. Su una griglia di prodotti caricata progressivamente, aspettare il primo elemento non basta: ne arriva uno, il callback parte, e gli altri undici si popolano dopo. Indicando il numero minimo aspetti che la griglia sia davvero pronta.

```js
DYO.waitForElement('.product-card', function () {
  // qui la griglia è popolata davvero
  applicaPersonalizzazione();
}, 12);

```

**Una raccomandazione:** imposta sempre `maximumRetries`. Il default infinito significa che su una pagina dove quell'elemento non comparirà mai, lo script continua a interrogare il DOM dieci volte al secondo finché l'utente non se ne va. Esiste anche la variante `DYO.waitForElementAsync`, che restituisce una promise se preferisci lavorare con `async/await`.

## Causa 2 — Dynamic Yield non registra una nuova pagina

![image.png](/images/uploads/image-1.png)

**Il sintomo:** la campagna parte una volta, poi navighi altrove e torni indietro, e non riparte. Oppure il targeting per tipo di pagina si comporta come se fossi rimasto sulla precedente.

Qui il problema non è il DOM, è il **contesto**. Se la tua applicazione cambia vista senza modificare il titolo e cambiando solo la query string, nessuno dei segnali che Dynamic Yield osserva scatta davvero.

[Schema: quando il contesto cambia Dynamic Yield registra una nuova pagina e rivaluta le campagne; quando il tipo di contesto e i dati restano identici la campagna non riparte, anche se l'URL è cambiato](https://claude.ai/images/uploads/dy-spa-nuova-pagina.png)

La soluzione è smettere di sperare nel rilevamento automatico e dichiarare il contesto esplicitamente. L'oggetto è `DY.recommendationContext` e la [documentazione](https://dy.dev/docs/page-context) è esplicita sul fatto che nelle SPA va aggiornato **a ogni cambio di contesto, agganciandolo agli hook o ai metodi del ciclo di vita** del framework.

```js
DY.recommendationContext = { type: 'PRODUCT', data: ['SKU-12345'] };

```

I tipi ammessi vanno scritti in maiuscolo. Per l'e-commerce sono `HOMEPAGE`, `CATEGORY`, `PRODUCT`, `CART` e `OTHER`; per i siti editoriali `HOMEPAGE`, `CATEGORY`, `POST` e `OTHER`. `OTHER` è il fallback quando nessun altro contesto viene rilevato — e se ti ritrovi tutto classificato come `OTHER`, hai appena trovato il tuo problema.

Nei framework con un router — Angular, React, Vue — questo significa agganciare l'aggiornamento agli eventi di navigazione, non metterlo dentro un componente che potrebbe non essere ricreato a ogni cambio vista. È il punto in cui serve parlare con chi sviluppa il frontend: non è una cosa che si risolve dall'interfaccia di Dynamic Yield.

## Causa 3 — Il framework ridisegna il nodo e cancella la modifica

![image.png](/images/uploads/image.png)

**Il sintomo:** la modifica appare per una frazione di secondo e poi sparisce. Oppure sparisce quando l'utente interagisce con un filtro o cambia tab.

Questo è il più insidioso, perché dal punto di vista dello strumento **ha funzionato**: la modifica è stata applicata davvero. Solo che poi il framework ha rifatto il rendering di quel componente, sostituendo il nodo del DOM con uno nuovo. Il tuo testo personalizzato era attaccato al nodo vecchio, che non esiste più.

[Sequenza in quattro passaggi: il DOM originale, la modifica applicata dalla campagna, il re-render del componente, e il nodo sostituito in cui la modifica è andata persa](https://claude.ai/images/uploads/dy-spa-rendering.png)

Non è un bug del framework: è esattamente il suo mestiere. Il framework considera lo stato dell'applicazione come fonte di verità, e qualsiasi modifica fatta da fuori è, per lui, sporcizia da ripulire.

La soluzione è osservare il contenitore e riapplicare la modifica quando serve:

```js
const target = document.querySelector('.price-container');

const observer = new MutationObserver(() => {
  if (!document.querySelector('.mia-personalizzazione')) {
    applicaPersonalizzazione();
  }
});

observer.observe(target, { childList: true, subtree: true });

```

**Attenzione al ciclo infinito**, che è l'errore classico: se il callback modifica il DOM e l'observer sta osservando quel DOM, la tua modifica fa scattare di nuovo l'observer, all'infinito. Per questo nell'esempio sopra c'è il controllo che verifica se la personalizzazione è già presente: senza quella riga, blocchi il browser.

Osserva sempre il contenitore più ristretto possibile, non `document.body`. Un observer su tutto il documento con `subtree: true` su una SPA complessa viene invocato centinaia di volte al secondo, e il costo si vede nelle performance.

## Causa 4 — Il consenso cookie blocca lo script

**Il sintomo:** non funziona nulla per nessuno, oppure funziona solo per te che hai già accettato i cookie mesi fa.

Dynamic Yield rientra quasi sempre nella categoria che richiede consenso. Se la Consent Management Platform ne blocca il caricamento finché l'utente non accetta, lo script parte **dopo** che la pagina è già stata renderizzata — quindi tutti i problemi di tempismo visti sopra peggiorano, perché adesso parte ancora più tardi.

Il caso peggiore è il falso negativo in fase di test: tu stai testando con il consenso già dato da sempre, vedi tutto funzionare e dichiari chiusa l'attività. L'utente che arriva per la prima volta vede un'altra cosa.

**Verifica sempre in finestra anonima, partendo dal banner.** È l'unico modo per vedere quello che vede davvero la maggioranza del traffico.

## La checklist prima di dire che "non funziona"

Quando una campagna non si vede, questo è l'ordine in cui conviene guardare:

1. **Lo script è caricato?** Controlla in console che l'oggetto `DY` esista. Se non c'è, è un problema di consenso o di implementazione, non di campagna.
2. **Funziona ricaricando la pagina ma non navigando?** È la causa 1: l'elemento non esiste ancora quando il codice gira.
3. **Funziona la prima volta e mai più?** È la causa 2: Dynamic Yield non sta registrando il cambio pagina.
4. **Appare e sparisce?** È la causa 3: il framework sta ridisegnando il nodo.
5. **Funziona a te ma non agli altri?** Prova in incognito accettando i cookie dal banner.
6. **Il contesto è corretto?** Se tutto risulta `OTHER`, il targeting per tipo di pagina non può funzionare.

Nella documentazione di Dynamic Yield esiste anche una [guida ufficiale al troubleshooting](https://support.dynamicyield.com/hc/en-us/articles/6260716142877-Troubleshooting-Campaign-Issues), utile per le verifiche lato configurazione: stato della campagna, allocazione del traffico, condizioni di targeting.

## Cosa resta difficile

Sarebbe disonesto chiudere dicendo che con questi quattro punti si risolve tutto.

Resta difficile il **flash of original content**: quell'istante in cui l'utente vede il contenuto originale prima della modifica. Su una SPA, dove lo script agisce per forza dopo il rendering, eliminarlo del tutto lato client non è possibile. Si può mascherare, ma mascherare significa nascondere contenuto all'utente per qualche centinaio di millisecondi, e questo ha un costo sulla percezione di velocità.

E resta il fatto che ogni redesign del frontend può rompere i selettori di tutte le campagne attive in una volta sola. Non c'è una soluzione tecnica a questo: c'è solo il parlarsi con il team di sviluppo prima del rilascio, invece che dopo.

Se ti occupi di personalizzazione su una SPA e hai incontrato un caso che qui non è coperto, scrivimi: mi interessa raccogliere i casi reali, perché su questo argomento la documentazione pubblica è quasi inesistente. Trovi gli altri articoli [sul blog](https://www.gianmarcomonaco.org/blog.html) e i progetti personali nella [sezione progetti](https://www.gianmarcomonaco.org/#progetti).

---

*Questo articolo è scritto a titolo personale e non rappresenta la posizione di alcun datore di lavoro, presente o passato. Tutte le informazioni tecniche citate provengono da documentazione pubblicamente accessibile, linkata nel testo. Non contiene dati, codice, configurazioni o implementazioni riservate, né fa riferimento a progetti o clienti specifici.*