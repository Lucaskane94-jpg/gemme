---
title: "Dynamic Yield: 10 snippet per la pagina prodotto"
date: 2026-12-20
description: "10 snippet per Dynamic Yield pronti da copiare sulla pagina prodotto di un ecommerce: contesto, spedizione gratuita, consegna, eventi carrello e debug."
category: digital marketing, Dynamic Yield, ecommerce
image: /images/uploads/dynamic-yield-snippet-pagina-prodotto.jpg
image_alt: "Copertina: 10 snippet Dynamic Yield per la pagina prodotto di un ecommerce"
---
> **In breve:** qui trovi 10 snippet JavaScript per Dynamic Yield pensati per la pagina prodotto di un ecommerce. I primi tre mettono le basi, altri tre aiutano chi sta per comprare, tre inviano gli eventi giusti e l'ultimo serve a capire perché qualcosa non si vede. Cambia i selettori con i tuoi, provali in anteprima e poi pubblica.

La pagina prodotto è il punto in cui si decide l'acquisto, ed è anche quello in cui una personalizzazione fatta male fa più danni: un prezzo che sfarfalla, un messaggio doppio, un evento carrello con il valore sbagliato.

La documentazione ufficiale sul custom code di Dynamic Yield è completa, ma è in inglese e divisa in decine di pagine. Questa è la versione da tenere nei preferiti, tutta su un caso solo: **un negozio online che vende magliette**.

Negli esempi uso classi inventate come `.pdp-price` e `.pdp-add`. Sostituiscile con quelle del tuo tema.

![Schema di una pagina prodotto ecommerce con i punti in cui agiscono gli snippet per Dynamic Yield: prezzo, spedizione, varianti, guida taglie, carrello e resi](/images/uploads/pagina-prodotto-snippet-dynamic-yield.webp)

[[indice]]

## Dove va il custom code in Dynamic Yield

- **Nel sito**, nel codice della pagina: lo snippet 1 e gli eventi 7 e 8. Sono dati di base e devono esserci anche quando nessuna campagna è attiva.
- **In una campagna Custom Code**, nella scheda JavaScript: tutti gli altri, tranne il 10, che si usa nella console del browser.

