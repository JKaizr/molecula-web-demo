/*
  Molecula web · drobné interakce stránek. Stránky fungují i bez skriptu (všechno je vidět pod sebou).
    [data-tabs]            přepínač panelů (rozcestník na úvodu)
    [data-billing]         přepínač Ročně / Měsíčně v ceníku
    [data-sale]            stav prodeje DNA testu (v-prodeji | predprodej | pripravujeme | vyprodano)
    [data-buybar]          nákupní lišta, která se ukáže po odjetí nákupního boxu
    [data-cart]            maketa košíku: množství, souhlas s podmínkami
*/
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // ---- přepínač panelů
  $$('[data-tabs]').forEach(root => {
    const tabs = $$('[role="tab"]', root), panels = $$('[role="tabpanel"]', root);
    if (!tabs.length) return;
    root.classList.add('is-js');
    const pick = (i, focus) => {
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
      panels.forEach((p, k) => p.classList.toggle('is-on', k === i));
      if (focus) { tabs[i].focus(); tabs[i].scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => pick(i));
      t.addEventListener('keydown', e => {
        const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (!d) return;
        e.preventDefault(); pick((i + d + tabs.length) % tabs.length, true);
      });
    });
    pick(Math.max(0, tabs.findIndex(t => t.getAttribute('aria-selected') === 'true')));
  });

  // ---- ceník: Ročně / Měsíčně
  $$('[data-billing]').forEach(root => {
    const btns = $$('[data-billing-set]', root);
    const set = v => {
      root.dataset.billing = v;
      btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.billingSet === v));
    };
    btns.forEach(b => b.addEventListener('click', () => set(b.dataset.billingSet)));
    set(root.dataset.billing || 'rocne');
  });

  // ---- stav prodeje DNA testu: ?stav=predprodej v adrese nebo přepínač v makete
  const saleRoot = document.querySelector('[data-sale]');
  if (saleRoot) {
    const allowed = ['v-prodeji', 'predprodej', 'pripravujeme', 'vyprodano'];
    const setSale = v => {
      if (!allowed.includes(v)) return;
      $$('[data-sale]').forEach(el => { el.dataset.sale = v; });
      $$('[data-sale-set]').forEach(b => b.setAttribute('aria-pressed', b.dataset.saleSet === v));
    };
    $$('[data-sale-set]').forEach(b => b.addEventListener('click', () => setSale(b.dataset.saleSet)));
    setSale(new URLSearchParams(location.search).get('stav') || saleRoot.dataset.sale || 'v-prodeji');
  }

  // ---- nákupní lišta: ukáže se, když nákupní box odjede z obrazovky, a schová se u patičky
  const bar = document.querySelector('[data-buybar]'), box = document.querySelector('[data-buybox]');
  if (bar && box && 'IntersectionObserver' in window) {
    let boxOut = false, footIn = false;
    const upd = () => bar.classList.toggle('is-on', boxOut && !footIn);
    new IntersectionObserver(([e]) => { boxOut = !e.isIntersecting && e.boundingClientRect.top < 0; upd(); }).observe(box);
    const foot = document.querySelector('footer');
    if (foot) new IntersectionObserver(([e]) => { footIn = e.isIntersecting; upd(); }).observe(foot);
  }

  // ---- maketa košíku
  $$('[data-cart]').forEach(root => {
    const unit = Number(root.dataset.unit || 0), ship = Number(root.dataset.ship || 0);
    const qtyEl = root.querySelector('[data-qty]'), fmt = n => n.toLocaleString('cs-CZ').replace(/ /g, ' ') + ' Kč';
    let qty = 1;
    const draw = () => {
      if (qtyEl) qtyEl.textContent = qty;
      $$('[data-sum="items"]', root).forEach(e => { e.textContent = fmt(unit * qty); });
      $$('[data-sum="total"]', root).forEach(e => { e.textContent = fmt(unit * qty + ship); });
      $$('[data-qty-step="-1"]', root).forEach(b => { b.disabled = qty <= 1; });
    };
    $$('[data-qty-step]', root).forEach(b => b.addEventListener('click', () => { qty = Math.min(5, Math.max(1, qty + Number(b.dataset.qtyStep))); draw(); }));
    const form = root.querySelector('form'), done = root.querySelector('[data-cart-done]');
    if (form) form.addEventListener('submit', e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      if (done) { form.hidden = true; done.hidden = false; done.focus(); done.scrollIntoView({ block: 'center' }); }
    });
    draw();
  });

  // ---- formuláře bez odeslání (kontakt, pro firmy): po odeslání ukážou potvrzení
  $$('form[data-mock]').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const ok = form.parentElement.querySelector('[data-mock-done]');
      if (ok) { form.hidden = true; ok.hidden = false; ok.focus(); }
    });
  });
  // ---- kolo 3: nájezd bloků při scrollu ([data-rise]); bez skriptu a při omezení pohybu je vše vidět hned
  const rise = $$('[data-rise]');
  if (rise.length) {
    if (!('IntersectionObserver' in window)) rise.forEach(el => el.classList.add('is-in'));
    else {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      rise.forEach(el => io.observe(el));
    }
  }
})();
