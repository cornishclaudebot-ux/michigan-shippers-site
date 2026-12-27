/* Shop and cart. Sign in and past orders live on Shopify's own page.
   The product cards are real HTML stamped by tools/build.js. This file adds the aisles, search and the cart. Shopify is the authority on price and stock: nothing can be added or checked
   out, and no price is shown, until its live catalog has answered (state 'live'). Until then,
   and if it never answers, every product is a quote item. Checkout itself happens on Shopify. */
(function(){
  "use strict";
  var ICONS=window.MSS_ICONS||{}, map=(window.MSS_SHOP&&window.MSS_SHOP.variants)||{}, byId={}, state='loading', zoom=null;
  (window.MSS_CATALOG||[]).forEach(function(c){ c.items.forEach(function(it){ it.cat=c.id; byId[it.id]=it; }); });
  var $=function(id){ return document.getElementById(id); };
  var all=function(s,r){ return [].slice.call((r||document).querySelectorAll(s)); };
  var track=function(n,d){ if(window.mssTrack) mssTrack(n,d); };

  function money(n){ return '$'+Number(n).toFixed(2).replace(/\.00$/,'').replace(/\B(?=(\d{3})+(?!\d))/g,','); }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function link(u){ return /^https:\/\//i.test(String(u||''))?esc(u):''; }
  function api(p){
    var c=window.AbortController?new AbortController():null, t=c&&setTimeout(function(){ c.abort(); },15000);
    return fetch('/api/shop',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(p),signal:c?c.signal:undefined})
      .then(function(r){ if(!r.ok) throw new Error('shop '+r.status); return r.json(); }).finally(function(){ clearTimeout(t); });
  }

  /* ---------------- live catalog ---------------- */
  function sellable(it){ return !!it && state==='live' && it.live===true && !it.soldOut; }
  function applyCatalog(variants){
    var hits=0;
    for(var id in byId){
      var it=byId[id], lv=map[id]&&variants[String(map[id])];
      it.live=!!(lv&&typeof lv.price==='number'&&lv.price>0);
      if(!it.live) continue;
      hits++; it.price=lv.price; it.soldOut=lv.available===false;
    }
    if(!hits) throw new Error('no products matched');
    state='live';
  }
  function paintCards(){
    all('[data-add]').forEach(function(b){
      var it=byId[b.getAttribute('data-add')], row=b.parentNode, ask=row.querySelector('[data-ask]'), pr=row.querySelector('[data-price]');
      var live=state==='live'&&it.live;
      b.hidden=!live; ask.hidden=live; b.disabled=!sellable(it);
      pr.className=live?'price':'price q';
      if(!live){ pr.textContent=state==='loading'?'Checking price\u2026':'Priced by quote'; return; }
      pr.innerHTML=(it.from?'<small>from</small>':'')+money(it.price)+(it.unit?'<small>'+esc(it.unit)+'</small>':'');
      if(it.soldOut) b.textContent='Sold Out';
    });
    var n=$('shopNote'); if(n) n.hidden=state!=='down';
    if(zoom&&zoom.open) zoomAct();
  }

  /* ---------------- search ---------------- */
  var find=$('shopFind');
  if(find){
    var plain=function(t){
      return t.toLowerCase().replace(/\bprint[\s-]*heads?\b/g,'printhead').replace(/\bbar[\s-]*code/g,'barcode').replace(/\bpaint pens?\b/g,'paint marker')
        .replace(/\bprinter ribbons?\b/g,'ribbon').replace(/\bk[\s-]*cups?\b/g,'keurig').replace(/\b([a-z]{3,})s\b/g,'$1').replace(/(\d)\s*["\u201d]?\s*(?:[x\u00d7]|by)\s*(?=\d)/g,'$1x').replace(/[^a-z0-9.]+/g,' ').trim();
    };
    var cards=all('[data-item]').map(function(c){ var t=plain(c.getAttribute('data-find')); return {el:c,words:t.split(' '),joined:t.replace(/ /g,'')}; }), turn=0;
    var search=function(){
      var q=find.value, words=plain(q).split(' ').filter(Boolean), total=0, mine=++turn;
      cards.forEach(function(c){
        c.el.hidden=!words.every(function(w){ return c.words.some(function(t){ return t.indexOf(w)===0; })||(w.length>2&&c.joined.indexOf(w)>-1); });
        if(!c.el.hidden) total++;
      });
      all('[data-cat]').forEach(function(sec){ sec.hidden=words.length?!sec.querySelector('[data-item]:not([hidden])'):sec.id!==aisle; });
      $('findCount').textContent=words.length&&total?total+(total===1?' product':' products'):'';
      $('chips').hidden=!!words.length;
      $('findNone').hidden=true;
      if(!window.mssShowLabels) return void($('findNone').hidden=!!total);
      mssShowLabels(total?'':q,true).catch(function(){ return false; }).then(function(labels){ if(mine===turn) $('findNone').hidden=!!total||labels; });
    };
    /* one aisle at a time, so the page stays short. A link such as #cat-ribbons opens that one. */
    var aisle='', pick=function(){
      var h=location.hash.slice(1), sec=/^cat-/.test(h)&&$(h); aisle=sec?h:aisle||all('[data-cat]')[0].id;
      all('#chips a').forEach(function(a){ a.hash==='#'+aisle?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'); }); search();
    };
    all('#chips a').forEach(function(a){ a.addEventListener('click',function(e){ if(e.metaKey||e.ctrlKey||e.shiftKey) return; e.preventDefault(); history.replaceState(history.state,'',a.hash); pick(); }); });
    addEventListener('hashchange',pick);
    /* the menu can point at a category the search is hiding */
    document.addEventListener('click',function(e){ var a=e.target.closest('a[href*="#cat-"]'); if(a&&find.value&&a.pathname===location.pathname){ find.value=''; search(); } });
    find.addEventListener('input',search);
    find.form.addEventListener('submit',function(e){ e.preventDefault(); find.blur(); });
    pick();
  }

  /* ---------------- look closer: every photo of one product, without leaving the shop ---------------- */
  /* the same price and button as the card, and again when the live catalog answers */
  /* Product photos do not represent separate Shopify variants. */
  function updateRequest(){
    var id=zoom.from.querySelector('[data-view]').dataset.view;
    var link=zoom.querySelector('.option-request'), item=byId[id];
    if(!link) return;
    var color={'tt-color.webp':'Red','tt-color-blue.webp':'Blue','tt-color-green.webp':'Green','tt-color-white.webp':'White'}[zoom.querySelector('.zoom-pic img').src.split('?')[0].split('/').pop()];
    if(color && id==='tt-color'){
      link.textContent='Request '+color.toLowerCase()+' ribbon';
      link.href='quote.html?type=supplies&item='+encodeURIComponent(item.name+', '+color);
      zoom.querySelector('.zoom-pic img').alt=color+' specialty resin ribbon';
      zoom.querySelector('p').textContent='For a specific color, request a quote. Adding to cart does not select a color.';
    }else if(id==='printhead-203'||id==='app-roller'){
      link.textContent='Check compatibility before ordering';
      link.href='quote.html?type=supplies&item='+encodeURIComponent(item.name+'. Please confirm fit for my '+(id==='app-roller'?'applicator':'printer')+' model');
    }else{link.remove();}
  }
  function zoomAct(){
    var act=zoom.querySelector('.zoom-act'), go=zoom.from.querySelector('.add:not([hidden])').cloneNode(true), had=act.contains(document.activeElement);
    go.removeAttribute('data-add'); act.textContent=''; act.appendChild(zoom.from.querySelector('.price').cloneNode(true)); act.appendChild(go); if(had) go.focus();
  }
  function look(b){
    if(!window.HTMLDialogElement) return;
    var card=b.closest('.prod-card'), pics=JSON.parse(b.getAttribute('data-pics')), name=card.querySelector('.nm').textContent, v=(b.querySelector('img').src.split('?')[1]||'');
    if(!zoom){
      zoom=document.createElement('dialog'); zoom.className='zoom'; zoom.setAttribute('aria-labelledby','zoomName'); document.body.appendChild(zoom);
      zoom.addEventListener('click',function(e){
        if(e.target===zoom||e.target.closest('.zoom-x')) return zoom.close();
        var t=e.target.closest('[data-pic]'); if(t) zoom.showPhoto(+t.getAttribute('data-pic'));
        if(e.target.closest('.zoom-act .add:not(.quote)')){ var src=zoom.from; zoom.close(); src.querySelector('[data-add]').click(); }
      });
    }
    var show=zoom.showPhoto=function(i){ zoom.querySelector('.zoom-pic img').src=pics[i]+'?'+v; updateRequest(); all('[data-pic]',zoom).forEach(function(t,j){ t.setAttribute('aria-pressed',j===i?'true':'false'); }); };
    zoom.from=card;
    zoom.innerHTML='<button class="zoom-x" type="button" aria-label="Close">&times;</button><div class="zoom-pic"><img alt="'+esc(name)+'"></div>'+
      (pics.length>1?'<div class="st-pics">'+pics.map(function(p,i){ return '<button type="button" data-pic="'+i+'" aria-label="Photo '+(i+1)+' of '+pics.length+'"><img src="'+esc(p)+'?'+v+'" alt=""></button>'; }).join('')+'</div>':'')+
      '<h2 id="zoomName">'+esc(name)+'</h2><p>'+esc(card.querySelector('.sub').textContent)+'</p><a class="add quote option-request"></a><div class="zoom-act"></div>';
    zoomAct(); show(0); zoom.showModal(); track('product-look',{item:b.getAttribute('data-view')});
  }
  document.addEventListener('click',function(e){ var b=e.target.closest('[data-view]'); if(b) look(b); });

  /* ---------------- cart ---------------- */
  var drawer=$('cartDrawer'), overlay=$('cartOverlay'), back=null;
  function getCart(){ var c=mssStore.get('localStorage','mss_cart')||{}, o={}; for(var k in c){ var n=Math.floor(+c[k]); if(n>0) o[k]=Math.min(n,999); } return o; }
  function setCart(c){ mssStore.set('localStorage','mss_cart',c); if(window.mssBadge) mssBadge(); }
  var run=0;   /* any change to the cart cancels a checkout already on its way */
  function renderCart(){
    if(!drawer) return; run++;
    var c=getCart(), ids=Object.keys(c), sum=0, blocked=0, co=$('checkoutBtn'), body=$('cartBody');
    $('cartFoot').hidden=!ids.length;
    if(!ids.length){ body.innerHTML='<p class="cart-empty">Your cart is empty.</p>'; return; }
    body.innerHTML=ids.map(function(id){
      var it=byId[id], ok=sellable(it), why='';
      if(state==='live'&&!ok){ blocked++; why=it&&it.soldOut?'Sold out. Remove it to check out.':'No longer sold online. Remove it to check out.'; }
      if(ok) sum+=it.price*c[id];
      var nm=esc(it?it.name:'Item no longer available');
      return '<div class="cart-line'+(why?' blocked':'')+'"><span class="ci">'+(it&&it.img?'<img src="'+it.img+'" alt="">':(it&&ICONS[it.cat])||'')+'</span>'+
        '<div class="info"><div class="n">'+nm+'</div><div class="p">'+(why||(ok?money(it.price)+' '+esc(it.unit||'each'):'Checking price'))+'</div>'+
        (why?'':'<div class="qty"><button type="button" data-dec="'+esc(id)+'" aria-label="One less '+nm+'">&minus;</button><span>'+c[id]+'</span><button type="button" data-inc="'+esc(id)+'" aria-label="One more '+nm+'">+</button></div>')+
        '</div><button class="rm" type="button" data-rm="'+esc(id)+'" aria-label="Remove '+nm+'">Remove</button></div>';
    }).join('');
    $('cartSubtotal').textContent=state==='live'?money(sum):'';
    co.disabled=state!=='live'||blocked>0||!sum;
    co.textContent=state==='loading'?'Checking prices\u2026':'Checkout';
    $('cartNote').textContent=state==='down'?'The online store is not answering right now, so checkout is paused. Your cart is saved. Call (616) 935-6680 and we will take the order.'
      :blocked?'Remove the marked item to check out.':'Shipping and tax are worked out at checkout. Secure payment by Shopify.';
  }
  function openCart(){
    if(!drawer||drawer.classList.contains('open')) return;
    back=document.activeElement; renderCart();
    drawer.hidden=false; overlay.hidden=false; drawer.getBoundingClientRect();
    drawer.classList.add('open'); overlay.classList.add('open'); document.documentElement.classList.add('cart-open');
    $('cartClose').focus();
  }
  function closeCart(){
    if(!drawer||!drawer.classList.contains('open')) return;
    drawer.classList.remove('open'); overlay.classList.remove('open'); document.documentElement.classList.remove('cart-open');
    /* hidden takes it out of the Tab order, not just off the screen */
    setTimeout(function(){ if(!drawer.classList.contains('open')){ drawer.hidden=true; overlay.hidden=true; } },260);
    if(back&&back.isConnected&&back!==document.body) back.focus(); else { var n=document.querySelector('.nav-cart'); if(n) n.focus(); }
  }
  if(drawer){
    overlay.addEventListener('click',closeCart); $('cartClose').addEventListener('click',closeCart);
    document.addEventListener('keydown',function(e){
      if(!drawer.classList.contains('open')) return;
      if(e.key==='Escape') return closeCart();
      if(e.key!=='Tab') return;
      var f=all('button:not([disabled]),a[href]',drawer).filter(function(x){ return x.offsetParent; }), a=document.activeElement;
      if(e.shiftKey&&a===f[0]){ e.preventDefault(); f[f.length-1].focus(); }
      else if(!e.shiftKey&&a===f[f.length-1]){ e.preventDefault(); f[0].focus(); }
    });
    drawer.addEventListener('click',function(e){
      var b=e.target.closest('[data-inc],[data-dec],[data-rm]'); if(!b) return;
      var c=getCart(), kind=b.dataset.inc?'inc':b.dataset.dec?'dec':'rm', id=b.dataset[kind];
      if(kind==='inc') c[id]=Math.min((c[id]||0)+1,999);
      if(kind==='dec') c[id]=(c[id]||0)-1;
      if(kind==='rm'||c[id]<=0) delete c[id];
      setCart(c); renderCart();
      var again=drawer.querySelector('[data-'+kind+'="'+CSS.escape(id)+'"]'); (again||$('cartClose')).focus();
    });
    document.addEventListener('click',function(e){
      var add=e.target.closest('[data-add]');
      if(add){
        var id=add.getAttribute('data-add'); if(!sellable(byId[id])) return;
        var c=getCart(); c[id]=Math.min((c[id]||0)+1,999); setCart(c); track('cart-add',{item:id}); openCart(); return;
      }
      var o=e.target.closest('[data-cart-open]'); if(o){ e.preventDefault(); openCart(); }
    });
    $('checkoutBtn').addEventListener('click',function(){
      var co=this, c=getCart(), mine=++run, lines=[], ids=Object.keys(c);
      for(var i=0;i<ids.length;i++){ if(!sellable(byId[ids[i]])) return renderCart(); lines.push({variantId:String(map[ids[i]]),quantity:c[ids[i]]}); }
      if(!lines.length) return;
      co.disabled=true; co.textContent='Opening secure checkout\u2026'; track('checkout',{lines:lines.length});
      api({op:'checkout',lines:lines}).then(function(d){
        if(mine!==run) return;
        if(d&&d.configured&&d.error) return refuse(d.error);
        if(!d||!link(d.checkoutUrl)) throw new Error('no checkout'); location.href=d.checkoutUrl;
      }).catch(function(){
        if(mine!==run) return;
        /* same live Shopify cart by direct link, only ever for lines verified above */
        location.href='https://'+window.MSS_SHOP.domain+'/cart/'+lines.map(function(l){ return l.variantId+':'+l.quantity; }).join(',');
      });
    });
    /* Shopify said no, so show why and check stock again instead of sending them to the same no */
    function refuse(why){
      api({op:'catalog'}).then(function(d){ if(d&&d.variants){ applyCatalog(d.variants); paintCards(); } }).catch(function(){})
        .then(function(){ renderCart(); $('cartNote').textContent=String(why).slice(0,200)+' Change the cart and try again, or call (616) 935-6680.'; });
    }
    addEventListener('pageshow',function(e){ if(e.persisted) renderCart(); });
    addEventListener('storage',function(e){ if(e.key==='mss_cart'){ renderCart(); if(window.mssBadge) mssBadge(); } });
    if(location.hash==='#cart') openCart();
  }

  /* ---------------- start ---------------- */
  if(drawer){
    paintCards();
    api({op:'catalog'}).then(function(d){ if(!d||!d.configured||!d.variants) throw new Error('no catalog'); applyCatalog(d.variants); })
      .catch(function(){ state='down'; }).then(function(){ paintCards(); renderCart(); });
  }
})();
