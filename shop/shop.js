// ZAP 3D public shop. Data: shop-catalogue.json (only Founder-approved prices). Orders go to WhatsApp; no payments here.
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const N = n => '₦' + Number(n).toLocaleString('en-NG');
let D = { products: [], whatsapp: '2347044982902' }, CAT = '', cart = JSON.parse(localStorage.getItem('zap3d.shopcart') || '[]');
const unit = (p, q) => q >= 500 ? p.w500_ngn : q >= 100 ? p.w100_ngn : q >= 50 ? p.w50_ngn : p.retail_ngn;
const per = p => p.pack > 1 ? `pack of ${p.pack}` : 'each';
const img = (p, k) => p.images && (p.images[k] || p.images.hero) ? (p.images[k] || p.images.hero) : '';
const wa = t => `https://wa.me/${D.whatsapp}?text=${encodeURIComponent(t)}`;

function cats() {
  const cs = [...new Set(D.products.map(p => p.category))];
  $('cats').innerHTML = ['', ...cs].map(c => `<button class="${c === CAT ? 'on' : ''}" data-c="${esc(c)}">${c ? esc(c) : 'All products'}</button>`).join('');
  $('cats').querySelectorAll('button').forEach(b => b.onclick = () => { CAT = b.dataset.c; cats(); grid(); });
}
function grid() {
  const L = D.products.filter(p => !CAT || p.category === CAT);
  $('empty').style.display = D.products.length ? 'none' : 'block';
  $('emptywa').href = wa('Hello ZAP 3D, I would like to order: ');
  $('grid').innerHTML = L.map(p => `<div class="p" data-id="${esc(p.id)}"><div class="im"><img loading="lazy" src="${img(p, 'hero-480')}" alt="${esc(p.name)}"><span class="tag">3D preview</span></div>
   <div class="b"><span class="cat">${esc(p.category)}</span><h3>${esc(p.name)}</h3><span class="price">${N(p.retail_ngn)} <small style="font-weight:400;color:#6b6580">${per(p)}</small></span>
   <span class="bulk">Bulk from ${N(p.w500_ngn)} (500+)</span></div></div>`).join('');
  $('grid').querySelectorAll('.p').forEach(el => el.onclick = () => open(el.dataset.id));
}
function open(id) {
  const p = D.products.find(x => x.id === id); if (!p) return;
  const views = ['hero', 'front', 'side', 'top'].filter(k => p.images && p.images[k]);
  const d = $('dlg');
  d.innerHTML = `<div class="dl"><div class="gal"><img class="main" id="mi" src="${img(p, 'hero')}" alt="${esc(p.name)}"><span class="tag">3D preview of the exact design</span>
   <div class="th">${views.map((k, i) => `<img src="${esc(p.images[k])}" data-k="${k}" class="${i ? '' : 'on'}" alt="${k}">`).join('')}</div></div>
   <div class="info"><button class="x" id="dx" aria-label="Close">×</button><span class="cat">${esc(p.category)} · ${esc(p.id)}</span><h2>${esc(p.name)}</h2><div>${esc(p.purpose)}</div>
   <table><tr><th>Quantity</th><th>Price (${per(p)})</th></tr>
    <tr data-q="1"><td>1-49</td><td>${N(p.retail_ngn)}</td></tr><tr data-q="50"><td>50-99</td><td>${N(p.w50_ngn)}</td></tr><tr data-q="100"><td>100-499</td><td>${N(p.w100_ngn)}</td></tr><tr data-q="500"><td>500+</td><td>${N(p.w500_ngn)}</td></tr></table>
   <div class="row"><div><label>Colour</label><select id="col">${p.colours.map(c => `<option>${esc(c)}</option>`).join('')}</select></div>
    <div><label>Quantity (${p.pack > 1 ? 'packs' : 'pieces'})</label><input id="qty" type="number" min="1" value="1"></div></div>
   <div><label>Personalisation (${esc(p.customisation)})</label><input id="cus" maxlength="80" placeholder="e.g. your name, logo text or message"></div>
   <div><b id="tot"></b> <span class="note" id="tu"></span></div>
   <div class="row"><button class="btn ghost" id="add">Add to order</button><a class="btn wa" id="buy" target="_blank">Order now on WhatsApp</a></div>
   <div class="note">We confirm colours, personalisation and delivery with you on WhatsApp before any payment.</div></div></div>`;
  const upd = () => {
    const q = Math.max(1, parseInt($('qty').value || '1', 10)), u = unit(p, q);
    $('tot').textContent = 'Total ' + N(u * q); $('tu').textContent = `(${N(u)} ${per(p)} × ${q})`;
    d.querySelectorAll('tr[data-q]').forEach(tr => tr.classList.toggle('cur', +tr.dataset.q === (q >= 500 ? 500 : q >= 100 ? 100 : q >= 50 ? 50 : 1)));
    $('buy').href = wa(`Hello ZAP 3D, I want to order:\n${p.name} (${p.id})\nQuantity: ${q} ${p.pack > 1 ? 'packs' : 'pcs'}\nColour: ${$('col').value}\nPersonalisation: ${$('cus').value || '-'}\nPrice shown: ${N(u)} ${per(p)} = ${N(u * q)}`);
  };
  ['qty', 'col', 'cus'].forEach(k => $(k).oninput = upd); upd();
  d.querySelectorAll('.th img').forEach(t => t.onclick = () => { $('mi').src = t.src; d.querySelectorAll('.th img').forEach(x => x.classList.toggle('on', x === t)); });
  $('add').onclick = () => { const q = Math.max(1, parseInt($('qty').value || '1', 10)); cart.push({ id: p.id, q, col: $('col').value, cus: $('cus').value }); save(); d.close(); };
  $('dx').onclick = () => d.close(); d.showModal();
}
function save() {
  localStorage.setItem('zap3d.shopcart', JSON.stringify(cart));
  const L = cart.map(c => ({ c, p: D.products.find(x => x.id === c.id) })).filter(x => x.p);
  $('cartbar').style.display = L.length ? 'block' : 'none';
  let tot = 0; const lines = L.map(({ c, p }) => { const u = unit(p, c.q); tot += u * c.q; return `- ${p.name} (${p.id}) x${c.q} ${p.pack > 1 ? 'packs' : 'pcs'}, ${c.col}${c.cus ? ', "' + c.cus + '"' : ''}: ${N(u * c.q)}`; });
  $('ccount').textContent = `${L.length} item${L.length === 1 ? '' : 's'}`; $('ctotal').textContent = 'Total ' + N(tot);
  $('csend').href = wa(`Hello ZAP 3D, my order:\n${lines.join('\n')}\nTotal shown: ${N(tot)}`);
}
$('cclear').onclick = () => { cart = []; save(); };
fetch('shop-catalogue.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.json()).then(j => { D = j; D.whatsapp = D.whatsapp || '2347044982902'; cats(); grid(); save(); })
  .catch(() => { $('empty').style.display = 'block'; $('emptywa').href = wa('Hello ZAP 3D'); });
