/* Finds a label by product, use, size or option, from the same catalog the pages are built from.
   Written with Codex. label-index.js loads on first use. Without JavaScript the field is hidden
   and all eight label types are right there. */
(function(){
  "use strict";
  var box=document.getElementById('labelResults'); if(!box) return;
  var rows=null, wait=null, input=document.getElementById('labelFind');
  var v=(document.querySelector('script[src^="finder.js"]')||{src:''}).src.split('?')[1]||'';
  function words(t){
    return t.toLowerCase().replace(/\bk[\s-]*cups?\b/g,'coffee pod').replace(/\bbar[\s-]+code/g,'barcode').replace(/\b(beer|wine)\b/g,'bottle').replace(/\bnutritional\b/g,'nutrition')
      .replace(/(\d+)\/(\d+)/g,function(a,n,d){ return d>0?String(+n/+d):a; }).replace(/(\d)\s*["\u201d]?\s*(?:[x\u00d7]|by)\s*(?=\d)/g,'$1x').replace(/\b(circular|round)\b/g,'circle').replace(/\b([a-z]{3,})s\b/g,'$1')
      .split(/[^a-z0-9.]+/).filter(function(w){ return w&&!/^(and|label|sticker|custom|for|on|a|my|inch|in|the|of|i|need|with)$/.test(w); });
  }
  function load(){
    return wait||(wait=new Promise(function(ok,no){
      var s=document.createElement('script'); s.src='label-index.js?'+v; s.onerror=no; document.head.appendChild(s);
      s.onload=function(){ rows=window.MSS_FIND.map(function(r){ return {title:r[0],group:r[1],href:r[2],lid:r[4],name:words(r[0]),type:words(r[1]),terms:words(r[3])}; }); ok(); };
    }).catch(function(e){ wait=null; throw e; }));
  }
  function results(q){
    q=words(q); if(!q.length) return [];
    return rows.map(function(r){
      var score=r.lid&&q.indexOf('lid')>-1?14:0; if(q.indexOf('shipping')>-1&&r.type.indexOf('shipping')>-1) score+=3;
      for(var i=0;i<q.length;i++){
        var w=q[i], fits=function(t){ return t===w||(!/^\d/.test(w)&&w.length>=3&&t.indexOf(w)===0); };
        var p=r.name.some(fits)?8:r.terms.some(fits)?3:r.type.some(fits)?1:0; if(!p) return null; score+=p;
      }
      return {r:r,score:score};
    }).filter(Boolean).sort(function(a,b){ return b.score-a.score; }).slice(0,5).map(function(x){ return x.r; });
  }
  function draw(q,shop){
    var m=results(q); box.textContent=''; box.hidden=!q.trim()||(shop&&!m.length); if(box.hidden) return false;
    var note=document.createElement('p'); note.textContent=m.length?(shop?'Looking for printed labels?':'Closest labels'):'Nothing listed by that name, but we print to order.'; box.appendChild(note);
    m.forEach(function(r){ var a=document.createElement('a'), s=document.createElement('small'); a.href=r.href; a.textContent=r.title; s.textContent=r.group; a.appendChild(s); box.appendChild(a); });
    var a=document.createElement('a'); a.href='quote.html'; a.className='ask'; a.textContent='Describe what you need instead'; box.appendChild(a);
    return m.length>0;
  }
  /* resolves true when labels were suggested */
  var turn=0;
  window.mssShowLabels=function(q,shop){
    var mine=++turn;
    if(!q.trim()){ box.hidden=true; return Promise.resolve(false); }
    return load().then(function(){ return mine===turn && draw(q,shop); });
  };
  if(!input) return;
  input.closest('.label-find').hidden=false;
  var go=function(){ mssShowLabels(input.value).catch(function(){}); };
  input.addEventListener('focus',function(){ load().catch(function(){}); },{once:true});
  input.addEventListener('input',go);
  document.addEventListener('pointerdown',function(e){ if(!input.form.contains(e.target)) mssShowLabels(''); });
  input.addEventListener('focus',function(){ if(input.value) go(); });
  input.form.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!box.hidden){ e.preventDefault(); input.focus(); mssShowLabels(''); } });
  input.form.addEventListener('submit',function(e){ e.preventDefault(); var a=box.querySelector('a'); if(a&&!box.hidden) a.focus(); });
  addEventListener('pageshow',function(){ if(input.value) go(); });
})();
