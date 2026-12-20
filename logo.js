/* Logo GM: un solido che di fronte è una G e di lato una M.
   Parte solo a pagina caricata; niente animazione con riduzione movimento o risparmio dati. */
(function () {
  var mq = matchMedia('(prefers-reduced-motion: reduce)'), c = navigator.connection;
  if (mq.matches || (c && (c.saveData || /2g/.test(c.effectiveType || '')))) return;
  var N = 25, els = [].slice.call(document.querySelectorAll('.gm[data-spin]'));
  function ease(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  // [durata ms, da, a]: 0 = G, .5 = GM, 1 = M
  var STEPS = [[700, .5, 1], [260, 1, 1], [1150, 1, 0], [260, 0, 0], [700, 0, .5]];
  function setup(el) {
    var cols = +el.dataset.cols, rows = Math.ceil(N / cols), img = new Image(), busy = false, last = -1, s = document.createElement('i');
    function show(p) {
      var f = Math.round(p * (N - 1)); if (f === last) return; last = f;
      s.style.backgroundPosition = (f % cols) / (cols - 1) * 100 + '% ' + (rows > 1 ? Math.floor(f / cols) / (rows - 1) * 100 : 0) + '%';
    }
    function spin(done) {
      if (busy) return; busy = true; el.classList.add('on');
      var i = 0, t0 = null;
      requestAnimationFrame(function tick(t) {
        if (t0 === null) t0 = t;
        var k = STEPS[i], x = Math.min(1, (t - t0) / k[0]);
        show(k[1] + (k[2] - k[1]) * ease(x));
        if (x === 1) { i++; t0 = t; }
        if (i < STEPS.length) return requestAnimationFrame(tick);
        busy = false; if (done) done(); else el.classList.remove('on');
      });
    }
    img.onload = function () {
      s.style.cssText = 'background-image:url(' + img.src + ');background-size:' + cols * 100 + '% ' + rows * 100 + '%';
      show(.5); el.appendChild(s);
      if (el.dataset.spin === 'scroll') {
        var ask = false, sync = function () {
          ask = false; if (busy) return;
          var p = Math.min(1, scrollY / (innerHeight * .55)); el.classList.toggle('on', p > 0); show(.5 + p / 2);
        };
        spin(sync);
        addEventListener('scroll', function () { if (!ask) { ask = true; requestAnimationFrame(sync); } }, { passive: true });
      } else {
        var a = el.closest('a') || el, seen;
        a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') spin(); });
        a.addEventListener('focus', function () { if (a.matches(':focus-visible')) spin(); });
        try { seen = sessionStorage.getItem('gm'); sessionStorage.setItem('gm', '1'); } catch (e) {}
        if (!seen) spin();
      }
    };
    img.src = el.dataset.src;
  }
  function go() { (window.requestIdleCallback || function (f) { setTimeout(f, 300); })(function () { els.forEach(function (el) {
    // in home gira quello grande: lo sprite della barra arriva solo se ci passi sopra
    if (el.dataset.spin === 'hover' && document.querySelector('.gm-hero')) (el.closest('a') || el).addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { sessionStorage.removeItem('gm'); setup(el); } }, { once: true });
    else setup(el);
  }); }, { timeout: 2000 }); }
  if (document.readyState === 'complete') go(); else addEventListener('load', go);
})();