Una cosa da sapere subito: una campagna Custom Code [viene eseguita una volta sola](https://support.dynamicyield.com/hc/en-us/articles/360022065213-Web-Personalization-Custom-Code-Campaigns-script-based) quando scatta il trigger, e senza condizioni di targeting parte su **tutte** le pagine del sito. Limita sempre la campagna alle pagine prodotto.

## Le basi: contesto, tempi e messaggi

### 1. Dire a Dynamic Yield quale prodotto si sta guardando

È la riga più importante di tutte. Senza contesto, il targeting per tipo di pagina e i suggerimenti sui prodotti lavorano al buio. Va messa [prima degli script di Dynamic Yield](https://dy.dev/docs/implement-script).

```js
window.DY = window.DY || {};
DY.recommendationContext = { type: 'PRODUCT', data: ['MAGLIA-BLU-M'] };
```

**L'errore tipico:** passare il codice interno del gestionale invece dello SKU. Il valore [deve corrispondere a uno SKU del feed prodotti](https://dy.dev/docs/page-context), e `PRODUCT` va scritto in maiuscolo.

### 2. Aspettare il prezzo prima di toccarlo

Se il codice parte prima che il prezzo sia in pagina, non succede niente e non vedi nemmeno un errore. La funzione [`DYO.waitForElement`](https://dy.dev/docs/wait-for-element-client-side-apis) aspetta al posto tuo.

```js
DYO.waitForElement('.pdp-price', function () {
  var prezzo = document.querySelector('.pdp-price');
  console.log('Prezzo trovato:', prezzo.textContent);
}, 1, 100, 50); // almeno 1 elemento, controllo ogni 100 ms, massimo 50 tentativi
```

Indica sempre il numero massimo di tentativi: il valore predefinito è infinito. Con 50 controlli da 100 millisecondi ti fermi dopo circa 5 secondi.

La guida ufficiale consiglia di [non usarla più di tre volte](https://support.dynamicyield.com/hc/en-us/articles/6260716142877-Troubleshooting-Campaign-Issues) per evitare sfarfallii. Meglio aspettare un elemento solo e fare lì dentro tutte le modifiche.

### 3. Inserire un messaggio una volta sola

Se la campagna riparte, ti ritrovi due messaggi identici sotto il prezzo. Questa funzione controlla prima se il messaggio c'è già.

```js
function inserisciUnaVolta(id, vicinoA, testo) {
  if (!vicinoA || document.getElementById(id)) return;
  var riga = document.createElement('p');
  riga.id = id;
  riga.textContent = testo;
  vicinoA.insertAdjacentElement('afterend', riga);
}
```

Usa `textContent` e non `innerHTML`: se il testo arriva da una variabile o dal feed, non rischi di inserire codice in pagina. Gli snippet 4 e 5 usano questa funzione, quindi copiala sopra di loro.

## Snippet per aiutare chi sta per comprare

### 4. «Ti mancano 12 € per la spedizione gratuita»

Le spese di spedizione scoperte alla cassa sono una sorpresa sgradita. Dirlo già sulla pagina prodotto toglie il dubbio, e a volte fa aggiungere un secondo articolo.

```js
var SOGLIA = 50; // spedizione gratuita da 50 euro

function leggiPrezzo(testo) {
  // "1.299,90 €" diventa 1299.9
  return parseFloat(testo.replace(/[^\d,]/g, '').replace(',', '.'));
}

DYO.waitForElement('.pdp-price', function () {
  var prezzo = document.querySelector('.pdp-price');
  var valore = leggiPrezzo(prezzo.textContent);
  if (isNaN(valore)) return;

  var manca = SOGLIA - valore;
  var testo = manca > 0
    ? 'Ti mancano ' + manca.toFixed(2).replace('.', ',') + ' € per la spedizione gratuita'
    : 'Spedizione gratuita inclusa';

  inserisciUnaVolta('msg-spedizione', prezzo, testo);
}, 1, 100, 50);
```

**Due attenzioni.** Se `.pdp-price` contiene sia il prezzo pieno sia quello scontato, punta solo a quello finale. E se il cliente ha già qualcosa nel carrello, questo messaggio non ne tiene conto: in quel caso leggi il totale dal tuo sito.

### 5. «Ordina entro le 14 e spediamo oggi»

Rispondere a «quando mi arriva?» vale più di molti sconti. Il codice usa l'ora italiana, anche se il cliente ha il computer impostato su un altro fuso.

```js
var LIMITE = 14; // ora entro cui spedisci in giornata

function spediamoOggi(adesso) {
  var parti = {};
  new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Rome', weekday: 'short', hour: 'numeric', hourCycle: 'h23'
  }).formatToParts(adesso).forEach(function (p) { parti[p.type] = p.value; });

  var feriale = parti.weekday !== 'Sat' && parti.weekday !== 'Sun';
  return feriale && Number(parti.hour) < LIMITE;
}

DYO.waitForElement('.pdp-add', function () {
  var testo = spediamoOggi(new Date())
    ? 'Ordina entro le ' + LIMITE + ': spediamo oggi'
    : 'Spediamo il prossimo giorno lavorativo';
  inserisciUnaVolta('msg-consegna', document.querySelector('.pdp-add'), testo);
}, 1, 100, 50);
```

Non conosce i giorni festivi: sotto Natale o a Ferragosto metti in pausa la campagna.

**Niente urgenza finta.** Un conto alla rovescia che riparte da capo o un «ultimi 2 pezzi» inventato funzionano una volta, poi bruciano la fiducia. E far credere falsamente che un'offerta stia per scadere rientra tra le pratiche vietate dal Codice del consumo.

### 6. Su telefono, portare i resi vicino al pulsante

Su computer la politica di reso si vede quasi sempre di lato. Su telefono finisce spesso in fondo, dopo descrizione e recensioni, proprio dove chi è indeciso non arriva.

```js
DYO.waitForElement('.pdp-returns', function () {
  if (!window.matchMedia('(max-width: 767px)').matches) return;
  var resi = document.querySelector('.pdp-returns');
  var pulsante = document.querySelector('.pdp-add');
  if (pulsante) pulsante.insertAdjacentElement('afterend', resi);
}, 1, 100, 50);
```

Qui non crei niente di nuovo: **sposti** un blocco che esiste già. È più leggero, e il testo resta gestito in un posto solo.

## Inviare gli eventi ecommerce a Dynamic Yield

### 7. Quando il cliente cambia colore o taglia

Chi passa dal blu al nero ti sta dicendo cosa preferisce. L'evento si chiama [Change Attribute](https://dy.dev/docs/change-attribute), e il prodotto viene ricavato dal contesto della pagina.

```js
document.addEventListener('change', function (e) {
  if (!e.target.matches('.pdp-color')) return;
  DY.API('event', {
    name: 'Change Attribute',
    properties: {
      dyType: 'change-attr-v1',
      attributeType: 'color',
      attributeValue: e.target.value
    }
  });
});
```

Tipo e valore devono corrispondere a quelli del feed. Se nel feed il colore è `Blu notte`, inviare `blu-notte` non serve.

### 8. L'aggiunta al carrello, con il valore corretto

È l'evento su cui si misurano quasi tutti i test, ed è facile sbagliarlo.

```js
function inviaAggiuntaCarrello(sku, prezzo, quantita, carrello) {
  DY.API('event', {
    name: 'Add to Cart',
    properties: {
      dyType: 'add-to-cart-v1',
      value: Math.round(prezzo * quantita * 100) / 100,
      currency: 'EUR',
      productId: sku,
      quantity: quantita,
      cart: carrello
    }
  });
}

// chiamala quando il carrello ha risposto "ok", non al clic
inviaAggiuntaCarrello('MAGLIA-BLU-M', 19.9, 2, [
  { productId: 'CAPPELLO-01', quantity: 1, itemPrice: 15 },
  { productId: 'MAGLIA-BLU-M', quantity: 2, itemPrice: 19.9 }
]);
```

![Esempio di evento Add to Cart in Dynamic Yield: il campo value è 39,80 euro, cioè solo gli articoli appena aggiunti, e non 54,80 euro che è il totale del carrello](/images/uploads/evento-add-to-cart-value-dynamic-yield.webp)

**L'errore che falsa i report:** `value` è il valore [dei soli articoli appena aggiunti](https://dy.dev/docs/add-to-cart), non il totale del carrello. Due magliette da 19,90 € fanno 39,80 €, anche se nel carrello c'è già un cappello da 15 €.

Se il tuo sito invia già questo evento, non aggiungerlo una seconda volta: conteresti tutto due volte.

### 9. Chi apre la guida alle taglie

Non esiste un evento standard per questo, quindi se ne crea uno [personalizzato](https://dy.dev/docs/custom-events). Chi apre la guida è interessato ma indeciso: un gruppo prezioso a cui mostrare, per esempio, il cambio taglia gratuito.

```js
if (!window.guidaTaglieAttiva) {
  window.guidaTaglieAttiva = true;
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.pdp-size-guide')) return;
    DY.API('event', {
      name: 'Guida taglie aperta',
      properties: { categoria: 'magliette' }
    });
  });
}
```

Il controllo iniziale evita di attivare due volte l'ascolto se la campagna riparte. E **non inserire mai email, nomi o telefoni** nelle proprietà di un evento.

## Debug: capire perché la campagna non si vede

### 10. I controlli da fare in console

Apri gli strumenti per sviluppatori sulla pagina prodotto e incolla una riga alla volta.

```js
// 1. Il contesto è giusto?
DY.recommendationContext;

// 2. Quali campagne e varianti ho ricevuto?
DYO.getUserObjectsAndVariations();

// 3. Quali eventi partono mentre uso la pagina?
DY.API('sub', { on: 'dy-event', callback: function (event, nome, proprieta) {
  console.log(nome, proprieta);
} });
```

Se nella seconda risposta trovi `do_nothing_action`, sei nel **gruppo di controllo**: la campagna funziona, sei tu che non devi vederla. Per ottenere un'altra assegnazione apri una finestra in incognito.

In più, puoi aggiungere all'indirizzo della pagina `?dy_debugger=` seguito dall'ID della campagna per aprire il debugger.

Se invece la modifica appare solo ricaricando la pagina, il problema è probabilmente un altro: ne parlo in [Dynamic Yield su single page application](https://www.gianmarcomonaco.org/2026-12-01-dynamic-yield-su-single-page-application-perche-la-campagna-non-si-vede.html).

## Da quale snippet cominciare

Se parti oggi, questo è l'ordine che ha più senso:

1. **Snippet 1 e 8.** Contesto e carrello: senza dati corretti, ogni test racconta una storia sbagliata.
2. **Snippet 10.** Controlla che i primi due funzionino davvero.
3. **Snippet 4 o 5**, uno solo alla volta, come test A/B. Se li attivi insieme non saprai quale ha spostato le vendite.

Come obiettivo scegli l'**acquisto**, non il clic, e tieni d'occhio anche il valore medio dell'ordine: il messaggio sulla spedizione può farlo salire senza cambiare il tasso di conversione. Prima di leggere i risultati lascia passare almeno due settimane intere, perché chi compra nel weekend si comporta in modo diverso da chi compra il martedì.

## Domande frequenti su Dynamic Yield e pagina prodotto

### Posso usare questi snippet senza saper programmare?

Per provarli in anteprima sì: devi cambiare selettori, soglie e testi. Per gli eventi 7 e 8, che vanno nel codice del sito, fatti aiutare da chi lo sviluppa.

### Gli snippet rallentano la pagina?

Sono poche righe e non caricano librerie. Quello che pesa è il numero di campagne attive insieme e quante volte aspettano un elemento, quindi spegni quelle concluse.

### Funzionano anche con Shopify, WooCommerce o Magento?

La logica sì, perché lavorano sulla pagina e non sulla piattaforma. Cambiano i selettori e il modo in cui il sito ti avvisa che il prodotto è stato aggiunto al carrello.

### Serve il consenso ai cookie?

Dynamic Yield personalizza in base al comportamento, quindi di norma va caricato dopo il consenso. Per questo conviene provare sempre partendo da una finestra in incognito e dal banner.

---

*Articolo scritto a titolo personale. Negozio, prodotti, prezzi e selettori sono inventati. Le funzioni di Dynamic Yield sono descritte sulla base della documentazione pubblica, linkata nel testo: prova sempre il codice in anteprima prima di pubblicarlo.*
