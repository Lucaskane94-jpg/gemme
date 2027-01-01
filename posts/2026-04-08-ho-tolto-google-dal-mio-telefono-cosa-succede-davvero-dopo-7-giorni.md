---
title: "Android senza Google: cosa succede dopo 7 giorni"
date: 2026-04-08
updated: 2027-01-01
description: "Ho tolto Chrome, Gmail, Maps, YouTube e Play Store dal mio Android per 7 giorni. Cosa funziona peggio, quali alternative usare e da dove partire."
category: Smartphone, tecnologia, privacy
image: /images/uploads/AdobeStock_506074545-GOOGLE-002-960x640.jpg
image_alt: "Una persona usa la ricerca Google su uno smartphone Android"
tags:
  - privacy
  - dispositivi
---
> **In breve:** si può usare un telefono Android senza le app di Google, e per una settimana l'ho fatto. Per browser, app e password le alternative ci sono. Peggiorano le notifiche, l'accesso ai siti con l'account Google e soprattutto le mappe. Non sparisci da internet, ma cominci a vedere chi parla con chi.

Senza Google, all'inizio, il telefono sembra meno sveglio. Cerchi un ristorante e non hai le recensioni. Apri un sito e il pulsante «Accedi con Google» non ti serve più a niente. Poi passano i giorni, e ti accorgi di quante cose succedevano da sole senza che tu le avessi mai scelte.

Ho tolto dal mio telefono Chrome, Gmail, Maps, YouTube e Play Store, ho eliminato l'account Google dal dispositivo e ho continuato a usarlo normalmente per 7 giorni. Ecco com'è andata, e cosa conviene sapere se vuoi provarci.

[[indice]]

## Si può togliere Google da Android?

