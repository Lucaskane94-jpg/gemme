---
title: "Dynamic Yield: 10 snippet per la pagina prodotto"
date: 2026-12-20
description: "Dalla spedizione gratuita all'evento carrello: 10 snippet Dynamic Yield da copiare sulla pagina prodotto del tuo ecommerce, spiegati in parole semplici."
category: digital marketing, Dynamic Yield, ecommerce
image: /images/uploads/dynamic-yield-snippet-pagina-prodotto.jpg
image_alt: "Copertina: 10 snippet Dynamic Yield per la pagina prodotto di un ecommerce"
tags:
  - marketing
---
Hai presente quando apri la pagina di una maglietta, ti piace, e poi resti lì a chiederti quanto costa la spedizione, quando arriva e se la taglia è giusta? Ecco, quei dubbi sono vendite che se ne vanno. E quasi sempre basta una riga di testo nel posto giusto per toglierli.

Con Dynamic Yield quella riga si aggiunge senza rifare il sito. Il problema è trovare il codice da cui partire, perché la documentazione c'è ma è in inglese e sparsa un po' ovunque. Così ho messo insieme i 10 pezzi di codice che userei su una pagina prodotto, dal più basilare a quello che ti salva quando non funziona niente.

Per gli esempi ho inventato un negozio che vende magliette. Nel codice trovi nomi come `.pdp-price` (il prezzo) e `.pdp-add` (il pulsante del carrello): al loro posto metti quelli del tuo sito.

![Schema di una pagina prodotto ecommerce con i punti in cui agiscono gli snippet per Dynamic Yield: prezzo, spedizione, varianti, guida taglie, carrello e resi](/images/uploads/pagina-prodotto-snippet-dynamic-yield.webp)

[[indice]]

## Dove si mette il custom code in Dynamic Yield

Quasi tutto finisce in una campagna di tipo **Custom Code**, nella scheda JavaScript. Fanno eccezione tre snippet, l'1, il 7 e l'8, che vanno direttamente nel codice del sito: servono sempre, anche quando non hai nessuna campagna accesa. Il numero 10 invece si usa dal browser, per fare le verifiche.

