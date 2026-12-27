/* The product picture on a label page. Nothing moves by itself. Drag it, or use the arrows, and it
   turns: 25 pictures taken 5 degrees apart, fetched only when a visitor first reaches for it. */
(function(){
  "use strict";
  var box=document.querySelector('[data-stage]'); if(!box) return;
  var view=box.querySelector('.st-view'), img=view.querySelector('img'), cap=box.querySelector('.st-cap'), arrows=box.querySelector('.st-turn');
  if(!arrows||!cap||!img) return;
  var items=JSON.parse(box.getAttribute('data-stage')), v=box.getAttribute('data-v'), pics=[].slice.call(box.querySelectorAll('[data-pick]'));
  var N=25, MID=12, sets={}, at=0, frame=MID, timer=0, canvas=document.createElement('canvas'), pen=canvas.getContext('2d');
  canvas.className='turned'; canvas.hidden=true; canvas.setAttribute('aria-hidden','true'); view.appendChild(canvas);
  /* Files can exist at build time but fail in transit. Keep the full size still behind the centre angle. */
  function recover(){
    var it=items[at];
    if(!it.still||img.getAttribute('src')!==it.pic+v||(!img.complete||img.naturalWidth)) return;
    it.pic=it.still; delete it.still;
    img.src=it.pic+v;
  }
  img.addEventListener('error',recover);
  recover();
  function src(i){ return items[at].turn+(i<10?'0':'')+i+'.webp'+v; }
  function load(){
    var t=items[at].turn; if(!t||!pen) return null; if(sets[t]) return sets[t];
    // Keep one active set. Six groups of 25 decoded 640px frames use about 234 MiB.
    sets={}; var s=sets[t]=[], left=N, good=0;
    function ready(){
      if(--left||sets[items[at].turn]!==s) return;
      if(!good){ rest(); arrows.hidden=true; box.classList.remove('turns'); }
    }
    /* nearest angles first */
    for(var d=0;d<=MID;d++) [MID+d,MID-d].forEach(function(i){
      if(s[i]) return; var m=s[i]=new Image(); m.src=src(i);
      m.decode().then(function(){ m.ok=1; if(i!==MID) good++; if(sets[items[at].turn]===s) draw(); ready(); },ready);
    });
    return s;
  }
  function draw(){
    var s=sets[items[at].turn]; if(!s||frame===MID) return;
    /* the closest angle that has arrived */
    for(var d=0;d<N;d++){ var m=s[frame-d]&&s[frame-d].ok?s[frame-d]:s[frame+d]&&s[frame+d].ok?s[frame+d]:null; if(m) break; }
    if(!m||m===s[MID]) return;
    if(canvas.width!==m.naturalWidth||canvas.height!==m.naturalHeight){ canvas.width=m.naturalWidth; canvas.height=m.naturalHeight; }
    pen.clearRect(0,0,canvas.width,canvas.height); pen.drawImage(m,0,0); canvas.hidden=false; img.style.visibility='hidden';
  }
  function go(i){ frame=Math.max(0,Math.min(N-1,i)); if(frame===MID){ canvas.hidden=true; img.style.visibility=''; return; } load(); draw(); }
  function rest(){ clearInterval(timer); frame=MID; canvas.hidden=true; img.style.visibility=''; }
  function pick(i){
    rest(); held=null; box.classList.remove('held'); if(at!==i||arrows.hidden) sets={}; at=i; var it=items[i]; img.src=it.pic+v; img.alt=it.cap; cap.textContent=it.cap;
    box.classList.toggle('turns',!!(pen&&it.turn)); arrows.hidden=!(pen&&it.turn);
    pics.forEach(function(b,j){ b.setAttribute('aria-pressed',j===i?'true':'false'); });
  }
  pics.forEach(function(b,i){ b.addEventListener('click',function(){ pick(i); }); });
  box.classList.toggle('turns',!!(pen&&items[0].turn)); arrows.hidden=!(pen&&items[0].turn);
  arrows.addEventListener('click',function(e){
    var b=e.target.closest('[data-turn]'); if(!b) return;
    var n=+b.getAttribute('data-turn'), to=Math.max(0,Math.min(N-1,frame+n*4)); clearInterval(timer);
    if(!n) return rest();
    if(to===frame) return;
    if(matchMedia('(prefers-reduced-motion:reduce)').matches) return go(to);
    timer=setInterval(function(){ if(frame===to) return clearInterval(timer); go(frame+n); },32); go(frame+n);
  });
  var held=null;
  view.addEventListener('pointerdown',function(e){ if(e.button||arrows.hidden||!items[at].turn) return; clearInterval(timer); held={x:e.clientX,f:frame}; try{ view.setPointerCapture(e.pointerId); }catch(x){} box.classList.add('held'); });
  view.addEventListener('pointermove',function(e){ if(!held) return; var f=held.f+Math.round((e.clientX-held.x)/(view.clientWidth/30)); if(f!==frame) go(f); });
  ['pointerup','pointercancel','lostpointercapture'].forEach(function(n){ view.addEventListener(n,function(){ held=null; box.classList.remove('held'); }); });
})();
