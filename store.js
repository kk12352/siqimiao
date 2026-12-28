'use strict';
const $ = selector => document.querySelector(selector);
const {brand,groups,products}=shop;
const prefix=shop.id+':';
const current = products.find(p => p.slug === document.body.dataset.page);
const drawer = $('dialog');
const finder = $('#finder');
const query = new URLSearchParams(location.search);
function read(key) {
  try { return localStorage.getItem(prefix + key); } catch { return null; }
}
function write(key, value) {
  try { localStorage.setItem(prefix + key, value); } catch { /* private browsing */ }
}
let arabic = (query.get('lang') || read('lang')) === 'ar';
if(query.has('lang')) write('lang',arabic?'ar':'en');
const tr = (en, ar) => arabic ? ar : en;
const label = pair => pair[Number(arabic)];
let category = 0;
const local = location.protocol === 'file:';
function savedItems(value){
  const ids = new Set((value || '').split(','));
  return new Set(products.filter(p=>ids.has(p.slug)).map(p=>p.slug));
}
let saved = savedItems(local && query.has('saved') ? query.get('saved') : read('saved'));
function quantities(value) {
  let saved;
  try { saved = JSON.parse(value); } catch { saved = null; }
  return products.map(p=>{
    const n=saved?.[p.slug];
    return Number.isInteger(n) && n>=0 && n<=99 ? n : 0;
  });
}
function encodedCart(){
  return JSON.stringify(Object.fromEntries(products.flatMap((p,i)=>cart[i]?[[p.slug,cart[i]]]:[])));
}
let cart=quantities((local && query.get('bag')) || read('cart'));
const count = () => cart.reduce((sum,n)=>sum+n,0);
const total = () => products.reduce((sum,p,i)=>sum+p.cents*cart[i],0);
const usd = cents => '$' + (cents/100).toFixed(2);
const money = cents => '<bdi dir="ltr">'+usd(cents)+' USD</bdi>';
const paths = {
  globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5"/><path d="M2.5 12h19"/>',
  bag:'<path d="M4 7h16l1 13a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1L4 7Z M8 9V6a4 4 0 0 1 8 0v3"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.6"/><path d="m16 16 5 5"/>',
  heart:'<path d="M20.8 4.9a5.7 5.7 0 0 0-8.1 0l-.7.8-.7-.8a5.7 5.7 0 0 0-8.1 8.1l.8.8 8 7.8 8-7.8.8-.8a5.7 5.7 0 0 0 0-8.1Z"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  arrow:'<path d="M3 12h18m-6-6 6 6-6 6"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  cup:'<path d="M3 8h14v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5ZM17 9h2a3 3 0 1 1 0 6h-2M6 2v2m4-2v2m4-2v2"/>',
  bath:'<path d="M2 12h20M3 12v2a5 5 0 0 0 5 5h8a5 5 0 0 0 5-5v-2M6 21l1-2m10 0 1 2M5 12V5a2.5 2.5 0 0 1 4.8-.8L12 6M9 8l4-4"/>',
  couch:'<path d="M5 10V7q0-3 3-3h8q3 0 3 3v3M5 19v2m14-2v2M7 14v-2a2.5 2.5 0 0 0-5 0v4q0 3 3 3h14q3 0 3-3v-4a2.5 2.5 0 0 0-5 0v2Z"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>',
  minus:'<path d="M5 12h14"/>', plus:'<path d="M5 12h14M12 5v14"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>'
};
const icon = key => '<svg viewBox="0 0 24 24" aria-hidden="true">'+paths[key]+'</svg>';
function url(file, hash='') {
  const params = new URLSearchParams();
  if(local){
    params.set('bag',encodedCart());
    params.set('saved',[...saved].join(','));
  }
  if(local || (arabic && !read("lang"))) params.set('lang',arabic?'ar':'en');
  return file + (params.size?'?'+params:'') + hash;
}
const link = p => url(p.slug+'.html');
const logo = `<img src="${shop.logo}" alt="${brand}" width="170" height="40">`;
function photo(p) {
  return `<img class="photo" src="${p.slug}.webp" alt="${label(p.name)}" width="800" height="800">`;
}
function saveButton(p) {
  const active=saved.has(p.slug);
  const name=active?tr('Remove from wishlist','إزالة من المفضلة'):tr('Save to wishlist','إضافة إلى المفضلة');
  return `<button class="save" data-save="${p.slug}" aria-pressed="${active}" title="${name}" aria-label="${name}: ${label(p.name)}">${icon('heart')}</button>`;
}
const card = p => `<div class="tile"><a class="card" href="${link(p)}">${photo(p)}<h3>${label(p.name)}</h3>${money(p.cents)}</a>${saveButton(p)}</div>`;
const groupIcons=['grid','cup','bath','couch'];
const groupUrl=i=>url('index.html',i?'#shop-'+i:'#shop');
function tool(key,action,title,extra=''){
  return `<button data-action="${action}" title="${title}" aria-label="${title}">${icon(key)}${extra}</button>`;
}
function navigation() {
  const home = url('index.html');
  $('header').innerHTML = `<div class="wrap bar"><a href="${home}">${logo}</a>
    <nav><a href="${home}" class="${current?'':'active'}">${tr('Home','الرئيسية')}</a>
      <details><summary class="${current?'active':''}">${tr('Shop','تسوّق')}${icon('down')}</summary>
        <div class="submenu">${groups.map((g,i)=>`<a href="${groupUrl(i)}">${icon(groupIcons[i])}${i?label(g):tr('Shop all','كل المنتجات')}</a>`).join('')}</div>
      </details>
      <a href="${home}#about">${tr('Our Story','قصّتنا')}</a></nav>
    <div class="tools"><button id="language" lang="${arabic?'en':'ar'}">${icon('globe')}${tr('العربية','English')}</button>
      ${tool('search','find',tr('Search','بحث'))}
      ${tool('heart','favorites',tr('Wishlist','المفضلة'),saved.size?'<i></i>':'')}
      ${tool('bag','open',tr('Cart','السلة')+' ('+count()+')',`<span>${count()}</span>`)}
    </div></div>`;
  $('footer').innerHTML = `<section class="wrap story">
    <div><img src="icon.svg" alt="" width="48" height="48"><h2>${tr('Our story','قصّتنا')}</h2></div>
    <p>${label(shop.story)}</p></section>
    <div class="wrap credits"><a href="${home}">${logo}</a><a href="${groupUrl(0)}">${tr('Shop all','كل المنتجات')} ${icon('arrow')}</a></div>`;
}
function homePage(){
  $('main').innerHTML = `<section class="hero"><div class="wrap"><div class="intro">
    <h1>${tr('Home essentials,','أساسيات المنزل')}<br><em>${tr('made beautiful.','بلمسة من الجمال')}</em></h1>
    <p>${label(shop.intro)}</p>
    <a class="primary" href="#shop">${tr('Shop now','تسوّق الآن')} ${icon('arrow')}</a>
    </div></div>
    <div class="look">${[3,0,1].map(i=>`<a data-piece="${i}" href="${link(products[i])}" title="${label(products[i].name)}" aria-label="${label(products[i].name)}">${icon('plus')}</a>`).join('')}</div></section>
    <section class="wrap collection" id="shop"><div class="row">
      <h2>${label(shop.heading)}</h2>
      <div class="filters">${groups.map((g,i)=>`<button data-filter="${i}">${icon(groupIcons[i])}${label(g)}</button>`).join('')}</div></div>
      <div class="grid" id="catalog"></div></section>`;
  filter();
}
function filter(){
  document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed', Number(b.dataset.filter)===category));
  $('#catalog').innerHTML = products.filter(p=>!category || p.group===category).map(card).join('');
}
function detailPage(p) {
  const others = products.filter(item=>item!==p).sort((a,b)=>Number(b.group===p.group)-Number(a.group===p.group));
  $('main').innerHTML = `<div class="wrap"><div class="crumb"><a href="${url('index.html','#shop')}">${tr('All products','كل المنتجات')}</a> / ${label(p.name)}</div>
    <section class="product">${photo(p)}<div class="copy">
    <div class="row"><div class="kicker">${label(groups[p.group])}</div>${saveButton(p)}</div><h1>${label(p.name)}</h1>
    <p>${label(p.text)}</p><div class="price">${money(p.cents)}</div>
    <button class="primary" data-action="add">${icon('bag')}${tr('ADD TO CART','أضف إلى السلة')}</button>
    <dl><dt>${tr('Color','اللون')}</dt><dd>${label(p.color)}</dd>
    <dt>${tr('Design','التصميم')}</dt><dd>${label(p.detail)}</dd></dl>
    </div></section>
    <section class="collection"><h2>${tr('You may also like','قد يعجبك أيضاً')}</h2><div class="grid">${others.slice(0,4).map(card).join('')}</div></section></div>`;
}
function render() {
  document.documentElement.lang = arabic?'ar':'en';
  document.documentElement.dir = arabic?'rtl':'ltr';
  document.title = (current?label(current.name):label(shop.heading))+' | '+brand;
  navigation();
  if (current) detailPage(current); else homePage();
}
function control(action,i,title) {
  return `<button data-action="${action}" data-i="${i}" title="${title}" aria-label="${title}: ${label(products[i].name)}" ${action==='plus'&&cart[i]>=99?'disabled':''}>${icon(action)}</button>`;
}
function showCart(focusAction,idx) {
  const lines = products.map((p,i)=>!cart[i]?'':`<article>
    <a href="${link(p)}">${photo(p)}</a><div><a href="${link(p)}">${label(p.name)}</a><div class="unit">${money(p.cents)}</div>
    <div class="quantity">${control('minus',i,tr('Decrease quantity','تقليل الكمية'))}<span>${cart[i]}</span>${control('plus',i,tr('Increase quantity','زيادة الكمية'))}</div></div>
    <div class="line">${control('close',i,tr('Remove','إزالة'))}${money(p.cents*cart[i])}</div></article>`).join('');
  drawer.innerHTML = `<div class="row"><h2 id="cartTitle">${tr('Your cart','سلّة التسوّق')} (${count()})</h2>
    <button data-action="dismiss" aria-label="${tr('Close','إغلاق')}" title="${tr('Close','إغلاق')}">${icon('close')}</button></div>
    ${count()?`<div class="items">${lines}</div><div class="summary"><div class="row" aria-live="polite">${tr('Total','المجموع')}${money(total())}</div>
      <button class="primary" data-action="download">${icon('download')}${tr('Download shopping list','تنزيل قائمة التسوّق')}</button>
      <p>${tr('Save your list for later. No orders or payments are processed here.','احفظ قائمتك لوقت لاحق. لا يتم تقديم طلبات أو تحصيل مدفوعات هنا.')}</p></div>`:
      `<p>${tr('Your cart is empty.','سلّة التسوّق فارغة.')}</p>`}
      <a class="continue" href="${url('index.html','#shop')}">${tr('Continue shopping','متابعة التسوّق')}</a>`;
  if(!drawer.open) drawer.showModal();
  const next = drawer.querySelector(`[data-action="${focusAction}"][data-i="${idx}"]:enabled`);
  (next || drawer.querySelector('[data-action=dismiss]')).focus({preventScroll:true});
}
function downloadList() {
  const lines = [brand,tr('Shopping list','قائمة التسوّق'),''];
  products.forEach((p,i)=>{
    if(cart[i]) lines.push(label(p.name),cart[i]+' x '+usd(p.cents)+' = '+usd(cart[i]*p.cents)+' USD','');
  });
  lines.push(tr('Total','المجموع')+': '+usd(total())+' USD');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\uFEFF',lines.join('\r\n')],{type:'text/plain;charset=utf-8'}));
  a.download=shop.id+'-shopping-list.txt';
  drawer.append(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
function showFinder(mode){
  const searching=mode==='find';
  finder.dataset.mode=mode;
  finder.innerHTML=`<div class="row"><h2 id="findTitle">${searching?tr('Search','بحث'):tr('Wishlist','المفضلة')}</h2>
    ${tool('close','dismiss',tr('Close','إغلاق'))}</div>
    ${searching?`<label class="searchBox">${icon('search')}<input type="search" aria-label="${tr('Search products','ابحث عن منتج')}" placeholder="${tr('Search products','ابحث عن منتج')}"></label>`:''}
    <div class="items" aria-live="polite"></div>`;
  finder.querySelector('input')?.addEventListener('input',showMatches);
  showMatches();
  finder.showModal();
  finder.querySelector('input')?.focus();
}
function showMatches(){
  const normalize=s=>s.toLowerCase().replace(/[\u064B-\u065F\u0640]/g,'').replace(/[أإآ]/g,'ا');
  const q=normalize(finder.querySelector('input')?.value.trim()||'');
  const wishlist=finder.dataset.mode==='favorites';
  const results=products.filter(p=>wishlist?saved.has(p.slug):
    normalize([brand,...p.name,...groups[p.group],...p.color].join(' ')).includes(q));
  finder.querySelector('.items').innerHTML=results.length?results.map(p=>`<div class="result">
    <a href="${link(p)}">${photo(p)}<span>${label(p.name)}<br>${money(p.cents)}</span></a>
    ${saveButton(p)}</div>`).join(''):`<p>${wishlist?tr('Your wishlist is empty.','قائمة المفضلة فارغة.'):tr('No matching products.','لا توجد منتجات مطابقة.')}</p>`;
}
function toggleSave(slug){
  if(saved.has(slug))saved.delete(slug);else saved.add(slug);
  write('saved',[...saved].join(','));
  if(local)remember();
  render();
  if(finder.open)showMatches();
  const area=finder.open?finder:document;
  (area.querySelector(`[data-save="${slug}"]`)||area.querySelector('[data-action=dismiss]'))?.focus({preventScroll:true});
}
function remember(){
  write('cart',encodedCart());
  write('lang',arabic?'ar':'en');
  if((local && location.search) || (!local && query.has('lang'))){
    try { history.replaceState(null,'',url(document.body.dataset.page+'.html',location.hash)); } catch { /* restricted file URL */ }
  }
}
document.addEventListener('click',event=>{
  const menu=$('nav details');
  if(!event.target.closest('summary'))menu.open=false;
  if(event.target.matches('dialog')){
    const r=event.target.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right)event.target.close();
  }
  const b=event.target.closest('button');
  if(event.target.closest('.continue')) drawer.close();
  if(!b) return;
  if(b.id==='language'){
    arabic=!arabic; remember(); render(); $('#language').focus({preventScroll:true}); return;
  }
  if(b.dataset.save)return toggleSave(b.dataset.save);
  if(b.dataset.filter!==undefined){
    category=Number(b.dataset.filter);
    filter();
    history.replaceState(null,'',category?'#shop-'+category:'#shop');
    return;
  }
  const action=b.dataset.action;
  if(action==='find'||action==='favorites')return showFinder(action);
  if(action==='open') return showCart();
  if(action==='dismiss') return b.closest('dialog').close();
  if(action==='download') return downloadList();
  const i=action==='add'?products.indexOf(current):Number(b.dataset.i);
  if(!products[i]) return;
  const top=drawer.querySelector('.items')?.scrollTop || 0;
  if(action==='add' && cart[i]>=99) return showCart();
  cart[i]=action==='close'?0:Math.min(99,Math.max(0,cart[i]+(action==='minus'?-1:1)));
  remember();
  navigation();
  if(local){if(current)detailPage(current);else homePage();}
  showCart(action,i);
  if(drawer.querySelector('.items')) drawer.querySelector('.items').scrollTop=top;
});
function restore(){
  const legacy=location.hash.match(/^#item([0-9]+)$/);
  if(legacy && products[Number(legacy[1])]){location.replace(link(products[Number(legacy[1])]));return;}
  const selected=location.hash.match(/^#shop(?:-(\d+))?$/);
  if(!current && selected){
    category=Number(selected[1])||0;
    if(!groups[category])category=0;
    filter();
    $('#shop').scrollIntoView();
  }else if(location.hash==='#about')$('#about').scrollIntoView();
}
function sync(){
  if(local) return;
  cart=quantities(read('cart'));
  saved=savedItems(read('saved'));
  arabic=read("lang")==="ar";
  render();
  if(drawer.open)showCart();
  if(finder.open)showMatches();
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('nav details').open=false;});
window.addEventListener('storage',e=>{if([prefix+'cart',prefix+'saved'].includes(e.key))sync();});
window.addEventListener('pageshow',e=>{if(e.persisted){drawer.close();finder.close();sync();}});
window.addEventListener('hashchange',restore);
render();
restore();
