/*
  Molecula web · kolo 7: drobné interakce společné pro celý web.
  - plynulé rozbalování otázek (.x-qa details), s ohledem na omezený pohyb
  - kopírování do schránky ([data-copy]) s potvrzením
  - rychlé kotvy FAQ: zvýraznění kategorie, ve které právě jste
  - obsah právních dokumentů: na telefonu sbalený
  - blog: filtr podle témat a „Zobrazit další články“, prázdný stav (i pro neznámé ?tema=)
  - kolo 8: stažení aplikace podle platformy, souhlas s cookies, newsletter, prázdný košík
*/
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- otázky: plynulé rozbalení a sbalení ---------- */
  document.querySelectorAll('.x-qa details').forEach(function (d) {
    var sum = d.querySelector('summary');
    if (!sum) return;
    var body = document.createElement('div');
    body.className = 'x-qa__body';
    while (sum.nextSibling) body.appendChild(sum.nextSibling);
    d.appendChild(body);
    if (reduce) return;
    var anim = null;
    sum.addEventListener('click', function (e) {
      e.preventDefault();
      if (anim) anim.cancel();
      var opening = !d.open;
      var from = d.offsetHeight;
      if (opening) d.open = true;
      var to = opening ? sum.offsetHeight + body.offsetHeight : sum.offsetHeight;
      d.classList.toggle('is-opening', opening);
      d.classList.toggle('is-closing', !opening);
      anim = d.animate({ height: [from + 'px', to + 'px'] }, { duration: opening ? 420 : 320, easing: 'cubic-bezier(.22, 1, .36, 1)' });
      d.style.overflow = 'hidden';
      anim.onfinish = function () {
        if (!opening) d.open = false;
        d.style.overflow = '';
        d.classList.remove('is-opening', 'is-closing');
        anim = null;
      };
      anim.oncancel = function () { d.style.overflow = ''; };
    });
  });

  /* ---------- kopírování do schránky ---------- */
  var toast = document.querySelector('.m-toast');
  function ensureToast() {
    if (toast) return toast;
    toast = document.createElement('div');
    toast.className = 'm-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.hidden = true;
    document.body.appendChild(toast);
    return toast;
  }
  function fallbackCopy(v) {
    var t = document.createElement('textarea');
    t.value = v; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); } catch (e) {}
    t.remove();
  }
  var tm;
  function showToast(msg) {
    var t = ensureToast();
    // v otevřeném okně (dialog v horní vrstvě) musí být toast uvnitř okna, jinak leží pod závojem
    var host = document.querySelector('dialog[open]') || document.body;
    if (t.parentNode !== host) host.appendChild(t);
    t.textContent = msg; t.hidden = false; clearTimeout(tm); tm = setTimeout(function () { t.hidden = true; }, 2600);
  }
  document.querySelectorAll('[data-copy], [data-copy-url]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.hasAttribute('data-copy-url') ? location.href.split('#')[0] : b.getAttribute('data-copy');
      var label = b.querySelector('.m-copy__t');
      var done = function () {
        b.classList.add('is-done');
        if (label) label.textContent = 'Zkopírováno';
        var t = ensureToast();
        t.textContent = b.hasAttribute('data-copy-url') ? 'Odkaz na článek je ve schránce' : 'Zkopírováno: ' + v;
        t.hidden = false;
        clearTimeout(tm);
        tm = setTimeout(function () {
          t.hidden = true;
          b.classList.remove('is-done');
          if (label) label.textContent = b.hasAttribute('data-copy-url') ? 'Kopírovat odkaz' : 'Kopírovat';
        }, 2200);
      };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(v).then(done, function () { fallbackCopy(v); done(); });
      else { fallbackCopy(v); done(); }
    });
  });

  /* ---------- FAQ: rychlé kotvy ---------- */
  var chips = Array.prototype.slice.call(document.querySelectorAll('.faq7__nav a[href^="#"]'));
  if (chips.length) {
    var heads = chips.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    var current = null, ticking = false, clicked = null;
    chips.forEach(function (a, i) { a.addEventListener('click', function () { clicked = i; if (current) current.removeAttribute('aria-current'); a.setAttribute('aria-current', 'true'); current = a; setTimeout(function () { clicked = null; }, 1200); }); });
    var spy = function () {
      ticking = false;
      if (clicked != null) return;
      var line = window.innerHeight * 0.4, idx = 0;
      heads.forEach(function (h, i) { if (h && h.getBoundingClientRect().top < line) idx = i; });
      // u konce stránky poslední kategorie nedojede k čáře: vezmi tu, na kterou jste klikli, nebo poslední viditelnou
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) { heads.forEach(function (h, i) { if (h && h.getBoundingClientRect().top < window.innerHeight * 0.85) idx = Math.max(idx, clicked != null ? Math.min(i, clicked) : i); }); }
      var a = chips[idx];
      if (a === current) return;
      if (current) current.removeAttribute('aria-current');
      a.setAttribute('aria-current', 'true');
      current = a;
      var bar = a.closest('ul');
      if (bar && bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: a.parentElement.offsetLeft - 16, behavior: reduce ? 'auto' : 'smooth' });
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; setTimeout(spy, 60); } }, { passive: true });
    spy();
  }

  /* ---------- právní dokumenty: obsah na telefonu sbalený ---------- */
  var mqDoc = window.matchMedia('(max-width: 1023px)');
  document.querySelectorAll('.tx-fold').forEach(function (f) {
    var sync = function () { f.open = !mqDoc.matches; };
    sync();
    if (mqDoc.addEventListener) mqDoc.addEventListener('change', sync);
    f.querySelectorAll('a[href^="#"]').forEach(function (a) { a.addEventListener('click', function () { if (mqDoc.matches) f.open = false; }); });
  });

  /* ---------- blog: témata a další články ---------- */
  var list = document.querySelector('[data-blog-list]');
  if (list) {
    var items = Array.prototype.slice.call(list.querySelectorAll('[data-topic]'));
    var buttons = document.querySelectorAll('[data-filter]');
    var more = document.querySelector('[data-blog-more]');
    var empty = document.querySelector('[data-blog-empty]');
    var count = document.querySelector('[data-blog-count]');
    var step = parseInt(list.getAttribute('data-step') || '6', 10);
    var shown = step, topic = 'vse';
    var render = function () {
      var match = items.filter(function (it) { return topic === 'vse' || it.getAttribute('data-topic') === topic; });
      items.forEach(function (it) { it.hidden = true; });
      match.forEach(function (it, i) { it.hidden = i >= shown; if (!it.hidden && !reduce) { it.classList.remove('is-in'); void it.offsetWidth; it.classList.add('is-in'); } });
      if (more) more.hidden = match.length <= shown;
      if (empty) empty.hidden = match.length > 0;
      if (count) count.textContent = match.length === 1 ? '1 článek' : (match.length >= 2 && match.length <= 4 ? match.length + ' články' : match.length + ' článků');
    };
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        topic = b.getAttribute('data-filter');
        shown = step;
        buttons.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        render();
        if (history.replaceState) history.replaceState(null, '', topic === 'vse' ? location.pathname : '?tema=' + topic);
      });
    });
    if (more) more.addEventListener('click', function () {
      var firstNew = shown;
      shown += step;
      render();
      var vis = items.filter(function (it) { return !it.hidden; });
      var target = vis[firstNew] && vis[firstNew].querySelector('a');
      if (target) target.focus({ preventScroll: true });
    });
    var reset = document.querySelector('[data-filter-reset]');
    if (reset) reset.addEventListener('click', function () { var all = document.querySelector('[data-filter="vse"]'); if (all) { all.click(); all.focus(); } });
    var q = new URLSearchParams(location.search).get('tema');
    var start = q && document.querySelector('[data-filter="' + q + '"]');
    if (start) {
      start.click();
      // kolo 8.1: na telefonu je řada témat posuvná; vybrané téma z adresy posuneme do zorného pole
      var row = start.parentElement;
      while (row && row !== document.body && row.scrollWidth <= row.clientWidth) row = row.parentElement;
      if (row && row !== document.body) {
        var rb = row.getBoundingClientRect(), sb = start.getBoundingClientRect();
        row.scrollLeft += (sb.left - rb.left) - (rb.width - sb.width) / 2;
      }
    }
    else if (q) { topic = q; buttons.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); render(); }
    else render();
  }

  /* ---------- kolo 8: stažení aplikace podle platformy ----------
     iPhone/iPad → App Store, Android → Google Play. Jinde (hlavně počítač) zůstává odkaz na #stahnout,
     tedy na patičku s QR kódem. Odkaz se přepíše hned po načtení, takže funguje i podržení a kopírování. */
  var STORE = {
    ios: 'https://apps.apple.com/cz/app/molecula-kontrola-interakc%C3%AD/id6508168997',
    android: 'https://play.google.com/store/apps/details?id=cz.molecula.app'
  };
  var ua = navigator.userAgent || '';
  var platform = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'ios'
    : /Android/i.test(ua) ? 'android' : '';
  if (platform) {
    document.documentElement.setAttribute('data-platform', platform);
    document.querySelectorAll('a[href="#stahnout"], a[href$="index.html#stahnout"]').forEach(function (a) {
      a.href = STORE[platform];
      a.setAttribute('data-store', platform);
    });
  }

  /* ---------- kolo 8: souhlas s cookies ----------
     Lišta při první návštěvě, „Jen nezbytné“ stejně snadné jako „Přijmout vše“. Volba se drží v localStorage
     (na ostrém webu cookie s verzí a datem). Kdekoli na webu otevře nastavení [data-cc-open]. */
  var CC_KEY = 'molecula-cookies', CC_VER = 1;
  var ccRead = function () { try { var v = JSON.parse(localStorage.getItem(CC_KEY)); return v && v.v === CC_VER ? v : null; } catch (e) { return null; } };
  var ccSave = function (a, m) {
    var v = { v: CC_VER, analytika: !!a, marketing: !!m, cas: new Date().toISOString() };
    try { localStorage.setItem(CC_KEY, JSON.stringify(v)); } catch (e) {}
    window.moleculaConsent = v;
    document.dispatchEvent(new CustomEvent('molecula:consent', { detail: v }));
    return v;
  };
  window.moleculaConsent = ccRead();
  var ccBar = null, ccDlg = null;
  var ccClose = function () { if (ccBar) { ccBar.remove(); ccBar = null; document.documentElement.classList.remove('has-cc'); } };
  var ccDialog = function () {
    if (!ccDlg) {
      ccDlg = document.createElement('dialog');
      ccDlg.className = 'cc7-dlg';
      ccDlg.setAttribute('aria-labelledby', 'cc-dlg-h');
      ccDlg.innerHTML =
        '<form method="dialog" class="cc7-dlg__in">' +
        '<div class="cc7-dlg__head"><h2 id="cc-dlg-h">Nastavení cookies</h2><button type="submit" value="zavrit" class="cc7-dlg__x" aria-label="Zavřít nastavení"><svg class="hi" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg></button></div>' +
        '<p class="cc7-dlg__lead">Vyberte, které cookies smíme používat. Volbu můžete kdykoli změnit v&nbsp;patičce webu.</p>' +
        '<ul class="cc7-dlg__list">' +
        '<li><div><b>Nezbytné</b><p>Bez nich web nefunguje: pamatují si obsah košíku a&nbsp;tuto volbu.</p></div><span class="cc7-dlg__on">Vždy zapnuté</span></li>' +
        '<li><div><b id="cc-a-l">Analytické</b><p>Ukážou nám, které stránky se čtou a&nbsp;kde web nefunguje, jak má.</p></div><span class="cc7-sw"><input type="checkbox" role="switch" id="cc-a" aria-labelledby="cc-a-l"><i aria-hidden="true"></i></span></li>' +
        '<li><div><b id="cc-m-l">Marketingové</b><p>Měří kampaně a&nbsp;dovolí ukázat vám reklamu Moleculy na jiných webech. Nikdy podle údajů o&nbsp;zdraví.</p></div><span class="cc7-sw"><input type="checkbox" role="switch" id="cc-m" aria-labelledby="cc-m-l"><i aria-hidden="true"></i></span></li>' +
        '</ul>' +
        '<div class="cc7-dlg__act"><button type="submit" value="ulozit" class="btn btn--secondary">Uložit nastavení</button><button type="submit" value="vse" class="btn btn--primary">Přijmout vše</button></div>' +
        '<p class="cc7-dlg__more"><a href="cookies.html">Zásady cookies</a> · <a href="ochrana-osobnich-udaju.html">Ochrana osobních údajů</a></p>' +
        '</form>';
      document.body.appendChild(ccDlg);
      ccDlg.addEventListener('close', function () {
        var r = ccDlg.returnValue;
        if (r === 'vse') ccSave(true, true);
        else if (r === 'ulozit') ccSave(ccDlg.querySelector('#cc-a').checked, ccDlg.querySelector('#cc-m').checked);
        else return;
        ccClose();
        showToast(r === 'vse' ? 'Uloženo. Povolili jste všechny cookies.' : 'Nastavení cookies je uložené.');
      });
    }
    var cur = ccRead() || { analytika: false, marketing: false };
    ccDlg.querySelector('#cc-a').checked = cur.analytika;
    ccDlg.querySelector('#cc-m').checked = cur.marketing;
    ccDlg.returnValue = '';
    if (ccDlg.showModal) ccDlg.showModal(); else ccDlg.setAttribute('open', '');
  };
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-cc-open]');
    if (t) { e.preventDefault(); ccDialog(); }
  });
  if (!window.moleculaConsent && !/[?&]bez-cookies-listy/.test(location.search)) {
    ccBar = document.createElement('section');
    ccBar.className = 'cc7';
    ccBar.setAttribute('aria-labelledby', 'cc-h');
    ccBar.innerHTML =
      '<div class="cc7__in">' +
      '<div class="cc7__txt"><h2 id="cc-h">Cookies na tomhle webu</h2><p>Nezbytné cookies web potřebuje, aby fungoval. Analytické a&nbsp;marketingové použijeme jen s&nbsp;vaším souhlasem. <a href="cookies.html">Více o&nbsp;cookies</a></p></div>' +
      '<div class="cc7__act"><button type="button" class="btn btn--secondary cc7__set" data-cc-open>Nastavit</button><button type="button" class="btn btn--primary" data-cc="nezbytne">Jen nezbytné</button><button type="button" class="btn btn--primary" data-cc="vse">Přijmout vše</button></div>' +
      '</div>';
    document.body.appendChild(ccBar);
    document.documentElement.classList.add('has-cc');
    ccBar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-cc]');
      if (!b) return;
      ccSave(b.getAttribute('data-cc') === 'vse', b.getAttribute('data-cc') === 'vse');
      ccClose();
    });
  }

  /* ---------- kolo 8: newsletter (maketa: nic se neodesílá) ----------
     Stavy: chyba e-mailu, odesílání, hotovo (dvojí potvrzení e-mailem). Na ostrém webu napojit na Ecomail
     a uložit souhlas NEWSLETTER s verzí textu. */
  document.querySelectorAll('form[data-nl]').forEach(function (form) {
    var input = form.querySelector('input[type="email"]');
    var err = form.querySelector('[data-nl-err]');
    var btn = form.querySelector('button[type="submit"]');
    var done = form.parentElement.querySelector('[data-nl-done]');
    var label = btn.textContent;
    var fail = function (msg) {
      err.textContent = msg; err.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', (input.getAttribute('aria-describedby') || '').replace(/\s*nlerr-\S+/, '') + ' ' + (err.id || (err.id = 'nlerr-' + input.id)));
      input.focus();
    };
    input.addEventListener('input', function () { if (!err.hidden) { err.hidden = true; input.removeAttribute('aria-invalid'); } });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = input.value.trim();
      if (!v) return fail('Napište e-mail, na který máme newsletter posílat.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return fail('Tohle nevypadá jako e-mailová adresa. Zkontrolujte, prosím, zavináč a tečku.');
      btn.disabled = true; btn.textContent = 'Přihlašuji…'; form.setAttribute('aria-busy', 'true');
      setTimeout(function () {
        btn.disabled = false; btn.textContent = label; form.removeAttribute('aria-busy');
        if (/chyba@/.test(v)) return fail('Přihlášení se teď nepovedlo. Zkuste to, prosím, za chvíli znovu.');
        form.hidden = true;
        if (done) { done.hidden = false; done.focus(); }
      }, reduce ? 0 : 700);
    });
  });

  /* ---------- kolo 8: prázdný košík ---------- */
  var cart = document.querySelector('[data-cart]');
  if (cart) {
    var ckForm = cart.querySelector('form'), ckEmpty = cart.querySelector('[data-cart-empty]');
    var setEmpty = function (on) {
      if (!ckForm || !ckEmpty) return;
      ckForm.hidden = on; ckEmpty.hidden = !on;
      if (on) ckEmpty.focus(); else { var q = ckForm.querySelector('[data-qty-step="1"]'); if (q) q.focus(); }
    };
    cart.querySelectorAll('[data-cart-remove]').forEach(function (b) { b.addEventListener('click', function () { setEmpty(true); }); });
    cart.querySelectorAll('[data-cart-restore]').forEach(function (b) { b.addEventListener('click', function () { setEmpty(false); }); });
    if (/[?&]stav=prazdny/.test(location.search)) { ckForm.hidden = true; ckEmpty.hidden = false; }
  }

  /* ---------- kolo 8.1: chybové hlášky u polí (košík, kontakt) ----------
     Stejné chování jako form.form z kitu na Pro firmy: kontrola až po odeslání, hláška pod polem (data-error),
     aria-invalid, souhrn ve [data-form-status] a fokus na první chybné pole. Opravené pole se vyčistí při psaní. */
  document.querySelectorAll('form[data-validate]').forEach(function (form) {
    form.noValidate = true;
    var status = form.querySelector('[data-form-status]');
    var fields = Array.prototype.filter.call(form.elements, function (el) {
      return el.matches('input, select, textarea') && !/^(hidden|submit|button|reset|image|radio)$/.test(el.type);
    });
    function errOf(el) {
      var ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
      var err = ids.map(function (id) { return document.getElementById(id); }).filter(function (e) { return e && e.classList.contains('field__error'); })[0];
      if (!err) {
        err = document.createElement('span');
        err.className = 'field__error'; err.hidden = true;
        err.id = (el.id || el.name || 'pole') + '-chyba';
        (el.closest('.field') || el.parentElement).appendChild(err);
        el.setAttribute('aria-describedby', ids.concat(err.id).join(' '));
      }
      return err;
    }
    function check(el) {
      var err = errOf(el);
      if (el.checkValidity()) { el.removeAttribute('aria-invalid'); err.hidden = true; return true; }
      el.setAttribute('aria-invalid', 'true');
      err.textContent = el.getAttribute('data-error') || el.validationMessage;
      err.hidden = false;
      return false;
    }
    fields.forEach(function (el) {
      el.addEventListener(el.type === 'checkbox' || el.matches('select') ? 'change' : 'input', function () {
        if (el.getAttribute('aria-invalid') === 'true' && check(el) && status && !form.querySelector('[aria-invalid="true"]')) status.textContent = '';
      });
    });
    // zachytávání: běží dřív než obsluha makety v site.js, ta při chybě vůbec nedostane slovo
    form.addEventListener('submit', function (e) {
      var bad = fields.filter(function (el) { return !check(el); });
      if (!bad.length) { if (status) status.textContent = ''; return; }
      e.preventDefault(); e.stopImmediatePropagation();
      if (status) status.textContent = (form.getAttribute('data-fix') || '').replace('{n}', bad.length);
      bad[0].focus();
    }, true);
  });

  /* ---------- kolo 8.1: spodní lišta podle hero a výzvy ke stažení ----------
     Kit (assets/system.js) hledá hero jako .hero / .section--hero, které web v8 nemá, takže lištu ukáže hned
     a nechá ji i nad výzvou s tlačítky obchodů. Tady ji schováme (html.bar-off), dokud hlavní tlačítko hero
     (nebo celé hero) neodjede nahoru, a kdykoli je na obrazovce výzva ke stažení s vlastními obchody. */
  var bar = document.querySelector('body > nav.actionbar');
  if (bar && 'IntersectionObserver' in window) {
    var hero = document.querySelector('main > :is(.h6, .x-hero, .x-phero)');
    var lead = hero ? (hero.querySelector('.btn--primary') || hero) : null;
    var past = !lead, ctaOn = new Set();
    var sync = function () {
      var off = !past || ctaOn.size > 0;
      if (off && bar.contains(document.activeElement)) return;
      document.documentElement.classList.toggle('bar-off', off);
    };
    if (lead) new IntersectionObserver(function (es) {
      es.forEach(function (e) { past = !e.isIntersecting && e.boundingClientRect.top < 0; });
      sync();
    }).observe(lead);
    var ctas = document.querySelectorAll('.cta7__stores, .ft7__get');
    if (ctas.length) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) ctaOn.add(e.target); else ctaOn.delete(e.target); });
        sync();
      }, { rootMargin: '0px 0px -64px 0px' });
      Array.prototype.forEach.call(ctas, function (c) { io.observe(c); });
    }
    bar.addEventListener('focusout', function () { setTimeout(sync); });
    sync();
  }

  /* ---------- kolo 8.3: hlavička po odscrollování (html.is-scrolled) ---------- */
  var onScroll = function () { document.documentElement.classList.toggle('is-scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- kolo 8.3: tečky u posuvných řad (na telefonu, CSS je jinde skryje) ---------- */
  document.querySelectorAll('.scroll6, .gn7-mock').forEach(function (track) {
    var cards = Array.prototype.slice.call(track.children);
    if (cards.length < 2) return;
    var dots = document.createElement('div');
    dots.className = 'scroll6__dots';
    dots.setAttribute('role', 'group');
    dots.setAttribute('aria-label', 'Pozice v řadě');
    cards.forEach(function (card, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Karta ' + (i + 1) + ' z ' + cards.length);
      b.addEventListener('click', function () { track.scrollTo({ left: card.offsetLeft - track.firstElementChild.offsetLeft, behavior: 'smooth' }); });
      dots.appendChild(b);
    });
    track.insertAdjacentElement('afterend', dots);
    var btns = dots.querySelectorAll('button');
    var sync = function () {
      var x = track.scrollLeft, best = 0, d = Infinity;
      cards.forEach(function (c, i) { var dd = Math.abs(c.offsetLeft - track.firstElementChild.offsetLeft - x); if (dd < d) { d = dd; best = i; } });
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) best = cards.length - 1;
      btns.forEach(function (b, i) { if (i === best) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    };
    track.addEventListener('scroll', function () { window.requestAnimationFrame(sync); }, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  });

  /* ---------- kolo 8.4: čekací listina DNA testu (genetika.html) ----------
     Maketa bez odesílání. Stavy: prázdný / špatný e-mail, chybí souhlas, „Zapisujeme…“, hotovo (otázka a sdílení),
     e-mail už na seznamu (obsahuje „na-seznamu@“), chyba serveru (obsahuje „chyba@“).
     Ukázky: ?zdroj=cc (štítek z článku), ?stav=zapsano (návrat po zápisu), ?stav=okno (otevřené okno). */
  (function () {
    var forms = document.querySelectorAll('form[data-wl]');
    if (!forms.length) return;
    var params = new URLSearchParams(location.search);
    var KEY = 'molecula-waitlist';
    var src = document.querySelector('[data-wl-src]');
    if (src && params.get('zdroj') === 'cc') src.textContent = 'Z článku na CzechCrunch';
    var dlg = document.getElementById('zapis-dlg');
    var stored = null;
    try { if (params.get('stav') === 'novy') localStorage.removeItem(KEY); stored = localStorage.getItem(KEY); } catch (e) {}   // ?stav=novy smaže zápis (ukázka výchozího stavu)

    function doneOf(form) { return form.parentElement.querySelector('[data-wl-done]'); }
    function showDone(form, mail, focus) {
      var done = doneOf(form); if (!done) return;
      form.hidden = true; done.hidden = false;
      var m = done.querySelector('[data-wl-mail]'); if (m && mail) m.textContent = mail;
      var scope = form.closest('[data-wl-scope]');
      if (scope) Array.prototype.forEach.call(scope.children, function (c) { if (c !== done) c.hidden = true; });
      var card = form.closest('.gn7-card');
      if (card) Array.prototype.forEach.call(card.children, function (c) { if (c !== done && !c.matches('.gn7-card__soon')) c.hidden = true; });
      if (focus) done.focus();
    }
    function setErr(form, text, info) {
      var err = form.querySelector('[data-wl-err]');
      err.textContent = text || ''; err.hidden = !text; err.classList.toggle('is-info', !!info);
    }
    forms.forEach(function (form) {
      var input = form.querySelector('input[type="email"]'), box = form.querySelector('input[type="checkbox"]');
      [input, box].forEach(function (el) { el.addEventListener(el === box ? 'change' : 'input', function () { if (el.getAttribute('aria-invalid') === 'true') { el.removeAttribute('aria-invalid'); setErr(form, ''); } }); });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (form.classList.contains('is-busy')) return;
        var v = input.value.trim();
        input.removeAttribute('aria-invalid'); box.removeAttribute('aria-invalid'); setErr(form, '');
        if (!v) { input.setAttribute('aria-invalid', 'true'); setErr(form, 'Napište prosím e-mail, na který vám dáme vědět.'); input.focus(); return; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { input.setAttribute('aria-invalid', 'true'); setErr(form, 'Zkontrolujte prosím e-mail. Má tvar jmeno@domena.cz.'); input.focus(); return; }
        if (!box.checked) { box.setAttribute('aria-invalid', 'true'); setErr(form, 'Bez souhlasu vám e-mail o spuštění poslat nemůžeme. Zaškrtněte ho prosím.'); box.focus(); return; }
        form.classList.add('is-busy'); form.setAttribute('aria-busy', 'true');
        setTimeout(function () {
          form.classList.remove('is-busy'); form.removeAttribute('aria-busy');
          if (/chyba@/i.test(v)) { setErr(form, 'Zápis se nepovedl. Zkuste to prosím za chvíli znovu.'); return; }
          if (/na-seznamu@/i.test(v)) { setErr(form, 'Tenhle e-mail už na seznamu máme. O spuštění vám dáme vědět.', true); return; }
          try { localStorage.setItem(KEY, v); } catch (err) {}
          stored = v;
          document.documentElement.classList.add('wl-done');
          showDone(form, v, true);
          // ostatní formuláře na stránce (hero, karta) ukážou totéž, ať se nezapisuje dvakrát
          forms.forEach(function (f) { if (f !== form && !f.closest('dialog')) showDone(f, v, false); });
        }, 900);
      });
    });
    // po návratu na stránku: už zapsáno
    if (stored || params.get('stav') === 'zapsano') document.documentElement.classList.add('wl-done');
    if (stored || params.get('stav') === 'zapsano') forms.forEach(function (f) { if (!f.closest('dialog')) showDone(f, stored || 'jana.novakova@email.cz', false); });

    // otázka po zápisu (nepovinná, víc voleb) a sdílení
    document.querySelectorAll('.wl7-q').forEach(function (q) {
      var thanks = q.querySelector('[data-wl-thanks]');
      q.querySelectorAll('.wl7-q__chips button').forEach(function (b) {
        b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); if (thanks) thanks.hidden = !q.querySelector('[aria-pressed="true"]'); });
      });
    });
    document.querySelectorAll('[data-wl-share]').forEach(function (b) {
      b.addEventListener('click', function () {
        var url = location.origin + location.pathname;
        var ok = function () { showToast('Odkaz na stránku je ve schránce'); };
        if (navigator.clipboard) navigator.clipboard.writeText(url).then(ok, ok); else ok();
      });
    });

    // okno: „Zapsat se“ v hlavičce a ve spodní liště
    if (dlg && dlg.showModal) {
      var open = function () {
        var f = dlg.querySelector('form[data-wl]');
        if (stored && f && !f.hidden) showDone(f, stored, false);
        dlg.showModal();
        var first = dlg.querySelector('form[data-wl]:not([hidden]) input[type="email"]') || dlg.querySelector('[data-wl-done]:not([hidden])');
        if (first) first.focus();
      };
      document.addEventListener('click', function (e) {
        var o = e.target.closest('[data-wl-open]');
        if (o) { e.preventDefault(); open(); return; }
        if (e.target.closest('[data-wl-close]')) dlg.close();
      });
      dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
      if (params.get('stav') === 'okno') open();
    }
  })();

  /* ---------- kolo 8.7: plynulé posunutí ke kotvám ----------
     Odkaz na #kotvu na téže stránce dojede s křivkou easeInOutCubic (400–900 ms podle vzdálenosti) a zastaví
     se pod hlavičkou (scroll-margin-top cíle). Při omezeném pohybu skočí hned. Adresa dostane #kotvu, fokus jde
     na cíl (čtečky a klávesnice pokračují odtud). Odkazy, které stránka obsluhuje sama (okno, cookies), se netýká. */
  (function () {
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var anim = null;
    function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function targetTop(el) {
      var m = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      return Math.max(0, Math.min(el.getBoundingClientRect().top + window.scrollY - m, document.documentElement.scrollHeight - innerHeight));
    }
    function go(el, hash) {
      var to = targetTop(el), from = window.scrollY, d = to - from;
      var done = function () {
        if (hash && history.pushState) history.pushState(null, '', hash);
        if (!el.matches('a, button, input, select, textarea, [tabindex]')) el.setAttribute('tabindex', '-1');
        el.focus({ preventScroll: true });
      };
      if (anim) cancelAnimationFrame(anim);
      if (reduce || Math.abs(d) < 4) { window.scrollTo({ top: to, behavior: 'instant' }); done(); return; }
      var dur = Math.min(900, Math.max(400, Math.abs(d) * .45)), t0 = null;
      var step = function (now) {
        if (t0 === null) t0 = now;
        var t = Math.min(1, (now - t0) / dur);
        window.scrollTo({ top: from + d * ease(t), behavior: 'instant' });
        if (t < 1) anim = requestAnimationFrame(step); else { anim = null; done(); }
      };
      anim = requestAnimationFrame(step);
    }
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest('a[href*="#"]');
      if (!a || a.hasAttribute('data-wl-open') || a.hasAttribute('data-cc-open')) return;
      var url = new URL(a.href, location.href);
      if (url.pathname !== location.pathname || url.search !== location.search && url.search !== '' || !url.hash || url.hash === '#') return;
      var el; try { el = document.querySelector(decodeURIComponent(url.hash)); } catch (err) { return; }
      if (!el) return;
      e.preventDefault();
      go(el, url.hash);
    });
    // uživatel začne sám scrollovat → animaci zastavit
    ['wheel', 'touchstart', 'keydown'].forEach(function (t) { window.addEventListener(t, function () { if (anim) { cancelAnimationFrame(anim); anim = null; } }, { passive: true }); });
  })();
})();
