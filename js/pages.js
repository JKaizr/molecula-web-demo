
(function () {

  document.querySelectorAll('[data-st9]').forEach(function (list) {
    var sec = list.closest('.st9');
    var items = list.querySelectorAll('.st9__item');
    var shots = sec ? sec.querySelectorAll('[data-st9-shot]') : [];
    function open(i) {
      items.forEach(function (it, k) {
        var on = k === i;
        it.classList.toggle('is-on', on);
        var b = it.querySelector('.st9__btn'); if (b) b.setAttribute('aria-expanded', on ? 'true' : 'false');
      });
      shots.forEach(function (s) { s.classList.toggle('is-on', +s.dataset.st9Shot === i); });
    }
    list.querySelectorAll('.st9__btn').forEach(function (b) {
      b.addEventListener('click', function () { open(+b.dataset.st9I); });
    });
  });

  document.querySelectorAll('[data-rv9]').forEach(function (box) {
    var li = box.querySelectorAll('.rv9__list > li');
    var count = box.querySelector('[data-rv9-count]');
    var bar = box.querySelector('[data-rv9-bar]');
    var play = box.querySelector('[data-rv9-play]');
    var DUR = 9000, i = 0, elapsed = 0, last = 0, held = false, stopped = false, seen = false;
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function paint(p) { if (bar) bar.style.transform = 'scaleX(' + p + ')'; }
    function show(n) {
      i = (n + li.length) % li.length;
      li.forEach(function (x, k) { x.classList.toggle('is-on', k === i); x.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
      if (count) count.textContent = (i + 1) + ' / ' + li.length;
      elapsed = 0; paint(0);
    }
    function running() { return !calm && !stopped && !held && seen && !document.hidden; }
    function tick(now) {
      var dt = last ? now - last : 0; last = now;
      if (running()) { elapsed += dt; if (elapsed >= DUR) show(i + 1); else paint(elapsed / DUR); }
      requestAnimationFrame(tick);
    }
    function hold(on) { held = on; }
    function stop() { stopped = true; paint(0); if (play) { play.setAttribute('aria-pressed', 'true'); play.setAttribute('aria-label', 'Spustit střídání recenzí'); } }
    box.querySelectorAll('[data-rv9-dir]').forEach(function (b) {
      b.addEventListener('click', function () { stop(); show(i + +b.dataset.rv9Dir); });
    });
    if (play) {
      if (calm) play.hidden = true;
      play.addEventListener('click', function () {
        if (stopped) { stopped = false; elapsed = 0; play.setAttribute('aria-pressed', 'false'); play.setAttribute('aria-label', 'Zastavit střídání recenzí'); }
        else stop();
      });
    }
    box.addEventListener('mouseenter', function () { hold(true); });
    box.addEventListener('mouseleave', function () { hold(false); });
    box.addEventListener('focusin', function () { hold(true); });
    box.addEventListener('focusout', function () { hold(false); });
    var x0 = null;
    box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; hold(true); }, { passive: true });
    box.addEventListener('touchend', function (e) {
      hold(false);
      if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) { stop(); show(i + (dx < 0 ? 1 : -1)); }
    }, { passive: true });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (e) { seen = e.isIntersecting; }); }, { threshold: .5 }).observe(box);
    else seen = true;
    show(0);
    if (calm) { if (box.querySelector('.rv9__bar')) box.querySelector('.rv9__bar').hidden = true; }
    else requestAnimationFrame(tick);
  });
})();

(function () {
  var links = document.querySelectorAll('.jump9__row a');
  if (!links.length || !('IntersectionObserver' in window)) return;
  var map = {};
  links.forEach(function (a) { var t = document.querySelector(a.getAttribute('href')); if (t) map[t.id] = a; });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      links.forEach(function (a) { a.classList.remove('is-here'); a.removeAttribute('aria-current'); });
      var a = map[e.target.id]; if (a) { a.classList.add('is-here'); a.setAttribute('aria-current', 'true'); var r = a.parentElement.parentElement; if (r.scrollWidth > r.clientWidth) r.scrollTo({ left: a.parentElement.offsetLeft - r.offsetLeft - 20, behavior: 'smooth' }); }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  Object.keys(map).forEach(function (id) { io.observe(document.getElementById(id)); });
})();