In parte sì. Le app che hai installato tu si disinstallano. Quelle già presenti quando hai comprato il telefono spesso no: Google spiega che [alcune app di sistema non si possono eliminare, ma la maggior parte si può disattivare](https://support.google.com/pixelphone/answer/2521768). Una volta disattivate non girano più e non si aggiornano.

Il percorso cambia un po' da una marca all'altra, ma di solito è questo:

1. Apri **Impostazioni**, poi **App**.
2. Scegli l'app, per esempio Chrome.
3. Tocca **Disinstalla** oppure **Disattiva**.

Togliere le app, però, non vuol dire togliere Google da Android. Sotto restano i servizi di sistema, e molte app di altre aziende si appoggiano proprio a quelli. Io li ho disattivati dove il telefono lo permetteva. Per eliminarli del tutto bisogna cambiare sistema operativo, ed è un altro lavoro.

## Le alternative alle app di Google che ho usato

Senza sostituti pronti torni indietro in un giorno. Questi sono i miei.

| Al posto di | Ho usato | Cosa sapere |
| --- | --- | --- |
| Chrome | Firefox | Accetta le estensioni, anche quelle che bloccano la pubblicità |
| Play Store | Aurora Store | Funziona, con qualche limite |
| Google Maps | Organic Maps | Ottima offline, meno in città |
| Password salvate | Proton Pass | Serve un account Proton |
| Backup delle foto | Un NAS | Va configurato a mano |

### Scaricare app senza Play Store

Aurora Store prende le app dal catalogo del Play Store e in modalità anonima usa [un account fittizio condiviso](https://auroraoss.gitbook.io/wiki/troubleshooting-and-faqs/faqs/aurora-store), quindi non serve il tuo.

Ci sono due limiti da conoscere. In anonimo non scarichi le app che hai comprato. E se entri con il tuo account personale rischi che Google te lo blocchi, perché Aurora viola i termini del Play Store: lo scrivono gli stessi sviluppatori. Io l'ho usato senza account Google.

### Le mappe senza Google Maps

![Organic Maps con un percorso a piedi tracciato su una mappa di montagna](/images/uploads/android-senza-google-organic-maps.webp)

[Organic Maps](https://organicmaps.app/) usa i dati di OpenStreetMap, non ha pubblicità e funziona senza connessione. Per la navigazione di base è ottima, e offline è quasi superba, anche perché consuma pochissima batteria.

Poi sei in centro, hai fame e vuoi sapere dove si mangia bene lì intorno. È lì che Google Maps manca: traffico, recensioni, locali aperti adesso. Per me è stata la rinuncia più pesante.

## Vedere chi parla con chi: RethinkDNS

![Schermata di Rethink: 397 app rilevate, 51 liste di blocco attive, DNS e firewall](/images/uploads/android-senza-google-rethinkdns.webp)

Tolte le app di Google, le altre continuano a collegarsi a server di ogni tipo. Per vederlo ho installato [RethinkDNS](https://rethinkdns.com/), un'app gratuita e open source che fa due cose:

- **filtra gli indirizzi** di pubblicità e tracciamento usando liste di blocco;
- **fa da firewall**, cioè ti mostra le connessioni di ogni app e ti permette di bloccarle.

Non richiede permessi di root. Crea una VPN locale, che serve solo a far passare il traffico dall'app e non nasconde il tuo indirizzo IP.

Due avvertenze. Se usi il DNS di Rethink, i nomi dei siti che visiti vengono chiesti ai suoi server: sposti la fiducia, non la elimini. E Android tiene attiva una sola VPN alla volta, quindi un'altra app VPN insieme a questa di norma non funziona.

![Registro delle connessioni di un'app in Rethink, con molti collegamenti a mtalk.google.com](/images/uploads/android-senza-google-registro-connessioni.webp)

La prima volta che apri il registro fa un certo effetto. Un'app del meteo che contatta dieci domini diversi. Giochi pieni di richieste verso la pubblicità. App che parlano anche quando non le stai usando.

Sulla batteria ho notato un consumo leggermente maggiore, niente di più. Rallentamenti evidenti non ne ho visti.

## Cosa è cambiato dopo 7 giorni

### Il telefono è più silenzioso

Meno notifiche inutili, meno suggerimenti comparsi dal nulla. Sembra poco, ma dopo qualche giorno lo prendi in mano perché ti serve, e non perché ti ha chiamato lui.

### Alcune app funzionano peggio

Le notifiche sono meno puntuali, perché molte app usano i servizi di Google per consegnarle. Sparisce anche l'accesso rapido con l'account Google: ti registri con email e password, come una volta.

Il timore più comune riguarda le app della banca. Io non ho avuto problemi, ma possono capitare, quindi prova la tua prima di disattivare tutto.

### Quello che era automatico torna a tuo carico

Backup delle foto, contatti sincronizzati, cronologia: o li rifai a mano o non ci sono più. È il punto in cui molti mollano, e li capisco.

### La batteria non fa miracoli

In alcuni casi migliora un po', in altri resta uguale. Se lo fai solo per quello, lascia stare.

## Da dove partire senza fare danni

1. **Salva prima foto e contatti** fuori dall'account Google, e controlla di riuscire ad aprirli.
2. **Controlla i codici di accesso.** Se usi un'app di Google per la verifica in due passaggi, spostala prima di togliere l'account.
3. **Cambia una cosa alla volta.** Comincia dal browser, poi le password, poi le mappe.
4. **Disattiva, non cancellare.** Se qualcosa smette di funzionare riattivi l'app dalle impostazioni.
5. **Lascia l'account per ultimo**, quando sai già che cosa ti manca.

## Cosa cambia nel 2027 per chi usa app fuori dal Play Store

C'è una novità da tenere d'occhio. Google ha iniziato a chiedere che anche le app installate fuori dal Play Store vengano da [sviluppatori con identità verificata](https://developer.android.com/developer-verification/guides). La regola è partita il 30 settembre 2026 in Brasile, Indonesia, Singapore e Thailandia, e l'estensione agli altri paesi è prevista dal 2027. Per l'Italia non c'è ancora una data precisa.

Google assicura che [installare app da altre fonti resterà possibile](https://support.google.com/android-developer-console/answer/16561738), con una procedura apposita per quelle non verificate. F-Droid, il catalogo di app open source, [è molto critico](https://f-droid.org/en/2026/02/24/open-letter-opposing-developer-verification.html) e teme un Android più chiuso. Se pensi di fare questa prova, è un motivo in più per informarti adesso.

## Ne vale la pena?

Se cerchi la comodità, no. Google è comodo proprio perché fa tante cose al posto tuo.

Se invece vuoi capire come funziona l'oggetto che hai in tasca tutto il giorno, una settimana basta. Non serve arrivare al telefono «senza Google al cento per cento». Basta sapere che cosa hai acceso, e decidere tu che cosa spegnere.

Se il tema ti interessa, ho scritto anche di [perché creare da soli le proprie app aiuta la privacy](/2026-04-21-vibe-coding-perche-creare-app-da-soli-e-un-atto-di-resistenza-digitale-e-di-privacy.html) e di [occhiali smart pensati senza fotocamera](/2026-12-27-even-realities-storia-occhiali-smart-senza-fotocamera.html). Per i siti, invece, c'è [Svelo](/svelo/): mostra che cosa parte prima e dopo il banner dei cookie.

---

*Articolo pubblicato ad aprile 2026 e aggiornato il 1° gennaio 2027 con le novità su Android e le istruzioni pratiche.*
