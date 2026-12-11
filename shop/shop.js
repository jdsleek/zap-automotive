// ZAP 3D public store (customer view of the ONE master catalogue). Data: shop-catalogue.json = only Founder-approved products and prices.
// No costs, margins, competitors or buyer data ever reach this file. Orders and quotes go to WhatsApp Business; no payments here.
{
const $ = id => document.getElementById(id);
const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const N = n => '₦' + Math.round(n).toLocaleString('en-NG');
let D = { products: [], whatsapp: '2347044982902' }, CAT = '';
let cart = []; try { cart = JSON.parse(localStorage.getItem('zap3d.cart') || '[]'); } catch (e) {}
const wa = t => `https://wa.me/${D.whatsapp}?text=${encodeURIComponent(t)}`;
const unit = (p, q) => q >= 500 ? p.w500_ngn : q >= 100 ? p.w100_ngn : q >= 50 ? p.w50_ngn : p.retail_ngn;
const per = p => p.pack > 1 ? `pack of ${p.pack}` : 'each';
const pics = p => { const im = p.images || {}; const order = ['hero', 'studio-angle', 'studio-front', 'studio-brand-purewaves', 'studio-brand-powerops', 'studio-brand-serviqo', 'front', 'side', 'top'];
  return [...new Set(order.map(k => im[k]).filter(Boolean))]; };
const thumb = p => (p.images || {})['hero-480'] || (p.images || {}).hero || '';
const GROUPS = [['Corporate gifts & souvenirs', 'Souvenirs and gifts'], ['Events', 'Events'], ['Business display', 'Office and business'], ['Phone accessories', 'Phone accessories'],
                ['Household', 'Home and office'], ['Household replacement', 'Home and office'], ['Automotive', 'ZAP Automotive']];
const group = c => (GROUPS.find(g => g[0] === c) || [c, c])[1];

function card(p) {
  return `<article class="p" data-id="${E(p.id)}"><div class="im"><img src="${E(thumb(p))}" alt="${E(p.name)}" loading="lazy"><span class="tag">${p.category === 'Automotive' ? 'Made to order' : '3D preview'}</span></div>
  <div class="b"><span class="c">${E(group(p.category))}</span><h3>${E(p.name)}</h3><div class="pr">${N(p.retail_ngn)} <small>${per(p)}</small></div>
  <div class="ws">Wholesale: <b>50+ ${N(p.w50_ngn)}</b> · <b>100+ ${N(p.w100_ngn)}</b> · <b>500+ ${N(p.w500_ngn)}</b></div><span class="go">View and order →</span></div></article>`;
}
function render() {
  const groups = [...new Set(D.products.map(p => group(p.category)))];
  $('cats').innerHTML = ['', ...groups, 'ZAP Automotive: request a part'].map(g => `<button class="${g === CAT ? 'on' : ''}" data-g="${E(g)}">${g ? E(g) : 'All products'}</button>`).join('');
  $('cats').querySelectorAll('button').forEach(b => b.onclick = () => {
    if (b.dataset.g.startsWith('ZAP Automotive: request')) { $('automotive').scrollIntoView({ behavior: 'smooth' }); return; }
    CAT = b.dataset.g; render(); });
  const gs = CAT ? [CAT] : groups;
  $('sections').innerHTML = D.products.length ? gs.map(g => `<section id="${E(g.replace(/\W+/g, '-').toLowerCase())}"><h2>${E(g)}</h2><div class="grid">${D.products.filter(p => group(p.category) === g).map(card).join('')}</div></section>`).join('')
    : `<div class="empty">New products are being added. Message us on WhatsApp for prices and custom orders.</div>`;
  $('sections').querySelectorAll('.p').forEach(el => el.onclick = () => open(D.products.find(p => p.id === el.dataset.id)));
}
function open(p) {
  const P = pics(p), size = p.size_mm ? p.size_mm.map(v => Math.round(v * 10) / 10).join(' × ') + ' mm' : '';
  $('dlg').innerHTML = `<button class="x" aria-label="Close" onclick="document.getElementById('dlg').close()">×</button><div class="dg">
  <div class="gal"><div class="main"><img id="mainimg" src="${E(P[0] || '')}" alt="${E(p.name)}"></div><div class="thumbs">${P.map((s, i) => `<img src="${E(s)}" class="${i ? '' : 'on'}" alt="">`).join('')}</div></div>
  <div class="dd"><span class="spec">${E(group(p.category))} · ${E(p.id)}</span><h3>${E(p.name)}</h3><p style="margin:0">${E(p.purpose)}</p>
  <div class="spec">${size ? 'Size ' + E(size) + ' · ' : ''}${p.material ? 'Material ' + E(p.material) + ' · ' : ''}${p.category === 'Automotive' ? 'Made to order, checked on your vehicle model' : '3D preview of the exact product, made to order'}</div>
  <div class="tiers" id="tiers">${[['1+', p.retail_ngn], ['50+', p.w50_ngn], ['100+', p.w100_ngn], ['500+', p.w500_ngn]].map(([l, v]) => `<div><b>${N(v)}</b>${l}</div>`).join('')}</div>
  <div class="row"><div class="f"><label for="col">Colour</label><select id="col">${(p.colours || ['Black']).map(c => `<option>${E(c)}</option>`).join('')}</select></div>
  <div class="f"><label for="qty">Quantity (${per(p)})</label><input id="qty" type="number" min="1" value="1"></div></div>
  <div class="f"><label for="cus">Personalisation</label><input id="cus" placeholder="${E(p.customisation && p.customisation !== '-' ? p.customisation : 'Name, logo or message (optional)')}"></div>
  <div class="tot" id="tot"></div>
  <a class="btn wa" id="buy" target="_blank" rel="noopener">Order on WhatsApp</a>
  <div class="row"><button class="btn ghost" id="add">Add to order list</button><a class="btn ghost" id="quote" target="_blank" rel="noopener">Request a quotation</a></div></div></div>`;
  const upd = () => { const q = Math.max(1, +$('qty').value || 1), u = unit(p, q);
    $('tot').textContent = `${N(u)} ${per(p)} × ${q} = ${N(u * q)}`;
    [...$('tiers').children].forEach((d, i) => d.classList.toggle('on', i === (q >= 500 ? 3 : q >= 100 ? 2 : q >= 50 ? 1 : 0)));
    const line = `${p.name} (${p.id})\nQuantity: ${q} ${p.pack > 1 ? 'packs' : 'pcs'}\nColour: ${$('col').value}\nPersonalisation: ${$('cus').value || '-'}`;
    $('buy').href = wa(`Hello ZAP 3D, I want to order:\n${line}\nPrice shown: ${N(u)} ${per(p)} = ${N(u * q)}`);
    $('quote').href = wa(`Hello ZAP 3D, please send a quotation:\n${line}\nDelivery location: `); };
  ['qty', 'col', 'cus'].forEach(i => $(i).addEventListener('input', upd)); upd();
  $('dlg').querySelectorAll('.thumbs img').forEach(t => t.onclick = () => { $('mainimg').src = t.src; $('dlg').querySelectorAll('.thumbs img').forEach(x => x.classList.toggle('on', x === t)); });
  $('add').onclick = () => { const q = Math.max(1, +$('qty').value || 1); cart.push({ id: p.id, name: p.name, q, col: $('col').value, cus: $('cus').value, u: unit(p, q), pack: p.pack });
    try { localStorage.setItem('zap3d.cart', JSON.stringify(cart)); } catch (e) {} drawCart(); $('dlg').close(); };
  $('dlg').showModal();
}
function drawCart() {
  if (!cart.length) { $('cart').classList.remove('on'); return; }
  const tot = cart.reduce((a, c) => a + c.u * c.q, 0);
  $('cart').classList.add('on'); $('cartbtn').textContent = `Send order (${cart.length}) · ${N(tot)}`;
  $('cartbtn').href = wa('Hello ZAP 3D, my order:\n' + cart.map(c => `- ${c.name} (${c.id}) x${c.q} ${c.pack > 1 ? 'packs' : 'pcs'}, ${c.col}${c.cus ? ', ' + c.cus : ''}: ${N(c.u * c.q)}`).join('\n') + `\nTotal shown: ${N(tot)}`);
}
$('partf').onsubmit = ev => { ev.preventDefault();
  window.open(wa(`Hello ZAP Automotive, I need a part:\nVehicle: ${$('pv').value}\nPart: ${$('pp').value}\nQuantity: ${$('pq').value}\nNotes/OEM: ${$('pn').value || '-'}`), '_blank'); };
$('topwa').href = wa('Hello ZAP 3D');
fetch('shop-catalogue.json', { cache: 'no-store' }).then(r => r.json()).then(d => { D = d; render(); drawCart();
  const h = D.products.find(p => (p.images || {}).hero && /studio/.test(p.images.hero)) || D.products[0]; if (h) $('heroimg').src = h.images.hero; })
  .catch(() => { render(); });
}
