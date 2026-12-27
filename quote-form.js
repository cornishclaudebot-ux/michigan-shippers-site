/* Quote form delivery for michiganshippers.com.

   Two independent paths, tried in order, so one broken host never eats a lead:
     1. Netlify Forms: stores the request and notifies the office. Works when
        Netlify serves the page. The fields are registered by the hidden static
        form in index.html, so a new field must be added there too.
     2. /api/quote: emails the office through Resend. Runs on Vercel, and
        netlify.toml proxies the same path there.
   The thank you page appears only after a real 2xx. If both paths fail the
   visitor sees an honest error with the email and phone number.

   History: on Dec 26 2026 a deploy put path 2 on a host that did not have it,
   with path 1 removed, and every request returned 404. Keep both. */
(function(){
  "use strict";
  var form=document.getElementById('quoteForm');
  if(!form) return;
  var note=document.getElementById('formNote');
  var FIELDS=['name','email','phone','company','label_type','quantity','deadline','message','source','bot-field'];
  var MAX_FILES=5, MAX_NETLIFY=7500000, MAX_API=2300000;

  function readFile(f){
    return new Promise(function(res,rej){
      var r=new FileReader();
      r.onload=function(){ var s=String(r.result); res({filename:f.name, content:s.slice(s.indexOf(',')+1)}); };
      r.onerror=rej; r.readAsDataURL(f);
    });
  }
  function fail(msg){
    if(!note) return;
    note.setAttribute('role','alert');
    note.classList.add('bad');
    note.innerHTML=msg+' You can also email <a href="mailto:customerservice@michiganshippers.com">customerservice@michiganshippers.com</a> or call <a href="tel:+16169356680">(616) 935-6680</a>.';
  }
  function values(){
    var fd=new FormData(form), o={};
    FIELDS.forEach(function(k){ o[k]=String(fd.get(k)||''); });
    return o;
  }
  function viaNetlify(v,files){
    var fd=new FormData();
    fd.append('form-name','quote');
    fd.append('subject','New label quote request from michiganshippers.com');
    FIELDS.forEach(function(k){ fd.append(k,v[k]); });
    files.forEach(function(f,i){ fd.append('attachment'+(i+1),f,f.name); });  /* one file per field */
    return fetch('/',{method:'POST',body:fd}).then(function(r){ if(!r.ok) throw new Error('forms '+r.status); });
  }
  function viaApi(v,files,total){
    if(total>MAX_API) return Promise.reject(new Error('too large for the email path'));
    return Promise.all(files.map(readFile)).then(function(atts){
      v.attachments=atts;
      return fetch('/api/quote',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(v)});
    }).then(function(r){ if(!r.ok) throw new Error('api '+r.status); });
  }

  form.addEventListener('submit',function(e){
    e.preventDefault();
    var btn=form.querySelector('button[type=submit]'), orig=btn.textContent;
    var input=document.getElementById('artwork');
    var files=input&&input.files?[].slice.call(input.files):[];
    var total=files.reduce(function(n,f){ return n+f.size; },0);
    if(files.length>MAX_FILES) return fail('Please attach up to '+MAX_FILES+' files.');
    if(total>MAX_NETLIFY) return fail('Those files are too large for the form (about 7 MB in total is the limit).');
    btn.disabled=true; btn.textContent='Sending\u2026';
    if(note) note.classList.remove('bad');
    var v=values();
    viaNetlify(v,files).catch(function(){ return viaApi(v,files,total); }).then(function(){
      document.dispatchEvent(new CustomEvent('mss:quote-sent',{detail:v}));
      window.location.href='/thanks.html';
    }).catch(function(){
      btn.disabled=false; btn.textContent=orig;
      fail('Something went wrong sending that, so it did not reach us.');
    });
  });
})();
