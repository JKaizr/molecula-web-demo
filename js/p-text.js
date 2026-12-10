/*
  Molecula web · textové stránky (otázky, článek, právní dokumenty).
  [data-spy]  lepivá navigace: odkazu na oddíl, který je právě na obrazovce, nastaví aria-current.
  Bez skriptu navigace funguje dál jako obyčejné kotvy.
*/
(() => {
  document.querySelectorAll('[data-spy]').forEach(nav => {
    const links = [...nav.querySelectorAll('a[href^="#"]')];
    const pairs = links.map(a => [a, document.getElementById(a.getAttribute('href').slice(1))]).filter(p => p[1]);
    if (!pairs.length) return;
    let current = null, queued = false;
    const update = () => {
      queued = false;
      // platí poslední oddíl, jehož začátek už vyjel nad třetinu obrazovky; nahoře první
      const line = window.innerHeight * 0.34;
      let on = pairs[0];
      for (const p of pairs) if (p[1].getBoundingClientRect().top <= line) on = p;
      if (on[0] === current) return;
      current = on[0];
      links.forEach(a => (a === current ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
      // vodorovný pás štítků na telefonu: aktivní štítek dojede do záběru
      if (nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: current.offsetLeft - 8, behavior: 'smooth' });
    };
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll, { passive: true });
    update();
  });
})();