Prima di pubblicare ricordati di limitare la campagna alle pagine prodotto. Se non imposti nessuna condizione, [parte su tutto il sito](https://support.dynamicyield.com/hc/en-us/articles/360022065213-Web-Personalization-Custom-Code-Campaigns-script-based), e il messaggio sulla spedizione nella pagina «Chi siamo» non fa una gran figura.

## Prima le basi

### 1. Spiegare a Dynamic Yield che prodotto è

Per te è ovvio che quella è la pagina della maglietta blu. Per Dynamic Yield no, finché non glielo dici. Questa riga va messa [prima dei suoi script](https://dy.dev/docs/implement-script) e fa proprio quello.

```js
window.DY = window.DY || {};
DY.recommendationContext = { type: 'PRODUCT', data: ['MAGLIA-BLU-M'] };
```

Il codice tra virgolette deve essere [lo stesso SKU che hai nel feed prodotti](https://dy.dev/docs/page-context), scritto identico. Se ci metti quello del gestionale, che magari è diverso, per lo strumento quel prodotto non esiste.

### 2. Aspettare che il prezzo compaia

A volte la campagna è più veloce della pagina: cerca il prezzo, non lo trova e se ne va senza dire niente. Tu intanto ti chiedi perché non si vede. Per fortuna c'è [una funzione fatta apposta](https://dy.dev/docs/wait-for-element-client-side-apis) che aspetta al posto tuo.

```js
DYO.waitForElement('.pdp-price', function () {
  var prezzo = document.querySelector('.pdp-price');
  console.log('Prezzo trovato:', prezzo.textContent);
}, 1, 100, 50); // almeno 1 elemento, controllo ogni 100 ms, massimo 50 tentativi
```

I numeri in fondo dicono di controllare ogni decimo di secondo, per 50 volte. Dopo circa 5 secondi smette. Mettilo sempre, quel limite, perché di suo continuerebbe a cercare all'infinito.

E non esagerare: [oltre le tre attese](https://support.dynamicyield.com/hc/en-us/articles/6260716142877-Troubleshooting-Campaign-Issues) la pagina rischia di sfarfallare.

### 3. Evitare il messaggio doppio

Succede più spesso di quanto si pensi: la campagna riparte e sotto il prezzo compare due volte la stessa frase. Questa piccola funzione dà un'occhiata prima di scrivere, e se il messaggio c'è già lascia stare.

```js
function inserisciUnaVolta(id, vicinoA, testo) {
  if (!vicinoA || document.getElementById(id)) return;
  var riga = document.createElement('p');
  riga.id = id;
  riga.textContent = testo;
  vicinoA.insertAdjacentElement('afterend', riga);
}
```

Da sola non mostra niente. La usano i prossimi due snippet, quindi copiala sopra di loro.

## Togliere i dubbi a chi sta per comprare

### 4. «Ti mancano 12 € per la spedizione gratuita»

Scoprire le spese di spedizione alla cassa è una delle sorprese più antipatiche che ci siano. Se lo dici prima, il dubbio sparisce, e qualcuno aggiunge pure un paio di calzini per arrivare alla soglia.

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

Cambia il 50 con la tua soglia. Se nella tua pagina il prezzo pieno e quello scontato stanno insieme, indica solo il secondo, altrimenti il conto viene sbagliato. Tieni presente che il messaggio guarda il prezzo della maglietta e non quello che il cliente ha già nel carrello.

### 5. «Ordina entro le 14 e spediamo oggi»

«Quando mi arriva?» è la domanda che ci facciamo tutti, soprattutto se è un regalo. Qui la risposta cambia da sola in base all'ora, e nel weekend avvisa che si parte il giorno lavorativo dopo.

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

Le feste non le conosce, quindi a Natale e a Ferragosto spegnila.

Già che ci siamo: lascia perdere i conti alla rovescia che ricominciano da capo e gli «ultimi 2 pezzi» inventati. Le persone se ne accorgono, e far credere per finta che un'offerta stia per scadere è una pratica vietata dal Codice del consumo.

### 6. I resi vicino al pulsante, su telefono

Sul computer la scritta «Reso entro 30 giorni» di solito si vede subito. Sul telefono scivola in fondo, dopo la descrizione e le recensioni, e chi è indeciso non ci arriva mai. Questo snippet la prende e la porta sotto il pulsante.

```js
DYO.waitForElement('.pdp-returns', function () {
  if (!window.matchMedia('(max-width: 767px)').matches) return;
  var resi = document.querySelector('.pdp-returns');
  var pulsante = document.querySelector('.pdp-add');
  if (pulsante) pulsante.insertAdjacentElement('afterend', resi);
}, 1, 100, 50);
```

Mi piace perché non aggiunge niente alla pagina. Sposta una cosa che c'era già, e se domani cambi il testo dei resi lo cambi in un posto solo.

## Gli eventi ecommerce da inviare a Dynamic Yield

Fin qui abbiamo parlato con il cliente. Adesso tocca ascoltarlo: gli eventi servono a raccontare a Dynamic Yield che cosa succede sulla pagina.

### 7. Ha cambiato colore

Se una persona passa dal blu al nero ti sta dicendo una cosa sui suoi gusti, ed è un peccato perderla. L'evento si chiama [Change Attribute](https://dy.dev/docs/change-attribute).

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

Anche qui i nomi devono combaciare con il feed: se lì il colore è `Blu notte`, scrivere `blu-notte` non va bene.

### 8. Ha aggiunto al carrello

È l'evento più importante di tutti, perché di solito è quello che decide quale versione di un test ha vinto. È anche quello che si sbaglia più facilmente.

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

Il pasticcio nasce quasi sempre dal campo `value`. Viene spontaneo metterci il totale del carrello, invece [va messo solo quello che è stato appena aggiunto](https://dy.dev/docs/add-to-cart). Se nel carrello c'è un cappello da 15 € e aggiungo due magliette da 19,90 €, il numero giusto è 39,80.

![Esempio di evento Add to Cart in Dynamic Yield: il campo value è 39,80 euro, cioè solo gli articoli appena aggiunti, e non 54,80 euro che è il totale del carrello](/images/uploads/evento-add-to-cart-value-dynamic-yield.webp)

Prima di aggiungerlo controlla che il sito non lo invii già, o ti ritrovi con tutto contato due volte. Come si controlla lo vediamo tra poco, al punto 10.

### 9. Ha aperto la guida alle taglie

Chi apre la guida alle taglie quella maglietta la vuole, ha solo paura di sbagliare. È la persona perfetta a cui dire che il cambio taglia è gratuito. Un evento già pronto per questo non c'è, quindi [ce ne facciamo uno](https://dy.dev/docs/custom-events).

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

Una sola raccomandazione: dentro gli eventi non mettere mai email, nomi o numeri di telefono.

## Perché la campagna non si vede

### 10. Le tre cose da controllare

Prima o poi capita a tutti. La campagna è accesa, tu guardi la pagina e non c'è niente. Apri gli strumenti per sviluppatori del browser, vai su «Console» e incolla queste righe una alla volta.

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

La prima ti dice se Dynamic Yield ha capito che prodotto stai guardando. La seconda ti mostra quali campagne hai ricevuto. La terza scrive ogni evento nel momento in cui parte, così aggiungi una maglietta al carrello e vedi subito se il valore è corretto.

Se nella seconda trovi la scritta `do_nothing_action`, tranquillo: non è rotto niente. Sei finito nel gruppo di controllo, cioè tra quelli che la novità non devono vederla. Apri una finestra in incognito e riprova.

Se invece la modifica compare solo quando ricarichi la pagina, la storia è diversa e l'ho raccontata qui: [Dynamic Yield su single page application](https://www.gianmarcomonaco.org/2026-12-01-dynamic-yield-su-single-page-application-perche-la-campagna-non-si-vede.html).

## Da dove partire

Non metterli tutti e dieci domani mattina. Io comincerei dall'1 e dall'8, che sono noiosi ma reggono tutto il resto, e li controllerei con il 10. Poi sceglierei **un solo messaggio**, la spedizione gratuita o la consegna, e lo proverei con un test A/B. Se li accendi insieme e le vendite salgono, non saprai mai quale dei due ringraziare.

Dagli almeno due settimane piene prima di tirare le somme, perché chi compra la domenica sera dal divano non si comporta come chi compra il martedì in pausa pranzo. E guarda gli acquisti, non i clic.

## Domande frequenti su Dynamic Yield e pagina prodotto

### Posso usarli se non so programmare?

In gran parte sì. Cambi i nomi, le cifre e i testi, poi guardi il risultato in anteprima. Per l'1, il 7 e l'8 fatti dare una mano da chi segue il sito, perché vanno messi nel suo codice.

### Rallentano la pagina?

Questi no, sono poche righe. A pesare sono le tante campagne lasciate accese e dimenticate, quindi ogni tanto fai pulizia.

### Vanno bene per Shopify o WooCommerce?

Sì, cambiano solo i nomi degli elementi e il modo in cui il sito ti avvisa che un prodotto è finito nel carrello.

### Serve il consenso ai cookie?

Di norma sì, perché Dynamic Yield personalizza in base a quello che fanno le persone. Quando provi una campagna parti sempre da una finestra in incognito e dal banner, come farebbe un cliente nuovo.

Se ne usi uno che qui manca, o se qualcosa non ti torna, scrivimi su [LinkedIn](https://www.linkedin.com/in/gianmarco-m-58ba71167/).

---

*Articolo scritto a titolo personale. Il negozio, i prodotti e i prezzi sono inventati, mentre le funzioni di Dynamic Yield sono quelle della documentazione pubblica linkata nel testo. Prova sempre il codice in anteprima prima di pubblicarlo.*
