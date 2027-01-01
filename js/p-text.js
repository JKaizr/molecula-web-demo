

(() => {
  document.querySelectorAll('[data-spy]').forEach(nav => {
    const links = [...nav.querySelectorAll('a[href^="#"]')];
    const pairs = links.map(a => [a, document.getElementById(a.getAttribute('href').slice(1))]).filter(p => p[1]);
    if (!pairs.length) return;
    let current = null, queued = false;
    const update = () => {
      queued = false;

      const line = window.innerHeight * 0.34;
      let on = pairs[0];
      for (const p of pairs) if (p[1].getBoundingClientRect().top <= line) on = p;
      if (on[0] === current) return;
      current = on[0];
      links.forEach(a => (a === current ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));

      if (nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: current.offsetLeft - 8, behavior: 'smooth' });
    };
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll, { passive: true });
    update();
  });
})();
