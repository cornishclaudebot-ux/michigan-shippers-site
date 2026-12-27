/* Quote form delivery. Two independent paths, tried in order, so one broken host never eats a lead:
     1. Netlify Forms stores the request and notifies the office. The fields are registered by the
        hidden form in tools/build.js, so a new field must be added there too. Netlify answers a
        stored request with its "form submission has been received" page. A plain 200 is NOT proof,
        because any static host can answer 200 with the home page.
     2. /api/quote emails the office. It must answer JSON {ok:true}, which the server only sends
        when the mail service returned a message id.
   The thank you page appears only after one of those. Otherwise nothing typed is lost and the
   visitor sees an honest error. History: on Dec 26 2026 a deploy left only path 2 on a host that
   did not have it, and every request returned 404. Keep both. */
(function(){
  "use strict";
  var form=document.getElementById('quoteForm'); if(!form) return;
  var $=function(id){ return document.getElementById(id); };
  var note=$('formNote'), noteText=note.textContent, input=$('artwork'), busy=false;
  var FIELDS=['name','email','phone','company','label_type','quantity','deadline','message','source','bot-field'];
  var MAX_FILES=5, MAX_NETLIFY=7500000, MAX_API=2300000;
  var DRAFT='mss_draft', ME='mss_me', DRAFTED=['type','quantity','msg','deadline','name','email','phone','company'], WHO=['name','email','phone','company'];
  var store=window.mssStore||{get:function(){ return null; },set:function(){ return false; }};
  function get(s,k){ return store.get(s,k); }
  function put(s,k,v){ return store.set(s,k,v); }

  /* "What do you need?" remembers who set it. user = chosen by hand, kept. link = the page they
     came from. picks = worked out from the quote list, so it follows the list as it changes. */
  var type=$('type'), typeBy='', chosenWith='';   /* chosenWith = what was on the list when they chose */
  function cats(){ return (window.MSSQuote?MSSQuote.all():[]).map(function(p){ return p.cat; }).filter(function(c,i,a){ return a.indexOf(c)===i; }); }
  function setType(id,by){
    var o=[].find.call(type.options,function(x){ return (x.dataset.id||'')===id; });
    if(o){ o.selected=true; typeBy=by; }
  }
  function followPicks(){
    var c=cats();
    /* a choice by hand stands until they pick something new after it */
    if(typeBy==='user'&&(!c.length||c.join()===chosenWith)) return;
    if(c.length) setType(c.length>1?'several':c[0],'picks');
    else if(typeBy==='picks') setType('','');
  }

  /* ---- fill in: this visit's draft, then saved details, then what the link asked for ---- */
  function restore(){
    var d=get('sessionStorage',DRAFT), me=get('localStorage',ME), q=new URLSearchParams(location.search);
    if(d){ DRAFTED.forEach(function(k){ if(d[k]) $(k).value=d[k]; }); typeBy=d.typeBy||''; chosenWith=d.chosenWith||''; }
    if(me) WHO.forEach(function(k){ if(me[k]&&!$(k).value)$(k).value=me[k]; });
    $('remember').checked=!!me; $('rememberNote').hidden=!me;
    if(!(d&&d.url===location.search)){          /* a new link, not a reload */
      var want=q.get('type')||'', item=(q.get('item')||'').replace(/\s+/g,' ').trim().slice(0,90), line='Item: '+item;
      if(want && (typeBy!=='user' || item || /^(managed|design)$/.test(want))) setType(want,'link');
      var now=$('msg').value;
      if(item && now.split('\n').indexOf(line)<0) $('msg').value=(now.trim()?now.replace(/\s+$/,'')+'\n':'')+line+'\n';
    }
    if(!/^(managed|design|supplies)$/.test(type.selectedOptions[0].dataset.id||'')) followPicks();
    if($('company').value||$('deadline').selectedIndex>0) $('moreFields').open=true;
    saveDraft();
  }
  function saveDraft(){ var d={url:location.search,typeBy:typeBy,chosenWith:chosenWith}; DRAFTED.forEach(function(k){ d[k]=$(k).value; }); put('sessionStorage',DRAFT,d); mirror(); }
  type.addEventListener('change',function(){ typeBy=type.selectedIndex>0?'user':''; chosenWith=cats().join(); });
  form.addEventListener('input',saveDraft); form.addEventListener('change',saveDraft);
  document.addEventListener('mss-picks',function(){ followPicks(); saveDraft(); });
  $('forgetMe').addEventListener('click',function(){
    put('localStorage',ME,null); WHO.forEach(function(k){ $(k).value=''; }); $('remember').checked=false; saveDraft(); $('rememberNote').hidden=true; $('name').focus();
  });

  /* ---- three short steps over the one form. The selects stay the truth; the pictures and
     buttons only set them. Without JavaScript the whole form shows at once. ---- */
  var step=0, at={}; form.querySelectorAll('.qs').forEach(function(x){ at[x.dataset.step]=x; });
  function mirror(){
    var ty=type.selectedOptions[0], many=$('quantity').value;
    form.querySelectorAll('[data-set]').forEach(function(b){
      var on=b.dataset.set==='type'?(ty.dataset.id||'')===b.dataset.v&&(type.selectedIndex>0||step>1):many===b.dataset.v;
      b.setAttribute('aria-pressed',on?'true':'false');
    });
    /* each pick has its own amount, so do not ask twice */
    var n=window.MSSQuote?MSSQuote.all().length:0; $('qtyLab').hidden=$('qtyLab').nextElementSibling.hidden=n>0;
    $('qsFor').textContent=type.selectedIndex>0?ty.textContent:''; $('qsFor').hidden=!type.selectedIndex;
  }
  function show(n,quiet){
    step=n; for(var k in at) at[k].hidden=+k!==n;
    $('qsHead').hidden=false; $('qsBack').hidden=n===1; $('qsCount').textContent='Step '+n+' of 3'; form.style.setProperty('--at',n/3); mirror();
    if(quiet) return;
    at[n].querySelector('h2').focus({preventScroll:true});
    var top=form.getBoundingClientRect().top-$('nav').getBoundingClientRect().bottom-14; if(top<0||top>240) scrollBy({top:top,behavior:'instant'});
  }
  /* each step is a stop for the phone's own Back button */
  function go(n){ history.pushState(Object.assign({},history.state,{step:n}),''); show(n); if(window.mssTrack) mssTrack('quote-step',{step:n}); }
  function next(){ var f=picked(), p=fileProblem(f,size(f)); if(p) return say(p,true); go(step+1); }
  addEventListener('popstate',function(e){ 
    if(e.state&&e.state.step) return show(e.state.step);
    history.replaceState(Object.assign({},e.state,{step:step}),'');   /* a jump link on this page, so stay on this step */
  });
  form.addEventListener('click',function(e){
    var b=e.target.closest('[data-set]'); if(!b) return;
    var el=$(b.dataset.set), o=[].find.call(el.options,function(x){ return b.dataset.set==='type'?(x.dataset.id||'')===b.dataset.v:x.value===b.dataset.v; });
    o.selected=true; el.dispatchEvent(new Event('change',{bubbles:true}));
    if(b.dataset.set==='type') go(2);
  });
  $('qsNext').addEventListener('click',next);
  $('qsBack').addEventListener('click',function(){ history.state&&history.state.step>first?history.back():go(step-1); });
  form.addEventListener('keydown',function(e){ if(e.key==='Enter'&&step<3&&e.target.tagName==='INPUT'&&e.target.type!=='file'){ e.preventDefault(); next(); } });
  restore();
  var first=type.selectedIndex>0||$('msg').value||(window.MSSQuote&&MSSQuote.all().length)?2:1;
  show(history.state&&history.state.step||first,true); history.replaceState(Object.assign({},history.state,{step:step}),'');

  function say(msg,bad){
    note.classList.toggle('bad',!!bad);
    note.textContent=msg;
    if(bad){
      note.setAttribute('role','alert');
      note.insertAdjacentHTML('beforeend',' You can also email <a href="mailto:customerservice@michiganshippers.com">customerservice@michiganshippers.com</a> or call <a href="tel:+16169356680">(616) 935-6680</a>.');
    } else note.removeAttribute('role');
  }
  function fileProblem(files,total){
    if(files.length>MAX_FILES) return 'Please attach up to '+MAX_FILES+' files.';
    var empty=files.find(function(f){ return !f.size; });
    if(empty) return '"'+empty.name+'" is empty, so it would not reach us. Please choose it again.';
    if(total>MAX_NETLIFY) return 'Those files add up to more than 7 MB, which is too large for this form. Remove them, send the request, then email the files to us.';
    return '';
  }
  function picked(){ return input&&input.files?[].slice.call(input.files):[]; }
  function size(files){ return files.reduce(function(n,f){ return n+f.size; },0); }
  function files(){ var f=picked(),p=fileProblem(f,size(f)); $('artClear').hidden=!f.length; say(p||noteText,!!p); }
  input.addEventListener('change',files);
  $('artClear').addEventListener('click',function(){ input.value=''; files(); input.focus(); });

  function readFile(f){
    return new Promise(function(res,rej){
      var r=new FileReader();
      r.onload=function(){ var s=String(r.result); res({filename:f.name,content:s.slice(s.indexOf(',')+1)}); };
      r.onerror=function(){ rej(new Error('read')); }; r.readAsDataURL(f);
    });
  }
  function values(){
    var fd=new FormData(form), o={}, list=window.MSSQuote?MSSQuote.toText():'';
    FIELDS.forEach(function(k){ o[k]=String(fd.get(k)||'').trim(); });
    if(list) o.quantity='Listed with each item';   /* never an old answer beside the picks */
    if(list) o.message=list+(o.message?'\n\nNotes:\n'+o.message:'');
    try{ var seen=+localStorage.getItem('mss_visits')||1; o.source=(localStorage.getItem('mss_source')||'')+(seen>1?', visit '+seen:''); }catch(e){}
    return o;
  }
  function timed(url,opt,ms){
    var c=window.AbortController?new AbortController():null, t=c&&setTimeout(function(){ c.abort(); },ms);
    if(c) opt.signal=c.signal;
    return fetch(url,opt).then(function(r){ return r.text().then(function(b){ clearTimeout(t); return {ok:r.ok,status:r.status,body:b}; }); });
  }
  function viaNetlify(v,files){
    var fd=new FormData();
    fd.append('form-name','quote');
    fd.append('subject',('NEW QUOTE REQUEST: '+[v.name,v.company,v.label_type].filter(Boolean).map(function(x){ return x.replace(/\s+/g,' ').trim().slice(0,45); }).join(', ')));
    FIELDS.forEach(function(k){ fd.append(k,v[k]); });
    files.forEach(function(f,i){ fd.append('attachment'+(i+1),f,f.name); });
    return timed('/',{method:'POST',body:fd},60000).then(function(r){
      if(!r.ok || !/submission has been received/i.test(r.body)) throw new Error('forms '+r.status);
    });
  }
  function viaApi(v,files,total){
    if(total>MAX_API) return Promise.reject(new Error('large'));
    return Promise.all(files.map(readFile)).then(function(atts){
      var b={}; for(var k in v) b[k]=v[k]; b.attachments=atts;
      return timed('/api/quote',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)},45000);
    }).then(function(r){
      var d=null; try{ d=JSON.parse(r.body); }catch(e){}
      if(!r.ok || !d || d.ok!==true) throw new Error('api '+r.status);
    });
  }

  form.addEventListener('submit',function(e){
    e.preventDefault(); if(busy) return;
    var files=picked(), total=size(files), p=fileProblem(files,total);
    if(p) return say(p,true);
    var btn=form.querySelector('button[type=submit]'), orig=btn.textContent, v=values(), picks=window.MSSQuote?MSSQuote.all().length:0;
    busy=true; btn.disabled=true; btn.textContent=files.length?'Sending your files\u2026':'Sending\u2026'; say(noteText);
    viaNetlify(v,files).catch(function(){ return viaApi(v,files,total); }).then(function(){
      var me={}; WHO.forEach(function(k){ me[k]=$(k).value.trim(); });
      put('localStorage',ME,$('remember').checked?me:null);   /* only when they ticked the box */
      if(window.MSSQuote) MSSQuote.clear(); put('sessionStorage',DRAFT,null);
      form.reset(); typeBy='';      /* so Back never brings a sent request up again on a shared computer */
      put('sessionStorage','mss_sent',{picks:picks,files:files.length});   /* counts only */
      location.href='/thanks.html';
    }).catch(function(err){
      busy=false; btn.disabled=false; btn.textContent=orig; if(window.mssTrack) mssTrack('quote-failed');
      say(err&&err.message==='large'
        ? 'Your request did not send, and the files are too large for our backup route. Everything you typed is still here. Remove the files and send again, then email the files to us.'
        : 'Your request did not send. Everything you typed is still here, so please try again.',true);
    });
  });
  addEventListener('pageshow',function(e){ if(e.persisted){ busy=false; var b=form.querySelector('button[type=submit]'); b.disabled=false; b.textContent='Send My Quote Request'; restore(); } });
})();
