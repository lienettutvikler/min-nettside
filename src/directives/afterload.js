// client:afterload – hydrerer en øy først når siden er ferdig lastet (+ en kort pause).
// Brukes for pynt (som snøen), så den aldri konkurrerer med innholdet om båndbredde.
export default (load) => {
  const start = () =>
    setTimeout(async () => {
      const hydrate = await load();
      await hydrate();
    }, 1200);
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
};
