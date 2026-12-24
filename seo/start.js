// Inline only in the pilot bundle. No requests, storage, location or identifiers.
(() => {
  if (!document.referrer || !location.hash || location.search) return;
  const from = new URL(document.referrer);
  if (from.origin !== location.origin) return;
  const pages = __PAGES__;
  const page = from.pathname.slice(location.pathname.length);
  if (!from.pathname.startsWith(location.pathname) || pages[page] !== location.hash) return;
  const observer = new MutationObserver(() => {
    if (document.body.dataset.screen !== 'play' || !window.game?.world) return;
    const [lat,lon] = pages[page].slice(1).split(",").map(Number);
    const centre = window.game.world.centre;
    if (!centre || Math.hypot(lat-centre.lat,lon-centre.lon) >= 0.02) return;
    observer.disconnect();
    clearTimeout(expire);
    const [language,city] = page.split('/');
    window.dispatchEvent(new CustomEvent('3da:guide-start', {detail:{language, city}}));
  });
  const expire = setTimeout(() => observer.disconnect(),120000);
  observer.observe(document.body,{attributes:true,attributeFilter:['data-screen']});
})();
