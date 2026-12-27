/* Quote list. Specs picked on the label pages are kept on this device, shown as their own
   editable lines on the quote form, and sent as text above the visitor's own words.
   It is not a cart: labels are printed to order, so there is never a price here.
   The list is cleared only by the visitor or by quote-form.js after a confirmed send. */
(function(){
  "use strict";
  function read(){ return mssPicks.get(); }
  function save(l){ mssPicks.set(l); }
  function write(l){ save(l); paint(); }
  function keyOf(it){ return [it.cat,it.label,it.sub||'',it.size,it.material].join('|'); }
  function fromBtn(b){ var d=b.dataset; return {cat:d.cat,catName:d.catname,label:d.label,size:d.size,format:d.format,material:d.material,adhesive:d.adhesive,sub:d.sub||'',subAxis:d.subaxis||'',min:+d.min||0}; }
  function toggle(it){
    var l=read(),k=keyOf(it),i=l.findIndex(function(x){ return keyOf(x)===k; });
    if(i>-1) l.splice(i,1); else { l.push(it); if(window.mssTrack) mssTrack('quote-list-add',{type:it.cat}); }
    write(l);
  }
  function clear(){ write([]); }
  function toText(l){
    l=l||read(); if(!l.length) return '';
    return ['Picked on the website:'].concat(l.map(function(it,i){
      var size=(it.subAxis||'').toLowerCase()==='size'&&it.sub?it.sub:it.size;
      return (i+1)+'. '+it.label+(it.sub?', '+it.subAxis+': '+it.sub:'')+(it.amount?'\n   How many: '+it.amount:'')+
        '\n   '+it.catName+'. Size '+size+'. '+it.material+'. '+it.adhesive+'. '+it.format+'.'+(it.min?' Minimum '+it.min.toLocaleString('en-US')+'.':'');
    })).join('\n');
  }

  var tray;
  function paint(){
    var l=read(), n=l.length;
    if(!tray && n && document.querySelector('[data-list]')){
      tray=document.createElement('div'); tray.className='qtray bar'; tray.setAttribute('role','region'); tray.setAttribute('aria-label','Your quote');
      tray.innerHTML='<div><span role="status"></span><button type="button" class="linkbtn">Clear</button><a class="btn btn-primary" href="quote.html">Review Quote</a></div>';
      document.body.appendChild(tray);
      tray.querySelector('button').addEventListener('click',clear);
    }
    if(tray){ tray.hidden=!n; tray.querySelector('span').textContent=n+(n===1?' item':' items')+' on your quote'; }
    document.documentElement.classList.toggle('has-tray', !!(tray&&n));
    document.querySelectorAll('[data-list]').forEach(function(b){
      var k=keyOf(fromBtn(b)), on=l.some(function(x){ return keyOf(x)===k; });
      b.classList.toggle('added',on); b.setAttribute('aria-pressed',on?'true':'false');
      if(b.classList.contains('qadd')) b.textContent=on?'On Your Quote':'Add to Quote';
    });
    document.querySelectorAll('[data-expand]').forEach(function(t){
      var p=document.getElementById(t.getAttribute('aria-controls')), c=p?p.querySelectorAll('.added').length:0, s=t.querySelector('[data-picked]');
      s.hidden=!c; s.textContent=c+' picked';
    });
    form(l);
    document.dispatchEvent(new CustomEvent('mss-picks'));
  }

  /* editable lines on the quote form */
  function form(l){
    var box=document.getElementById('qlist'); if(!box) return;
    if(box.contains(document.activeElement)&&document.activeElement.tagName==='INPUT') return;  /* never rebuild under someone typing */
    box.hidden=!l.length; box.textContent=''; if(!l.length) return;
    var h=document.createElement('div'); h.className='qhead';
    h.innerHTML='<b></b><button type="button" class="linkbtn">Clear all</button>';
    h.querySelector('b').textContent='Your picks ('+l.length+')';
    h.querySelector('button').addEventListener('click',function(){ clear(); document.getElementById('msg').focus(); });
    box.appendChild(h);
    l.forEach(function(it,i){
      var r=document.createElement('div'); r.className='qline';
      r.innerHTML='<span><b></b><small></small></span><input type="text" inputmode="numeric" maxlength="20" placeholder="How many"><button type="button" class="linkbtn">Remove</button>';
      r.querySelector('b').textContent=it.label+(it.sub?': '+it.sub:'');
      r.querySelector('small').textContent=((it.subAxis||'').toLowerCase()==='size'&&it.sub?'':it.size+', ')+it.material+(it.min?', '+it.min.toLocaleString('en-US')+' minimum':'');
      var inp=r.querySelector('input'); inp.value=it.amount||''; inp.setAttribute('aria-label','How many '+it.label+(it.sub?' '+it.sub:''));
      inp.addEventListener('input',function(){ var x=read(); if(x[i]){ x[i].amount=inp.value.trim(); save(x); } });
      var rm=r.querySelector('button'); rm.setAttribute('aria-label','Remove '+it.label+(it.sub?' '+it.sub:''));
      rm.addEventListener('click',function(){ var x=read(); x.splice(i,1); write(x); var nx=box.querySelectorAll('.qline button'); (nx[Math.min(i,nx.length-1)]||document.getElementById('msg')).focus(); });
      box.appendChild(r);
    });
  }

  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-list]'); if(b) return toggle(fromBtn(b));
    var t=e.target.closest('[data-expand]'); if(!t) return;
    var p=document.getElementById(t.getAttribute('aria-controls')), open=t.getAttribute('aria-expanded')==='true';
    t.setAttribute('aria-expanded',open?'false':'true'); p.hidden=open;
  });
  addEventListener('pageshow',function(e){ if(e.persisted) paint(); });
  addEventListener('storage',function(e){ if(e.key===mssPicks.key||e.key===null) paint(); });
  window.MSSQuote={all:read,clear:clear,toText:toText};
  paint();
})();
