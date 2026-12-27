/* Shared behaviour on every page: desktop menus, cart count, visit source, anonymous click counts. */
(function(){
  "use strict";
  /* Storage can be blocked (private modes, strict settings), and then even reading
     window.localStorage throws. Everything goes through here: it falls back to memory for this
     page and set() reports whether the value was really kept. name = localStorage | sessionStorage */
  var memory=Object.create(null), unsaved=Object.create(null);
  window.mssStore={
    get:function(name,k){
      var key=name+k, v=memory[key];
      /* A quota error can leave the previous value readable. Use this page's copy until a write succeeds. */
      if(!unsaved[key]){ try{ v=window[name].getItem(k); }catch(e){} }
      try{ return JSON.parse(v||'null'); }catch(e){ return null; }
    },
    set:function(name,k,v){
      var key=name+k, s=v===null?null:JSON.stringify(v);
      memory[key]=s;
      try{
        s===null?window[name].removeItem(k):window[name].setItem(k,s);
        delete unsaved[key];
        return true;
      }catch(e){ unsaved[key]=true; return false; }
    }
  };

  /* A visit to the supply store or account page must keep the same quote.
     Prefer this device, then this tab. Only if both stores are unavailable,
     use the existing fragment handoff, retaining the requested spec anchor. */
  (function(){
    var key='mssQuoteList', slot='localStorage', picks=[];
    function clean(v){ return Array.isArray(v)?v.filter(function(x){ return x&&typeof x.label==='string'; }).slice(0,60):[]; }
    /* write a real marker: a full store can still remove, so removing proves nothing */
    function keeps(n){ var ok=mssStore.set(n,'mss_probe',1); mssStore.set(n,'mss_probe',null); return ok; }
    if(!keeps(slot)) slot='sessionStorage';
    if(!keeps(slot)) slot=null;
    var preferred=slot;
    function get(){ return slot?clean(mssStore.get(slot,key)):picks.slice(); }
    function set(l){
      picks=clean(l);
      /* A shorter list, including Clear, may fit again. Replace the last readable
         copy and retire this history entry's temporary backup when it does. */
      if(preferred&&mssStore.set(preferred,key,picks)){
        slot=preferred;
        if(history.state&&Array.isArray(history.state.mssPicks)) try{
          var h=Object.assign({},history.state); delete h.mssPicks; history.replaceState(h,'');
        }catch(e){}
        return;
      }
      slot=null;
      try{ history.replaceState(Object.assign({},history.state,{mssPicks:picks}),''); }catch(e){}
    }
    window.mssPicks={key:key,get:get,set:set};
    /* A tiny probe can fit when a whole quote cannot. Restore a carried list even
       after a successful probe. Retry the actual write, including on Back or reload. */
    var saved=history.state&&history.state.mssPicks;
    if(location.hash.indexOf('#picks=')===0){
      try{
        var h=new URLSearchParams(location.hash.slice(1)), target=h.get('jump')||'';
        set(JSON.parse(h.get('picks')));
        history.replaceState(history.state,'',location.pathname+location.search);
        if(/^[-a-z0-9]+$/i.test(target)) location.replace('#'+target);
      }catch(e){}
    }else if(Array.isArray(saved)) set(saved);
    document.addEventListener('click',function(e){
      if(slot||!picks.length) return;
      var a=e.target.closest('a[href]');
      if(!a||a.origin!==location.origin||(a.pathname===location.pathname&&a.search===location.search)) return;
      var prev=a.getAttribute('href'), jump=a.hash.slice(1);
      a.hash='picks='+encodeURIComponent(JSON.stringify(picks))+(jump?'&jump='+encodeURIComponent(jump):'');
      setTimeout(function(){ a.setAttribute('href',prev); },0);
    },true);
  })();

  /* ---- desktop menus: one open at a time, close on click away or Escape ---- */
  function closeDrops(except){
    document.querySelectorAll('.nav-drop[open]').forEach(function(d){ if(d!==except) d.removeAttribute('open'); });
  }
  document.querySelectorAll('.nav-drop').forEach(function(d){
    d.addEventListener('toggle', function(){ if(d.open) closeDrops(d); });
  });
  document.addEventListener('click', function(e){ if(!e.target.closest('.nav-drop summary,.nav-drop .drop')||e.target.closest('.drop a')) closeDrops(); });
  document.addEventListener('keydown', function(e){
    var d=e.key==='Escape'&&document.querySelector('.nav-drop[open]');
    if(d){ d.removeAttribute('open'); d.querySelector('summary').focus(); }
  });

  /* ---- keyboard focus never lands behind a floating bar ---- */
  document.addEventListener('focusin', function(e){
    var t=e.target; if(!t.matches(':focus-visible')||t.closest('.nav,.tabs,.qtray,.cart-drawer,.chat-panel,dialog')) return;
    requestAnimationFrame(function(){
      var r=t.getBoundingClientRect(), top=document.getElementById('nav').getBoundingClientRect().bottom, low=innerHeight;
      document.querySelectorAll('.tabs,.qtray').forEach(function(b){ var q=b.getBoundingClientRect(); if(q.height) low=Math.min(low,q.top); });
      if(r.height<low-top&&(r.bottom>low-6||r.top<top+6)) scrollBy({top:r.top-(top+low-r.height)/2,behavior:'instant'});
    });
  });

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
