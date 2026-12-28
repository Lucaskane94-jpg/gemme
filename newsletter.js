// Box newsletter: invia l'indirizzo al modulo Brevo (doppia conferma via email) senza lasciare la pagina.
// Nessuna chiave API qui: l'indirizzo del modulo è pubblico. Senza JavaScript il modulo funziona comunque.
(function () {
  document.querySelectorAll('.nl-form').forEach(function (form) {
    var msg = form.parentNode.querySelector('.nl-msg');
    var btn = form.querySelector('button');
    var label = btn.textContent;
    function say(text, ok) { msg.textContent = text; msg.className = 'nl-msg ' + (ok ? 'ok' : 'err'); }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (btn.disabled) return;
      btn.disabled = true;
      btn.textContent = 'Invio…';
      msg.textContent = '';
      var data = new FormData(form);
      fetch(form.action + '?isAjax=1', { method: 'POST', body: data })
        .then(function (r) { return r.json(); })
        .then(function (r) {
          if (r && r.success) {
            form.hidden = true;
            say('Quasi fatto: apri l’email che ti ho mandato e conferma l’iscrizione. Se non la vedi, guarda nello spam.', true);
            window.dataLayer = window.dataLayer || [];
            window.dataLayer.push({ event: 'newsletter_signup', newsletter_page: location.pathname });
            // Evento GA4: parte solo se l'utente ha accettato i cookie analitici (GTM caricato).
            // Non creare un tag GA4 in GTM per lo stesso evento, altrimenti si conta due volte.
            if (window.__gtmLoaded && typeof window.gtag === 'function') {
              window.gtag('event', 'newsletter_signup', { newsletter_page: location.pathname, send_to: 'G-7X5JFNT27Q' });
            }
          } else {
            say(r && r.errors && r.errors.EMAIL ? 'Controlla l’indirizzo email e riprova.' : 'Iscrizione non riuscita. Riprova tra poco.', false);
          }
        })
        .catch(function () { say('Iscrizione non riuscita. Riprova tra poco.', false); })
        .then(function () { btn.disabled = false; btn.textContent = label; });
    });
  });
})();
