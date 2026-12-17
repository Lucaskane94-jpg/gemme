// Banner dei cookie + Google Consent Mode v2.
// Google Tag Manager parte SOLO dopo che l'utente accetta i cookie analitici:
// prima del consenso il sito non contatta Google.
(function () {
  var GTM_ID = 'GTM-TMD97R2M';
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  function loadGTM() {
    if (window.__gtmLoaded) return;
    window.__gtmLoaded = true;
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID;
    document.head.appendChild(s);
  }

  function applyConsent() {
    var ok = CookieConsent.acceptedCategory('analytics');
    gtag('consent', 'update', { analytics_storage: ok ? 'granted' : 'denied' });
    window.dataLayer.push({ event: 'cookie_consent_analytics', analytics_storage: ok ? 'granted' : 'denied' });
    if (ok) loadGTM();
  }

  window.addEventListener('load', function () {
    CookieConsent.run({
      guiOptions: {
        consentModal: { layout: 'box', position: 'bottom left', equalWeightButtons: true },
        preferencesModal: { equalWeightButtons: true }
      },
      categories: {
        necessary: { enabled: true, readOnly: true },
        analytics: {}
      },
      onConsent: applyConsent,
      onChange: applyConsent,
      language: {
        default: 'it',
        translations: {
          it: {
            consentModal: {
              title: 'Utilizziamo i cookie',
              description: 'Questo sito usa cookie analitici per capire come viene usato. Si attivano solo se li accetti: puoi rifiutarli con un clic. <a href="/cookie-policy.html">Cookie policy</a>',
              acceptAllBtn: 'Accetta tutti',
              acceptNecessaryBtn: 'Rifiuta',
              showPreferencesBtn: 'Gestisci preferenze'
            },
            preferencesModal: {
              title: 'Preferenze cookie',
              acceptAllBtn: 'Accetta tutti',
              acceptNecessaryBtn: 'Rifiuta tutti',
              savePreferencesBtn: 'Salva preferenze',
              closeIconLabel: 'Chiudi',
              sections: [
                {
                  title: 'Cookie necessari',
                  description: 'Servono al funzionamento del sito e non si possono disattivare.',
                  linkedCategory: 'necessary'
                },
                {
                  title: 'Cookie analitici',
                  description: 'Ci aiutano a capire come viene usato il sito tramite Google Analytics. Si attivano solo con il tuo consenso.',
                  linkedCategory: 'analytics'
                }
              ]
            }
          }
        }
      }
    });
  });
})();
