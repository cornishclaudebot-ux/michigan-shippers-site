/* Shared behaviour on every page: menu, cart count, visit source, anonymous click counts. */
(function(){
  "use strict";
  /* Storage can be blocked (private modes, strict settings), and then even reading
     window.localStorage throws. Everything goes through here: it falls back to memory for this
     page and set() reports whether the value was really kept. name = localStorage | sessionStorage */
  var memory={};
  window.mssStore={
    get:function(name,k){ var v; try{ v=window[name].getItem(k); }catch(e){ v=memory[name+k]; } try{ return JSON.parse(v||'null'); }catch(e){ return null; } },
    set:function(name,k,v){
      var s=v===null?null:JSON.stringify(v); memory[name+k]=s;
      try{ s===null?window[name].removeItem(k):window[name].setItem(k,s); return true; }catch(e){ return false; }
    }
  };
  var nav=document.getElementById('nav'), btn=document.getElementById('navToggle'), links=document.getElementById('navLinks');

  /* ---- phone menu ---- */
  function menu(open, focus){
    if(!btn) return;
    btn.setAttribute('aria-expanded', open?'true':'false');
    btn.querySelector('.t').textContent=open?'Close':'Menu';
    links.classList.toggle('open', open);
    document.documentElement.classList.toggle('menu-open', open);
    if(!open && focus) btn.focus();
  }
  function isOpen(){ return btn && btn.getAttribute('aria-expanded')==='true'; }
  function closeDrops(except){
    document.querySelectorAll('.nav-drop[open]').forEach(function(d){ if(d!==except) d.removeAttribute('open'); });
  }
  if(btn) btn.addEventListener('click', function(){ menu(!isOpen()); });
  if(links) links.addEventListener('click', function(e){ if(e.target.closest('a')){ menu(false); closeDrops(); } });
  document.querySelectorAll('.nav-drop').forEach(function(d){
    d.addEventListener('toggle', function(){ if(d.open) closeDrops(d); });
  });
  document.addEventListener('click', function(e){
    if(!e.target.closest('.nav-drop')) closeDrops();
    if(isOpen() && !e.target.closest('#nav')) menu(false);
  });
  document.addEventListener('keydown', function(e){
    if(e.key!=='Escape') return;
    var d=document.querySelector('.nav-drop[open]');
    if(d){ d.removeAttribute('open'); d.querySelector('summary').focus(); }
    else if(isOpen()) menu(false,true);
  });
  if(window.matchMedia) window.matchMedia('(min-width:981px)').addEventListener('change', function(){ menu(false); });

  /* ---- cart link shows on every page once something is in it ---- */
  function badge(){
    var n=0, c=mssStore.get('localStorage','mss_cart')||{}; for(var k in c) n+=c[k]>0?c[k]:0;
    document.querySelectorAll('.nav-cart').forEach(function(a){
      a.hidden = !n && !document.getElementById('cartDrawer');
      a.querySelector('.cart-badge').textContent=n;
      a.setAttribute('aria-label','Open cart, '+n+(n===1?' item':' items'));
    });
  }
  window.mssBadge=badge; badge();

  /* ---- first visit source, kept on this device and sent only with a quote request ---- */
  try{
    if(!localStorage.getItem('mss_source')){
      var q=new URLSearchParams(location.search), ref='';
      try{ ref=document.referrer?new URL(document.referrer).hostname:''; }catch(e){}
      if(ref.replace(/^www\./,'')===location.hostname.replace(/^www\./,'')) ref='';
      var tag=['utm_source','utm_medium','utm_campaign'].map(function(k){ return q.get(k); }).filter(Boolean).join(' / ');
      localStorage.setItem('mss_source', ((tag||ref||'direct')+', first page '+location.pathname+', '+new Date().toISOString().slice(0,10)).slice(0,200));
    }
  }catch(e){}

  /* ---- anonymous counts: never a name, address, message or file ---- */
  window.mssTrack=function(name,data){ try{ if(window.umami&&umami.track) umami.track(name,data); }catch(e){} };
  document.addEventListener('click', function(e){
    var a=e.target.closest('a[href^="tel:"],a[href^="mailto:"]');
    if(a) window.mssTrack(a.protocol==='tel:'?'call-click':'email-click',{page:location.pathname});
  });
  try{
    var sent=JSON.parse(sessionStorage.getItem('mss_sent')||'null');
    if(sent && document.getElementById('sentPage')){
      sessionStorage.removeItem('mss_sent');
      addEventListener('load', function(){ window.mssTrack('quote-sent', sent); });
    }
  }catch(e){}
})();