(function () {
  var q = document.querySelector('[data-fs9]'); if (!q) return;
  var status = document.querySelector('[data-fs9-status]');
  var faq = document.querySelector('.m-faq');
  var items = faq ? faq.querySelectorAll('.x-qa > details') : [];
  var norm = function (t) { return t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var data = Array.prototype.map.call(items, function (d) { return { d: d, t: norm(d.textContent) }; });
  q.addEventListener('input', function () {
    var v = norm(q.value.trim()); var w = v.split(/\s+/).filter(Boolean).map(function (t) { return t.length > 4 ? t.slice(0, t.length - 2) : t; }); var n = 0;
    data.forEach(function (x) { var hit = !v || w.every(function (t) { return x.t.indexOf(t) > -1; }); x.d.hidden = !hit; if (hit) n++; if (v && hit) x.d.open = true; if (!v) x.d.open = false; });
    faq.querySelectorAll('.x-qa').forEach(function (g) {
      var any = g.querySelector('details:not([hidden])'); g.hidden = !any;
      var h = g.previousElementSibling; if (h && h.classList.contains('faq7__h')) h.hidden = !any;
    });
    if (!v) status.textContent = '';
    else if (n) status.textContent = n === 1 ? 'Našli jsme 1 otázku.' : (n < 5 ? 'Našli jsme ' + n + ' otázky.' : 'Našli jsme ' + n + ' otázek.');
    else status.innerHTML = 'K tomu tu odpověď nemáme. <a href="#napiste">Napište nám</a>.';
  });
})();

(function () {
  var AS = 'https://apps.apple.com/cz/app/molecula-kontrola-interakc%C3%AD/id6508168997';
  var GP = 'https://play.google.com/store/apps/details?id=cz.molecula.app';
  var ua = navigator.userAgent || '';
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var android = /Android/.test(ua);
  var os = ios ? 'ios' : (android ? 'android' : '');
  document.documentElement.dataset.os = os || 'other';
  var ICO_AS = '<svg class="btn--store__ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.4 12.6C16.4 10.3 18.3 9.2 18.4 9.1C17.3 7.5 15.6 7.3 15 7.3C13.6 7.2 12.2 8.2 11.5 8.2C10.8 8.2 9.7 7.3 8.5 7.4C7 7.4 5.5 8.3 4.7 9.7C3.1 12.5 4.3 16.7 5.9 19C6.7 20.1 7.6 21.4 8.8 21.3C10 21.3 10.4 20.6 11.8 20.6C13.2 20.6 13.6 21.3 14.8 21.3C16.1 21.3 16.9 20.2 17.6 19C18.5 17.7 18.9 16.4 18.9 16.4C18.9 16.4 16.4 15.4 16.4 12.6ZM14.2 5.8C14.8 5 15.3 4 15.2 3C14.3 3 13.2 3.6 12.5 4.4C11.9 5.1 11.4 6.1 11.5 7.1C12.5 7.2 13.5 6.6 14.2 5.8Z"/></svg>';
  var ICO_GP = '<svg class="btn--store__ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 3.5V20.5L13.5 12L4 3.5ZM14.6 13L17.2 15.4L6.5 21.4L14.6 13ZM14.6 11L6.5 2.6L17.2 8.6L14.6 11ZM18.3 9.9L21 11.4C21.8 11.9 21.8 12.6 21 13.1L18.3 14.6L15.5 12.2L18.3 9.9Z"/></svg>';
  var ICO_QR = '<svg class="qr9-ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="6" height="6" rx="1.2"/><rect x="14.5" y="3.5" width="6" height="6" rx="1.2"/><rect x="3.5" y="14.5" width="6" height="6" rx="1.2"/><path d="M14.5 14.5h2.5v2.5M20.5 14.5v.01M14.5 20.5h.01M17.5 20.5h3v-3"/></svg>';
  var NEW = '<span class="sr-only"> (otevře se v novém panelu)</span>';
  var btnAS = '<a class="btn btn--primary btn--store" data-store="ios" href="' + AS + '" target="_blank" rel="noopener">' + ICO_AS + '<span><small>Stáhnout v</small><b>App Store</b></span>' + NEW + '</a>';
  var btnGP = '<a class="btn btn--primary btn--store" data-store="android" href="' + GP + '" target="_blank" rel="noopener">' + ICO_GP + '<span><small>Stáhnout na</small><b>Google Play</b></span>' + NEW + '</a>';

  var dlg = document.createElement('dialog');
  dlg.className = 'dl9';
  dlg.setAttribute('aria-labelledby', 'dl9-h');
  dlg.innerHTML =
    '<button type="button" class="dl9__x" aria-label="Zavřít" data-dl9-close><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>' +
    '<div class="dl9__qr"><img src="img/qr-molecula.svg" alt="QR kód ke stažení aplikace Molecula" width="168" height="168"></div>' +
    '<div class="dl9__copy">' +
      '<h2 id="dl9-h">Stáhněte si Moleculu</h2>' +
      '<p class="dl9__lead dl9__lead--desk">Namiřte fotoaparát telefonu na QR kód. Otevře se obchod s aplikacemi pro váš telefon.</p>' +
      '<p class="dl9__lead dl9__lead--mob">Zdarma pro iPhone i Android. Vyberte obchod pro svůj telefon.</p>' +
      '<div class="dl9__stores">' + (os === 'android' ? btnGP + btnAS : btnAS + btnGP) + '</div>' +
      '<ul class="dl9__rate"><li><b>5,0</b><span class="h6__stars"><i></i><i></i><i></i><i></i><i></i></span><span>App Store</span></li><li><b>4,2</b><span class="h6__stars" style="--fill:84%"><i></i><i></i><i></i><i></i><i></i></span><span>Google Play</span></li></ul>' +
    '</div>';
  document.body.appendChild(dlg);
  var opener = null;
  function openDl(e) {
    if (e) e.preventDefault();
    opener = document.activeElement;
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    document.documentElement.classList.add('dl9-open');
  }
  function closeDl() { if (dlg.open) dlg.close(); }
  dlg.addEventListener('close', function () { document.documentElement.classList.remove('dl9-open'); if (opener && opener.focus) opener.focus(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('[data-dl9-close]')) closeDl(); });

  document.querySelectorAll('.nav__actions .btn').forEach(function (b) {
    if (/Stáhnout/.test(b.textContent)) {
      b.classList.add('nav9-get');
      b.innerHTML = ICO_QR + '<span>Stáhnout aplikaci</span>';
      b.setAttribute('aria-haspopup', 'dialog');
      b.addEventListener('click', openDl);
    }
  });

  var bar = document.querySelector('body > nav.actionbar .btn:not([data-wl-open])');
  if (bar) {
    if (os) {
      bar.href = os === 'ios' ? AS : GP; bar.target = '_blank'; bar.rel = 'noopener';
      bar.innerHTML = (os === 'ios' ? ICO_AS + '<span>Stáhnout v App Store</span>' : ICO_GP + '<span>Stáhnout na Google Play</span>') + NEW;
      bar.classList.add('bar9-store');
    } else {
      bar.setAttribute('aria-haspopup', 'dialog');
      bar.addEventListener('click', openDl);
    }
  }

  document.querySelectorAll('[data-stores]').forEach(function (box) {
    box.querySelectorAll('a').forEach(function (a) { a.dataset.store = /apple/.test(a.href) ? 'ios' : 'android'; });
    if (os) box.classList.add('is-' + os);
  });

  document.querySelectorAll('main a.btn[href="#stahnout"]').forEach(function (a) {
    if (os) { a.href = os === 'ios' ? AS : GP; a.target = '_blank'; a.rel = 'noopener'; a.insertAdjacentHTML('beforeend', NEW); }
    else { a.setAttribute('aria-haspopup', 'dialog'); a.addEventListener('click', openDl); }
  });
})();

(function () {
  var root = document.documentElement, page = document.querySelector('.ol9');
  if (!page) return;
  var q = new URLSearchParams(location.search), KEY = 'ol9:' + location.pathname;

  var p = new URLSearchParams(location.search); ['stav', 'krok', 'app', 'nc'].forEach(function (k) { p.delete(k); });
  var odkaz = p.toString();

  var kod = (location.pathname.match(/\/kod\/([^\/?#]+)/) || [])[1] || q.get('kod');
  page.querySelectorAll('[data-ol9-scheme]').forEach(function (a) {
    var base = a.getAttribute('data-ol9-scheme');
    if (/\/kod$/.test(base)) { if (q.get('stav') === 'bez-kodu') a.href = base; else if (kod) a.href = base + '/' + encodeURIComponent(decodeURIComponent(kod)); }
    else if (odkaz) a.href = base + '?' + odkaz;
  });

  var text = page.querySelector('[data-ol9-text]');
  var stav = function (s) {
    var t = s && page.querySelector('template[data-ol9-stav="' + CSS.escape(s) + '"]');
    if (!t) return;
    var c = t.content.cloneNode(true), dl = c.querySelector('dl');
    if (dl) { page.querySelector('[data-ol9-info]').replaceChildren.apply(page.querySelector('[data-ol9-info]'), Array.from(dl.children)); dl.remove(); }
    text.replaceChildren(c); root.setAttribute('data-ol9-stav', s);
  };
  stav(q.get('stav'));

  var krok2 = function () { root.setAttribute('data-ol9-krok', '2'); };
  var ulozeno = false;
  try { ulozeno = sessionStorage.getItem(KEY) === '2'; } catch (e) {}
  if (q.get('krok') === '2' || ulozeno) krok2();
  var ma = function () { root.setAttribute('data-ol9-app', 'ma'); krok2(); };
  if (q.get('app') === 'ano') ma();
  else if (navigator.getInstalledRelatedApps) navigator.getInstalledRelatedApps().then(function (l) { if (l.length) ma(); }, function () {});
  page.querySelectorAll('.ol9__stores a, .ol9__act[data-ol9-krok="2"] .ol9__alt a').forEach(function (a) {
    a.addEventListener('click', function () {
      root.removeAttribute('data-ol9-app');
      try { sessionStorage.setItem(KEY, '2'); } catch (e) {}
      setTimeout(krok2, 800);
    });
  });

  page.querySelectorAll('.ol9__act [data-ol9-scheme]').forEach(function (a) {
    a.addEventListener('click', function () {
      var m = a.closest('.ol9__act').querySelector('.ol9__fail span');
      var t = setTimeout(function () { m.hidden = false; }, 2000);
      document.addEventListener('visibilitychange', function () { if (document.hidden) { clearTimeout(t); m.hidden = true; } }, { once: true });
    });
  });

  var val = page.querySelector('[data-ol9-code]');
  if (val && kod) {
    var k = decodeURIComponent(kod).toUpperCase(), b = val.closest('[data-copy]');
    val.textContent = k; b.setAttribute('data-copy', k); b.setAttribute('aria-label', 'Zkopírovat kód ' + k);
  }
})();
