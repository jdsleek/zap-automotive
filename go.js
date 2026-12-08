// ZAP Automotive launcher: reads the CURRENT backend address (link.json, updated automatically by the shop PC whenever the
// Cloudflare tunnel changes), checks the backend is alive (/ping), then opens it. Holds no data, no credentials.
(function () {
  const T = window.ZAP_TARGET || 'store', $ = id => document.getElementById(id);
  const mobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
  const path = T === 'admin' ? (mobile ? '/admin/m.html' : '/admin/') : '/';
  let tries = 0;
  async function go() {
    tries++; $('st').textContent = tries > 1 ? `Checking again (attempt ${tries})…` : 'Connecting…';
    let link;
    try { link = await (await fetch((T === 'admin' ? '../' : '') + 'link.json' + '?t=' + Date.now(), {cache: 'no-store'})).json(); }
    catch { return offline('You appear to be offline.'); }
    if (!link || !/^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(link.url || '')) return offline('Address not published yet.');
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 8000);
    try {
      const r = await fetch(link.url + '/ping?t=' + Date.now(), {cache: 'no-store', signal: ctl.signal});
      clearTimeout(timer);
      if (r.ok && (await r.json()).ok) { $('st').textContent = 'Opening…'; return location.replace(link.url + path); }
      offline('Our system is restarting.', link);
    } catch { clearTimeout(timer); offline('Our system is temporarily unavailable.', link); }
  }
  function offline(msg, link) {
    $('load').hidden = true; $('off').hidden = false; $('why').textContent = msg;
    if (link && link.updated) $('upd').textContent = 'Last online address published ' + new Date(link.updated).toLocaleString();
    setTimeout(go, 30000);
  }
  window.zapRetry = () => { $('off').hidden = true; $('load').hidden = false; go(); };
  if ('serviceWorker' in navigator) navigator.serviceWorker.register((T === 'admin' ? '../' : '') + 'sw.js', {scope: (T === 'admin' ? '../' : './')}).catch(() => {});
  go();
})();
