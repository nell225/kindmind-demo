(() => { const BASE = "/kindmind-demo", storageKey = "/kindmind-demo:demo-nell:rewards:v1"; (() => {
  const user = Object.freeze({id:'demo-nell',name:'Nell'});
  const current = () => user;
  const rates = Object.freeze({purchase: 10, publish: 100, like: 10});
  const thresholds = Object.freeze([0, 500, 1200, 2200, 3600, 5500, 8000, 11000, 15000]);
  window.KmCreator = Object.freeze({current, rates, thresholds});
  function refreshHeader() {
    for (const link of document.querySelectorAll('[data-creator-account]')) {
      link.href = BASE + '/pages/creator-studio/';
      link.title = 'Creator profile · Nell';
      link.setAttribute('aria-label', link.title);
      link.setAttribute('data-signed-in','');
    }
  }
  refreshHeader();
  window.addEventListener('pageshow', refreshHeader);
  window.kmCreatorFetch = (url,options) => {
    const u = new URL(url, location.href);
    if (u.origin !== location.origin) return null;
    const p = u.pathname.startsWith(BASE + '/') ? u.pathname.slice(BASE.length) : u.pathname;
    if (!['/apps/kindmind-ideas/creator','/apps/kindmind-game'].includes(p)) return null;
    if ((options?.method || 'GET').toUpperCase() !== 'GET') return new Response(null,{status:405});
    let totalPoints = 0;
    try {
      const total = JSON.parse(localStorage.getItem(storageKey) || '{}').totalPoints;
      if (Number.isSafeInteger(total) && total > 0) totalPoints = total;
    } catch {}
    return new Response(JSON.stringify(p.endsWith('/creator') ? {posts:[]} : {totalPoints}), {headers:{'Content-Type':'application/json'}});
  };
})(); })();
