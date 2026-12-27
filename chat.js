/* Help chat. Asks /api/chat (Google Gemini behind our function) and falls back to the written
   answers below if that fails for any reason. The panel is built on first open, so it costs a
   visitor nothing. Messages go as {role, text}. Never state a price, a promised date or a
   compliance guarantee here. */
(function(){
  "use strict";
  var Q="<a href='quote.html'>Get a Quote</a>", E="<a href='mailto:customerservice@michiganshippers.com'>customerservice@michiganshippers.com</a>", P="<a href='tel:+16169356680'>(616) 935-6680</a>";
  /* Only the foil lids that seal pods have a minimum. A pod carton label, a foil sticker or a
     label for a tin lid is an ordinary label. */
  var OTHER=/\b(labels?|stickers?|cartons?|cases?|box(es)?|tins?|metal|plastic|jars?|bottles?|shipping|barcodes?|warning|safety|asset|inventory|candles?|food|wine|beer)\b/;
  function lid(t){
    if(/\b(foil|metallic|pods?|keurig|k ?cups?) (pod |cup )?lids?\b/.test(t)) return !/\blids? (carton |box |case )?(labels?|stickers?)\b/.test(t);
    return /\b(lids?|keurig|k ?cups?|pods?)\b/.test(t)&&!OTHER.test(t);
  }

  /* First match wins, so the question being asked comes before the product it mentions. */
  var ANSWERS=[
    [/\b(human|person|someone|representative|agent)\b/, "Happy to connect you. Call "+P+" or email "+E+". We are in Monday to Friday, 9:00 AM to 5:00 PM."],
    [/\b(where is|track|tracking|status)\b.*\b(order|package|shipment)\b|\btrack(ing)?\b/, "For supply orders, <a href='account.html'>sign in here</a>. For a custom label order, call "+P+" and we will look it up."],
    [/\b(price|prices|pricing|cost|costs|how much (is|are|do|does|would|for)|quote|estimate|ballpark|rates?|expensive|cheap)\b/, "Every label is priced to the job: type, size, material and quantity. Send those through "+Q+" and a specialist will price it for you. It is free."],
    [/\b(minimums?|moq|smallest|how few|how many (do|must) (i|we) (need|have)|small (batch|run|order)|at least)\b/, function(t){
      return lid(t)?"Foil lids start at <strong>5,000 lids</strong>. They are our only product with a minimum."
        :OTHER.test(t)?"No minimum on those. First runs and small batches are welcome."
        :"What are you looking to print? It depends on the product, so tell me and I can answer exactly."; }],
    [/\b(rush|urgent|asap|hurry|deadline|tomorrow|this week)\b/, "Tell us your date and we will do our best. Rush jobs are handled case by case, so calling "+P+" is quickest."],
    [/\b(turnaround|how (fast|soon|long|quick)|lead time|when (can|will|would))\b/, "Most orders ship in <strong>10 days or less</strong>, foil lids included."],
    [/\b(sample|samples)\b/, "Samples are free. Email "+E+" and tell us what you would like to see."],
    [/\b(proof|proofs|approve|approval)\b/, "Yes. We send a proof for your approval before anything goes to press."],
    [/\b(no design|need a design|design (help|it|my|a)|help (me )?design|logo|designer)\b/, "Our design team can start from a sketch, an idea or nothing at all. Tell us about it through "+Q+"."],
    [/\b(files?|format|artwork|vector|illustrator|eps|pdf|svg|tiff?|png|jpe?g)\b/, "AI, EPS, PDF and SVG print sharpest. High resolution PNG or TIFF also work. You can attach up to 5 files in "+Q+"."],
    [/\b(canada|mexico|international(ly)?|overseas|abroad|outside the (us|united states))\b/, "We focus on the United States but can sometimes help with an international order. Email "+E+" to check."],
    [/\b(where (do|can) you (ship|deliver)|do you (ship|deliver)|ship to|nationwide|shipping (cost|area|time)|deliver(y)?)\b/, "We ship across the entire United States."],
    [/\b(fda|nutrition|compliance|compliant|regulat\w*|ingredients?|allergens?)\b/, "We have decades of experience printing nutrition, ingredient and safety labels and will lay yours out with you. Final wording and approval stay with you and your regulator."],
    [/\b(managed|just in time|hold (my )?inventory|white glove|storage)\b/, "Our managed inventory program holds your labels and prints to your real demand. <a href='quote.html?type=managed'>Ask for a private consultation</a>."],
    [/\b(hours|open|closed)\b/, "Monday to Friday, 9:00 AM to 5:00 PM."],
    [/\b(where are you|address|located|location|visit|spring lake)\b/, "17369 Taft Rd, Spring Lake, MI 49456."],
    [/\b(how old|history|family|how many years|in business|since when)\b/, "Family owned and operated since 1969. That is 57 years."],
    [/\b(phone|call|email|contact|reach)\b/, "Call "+P+", toll free <a href='tel:+18004424639'>(800) 442-4639</a>, or email "+E+"."],
    [/\b(printers?|ribbons?|printhead|scanner|applicator|supplies|zebra|sato|datamax|honeywell|software)\b/, "We carry printers, ribbons, applicators, scanners and software. <a href='store.html'>Shop supplies</a>."],
    [lid, "Yes, we print Keurig compatible foil lids for coffee, cocoa and tea pods. <a href='labels-foil-lids.html'>See the lid specs</a>."],
    [/\b(shipping|carton|pallet|4 ?x ?6)\b/, "Yes, we print those. <a href='labels-shipping-labels.html'>See shipping label specs</a>."],
    [/\b(barcodes?|upc|gs1|rack|bin)\b/, "Yes, we print those. <a href='labels-barcode-labels.html'>See barcode label specs</a>."],
    [/\b(warning|safety|hazard|caution|danger)\b/, "Yes, we print those. <a href='labels-warning-safety.html'>See warning label specs</a>."],
    [/\b(asset|serial|nameplate|rating plate)\b/, "Yes, we print those. <a href='labels-asset-serial.html'>See asset label specs</a>."],
    [/\b(inventory|dots?|color cod\w*)\b/, "Yes, we print those. <a href='labels-inventory-dots.html'>See inventory label specs</a>."],
    [/\b(food|candy|coffee|sauce|wine|beer|beverage|drink)\b/, "Yes, we print those. <a href='labels-food-beverage.html'>See food and beverage specs</a>."],
    [/\b(material|materials|stock|paper|film|finish|finishes|metal|tin)\b/, "Paper and film stocks in a range of finishes, plus metal and foil."],
    [/\b(print|make|offer|labels?|stickers?|jars?|bottles?|boxes)\b/, "We print eight kinds of label, from product and food to barcode and safety. <a href='labels.html'>See them all</a>, or tell me what it goes on."],
    [/\b(thanks?|thank you|thx)\b/, "You are welcome. Anything else?"],
    [/^\s*(hi|hello|hey|good (morning|afternoon|evening))\b/, "Hi. What are you looking to print?"]
  ];
  function answer(s){
    var t=String(s).toLowerCase().replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
    for(var i=0;i<ANSWERS.length;i++) if(typeof ANSWERS[i][0]==='function'?ANSWERS[i][0](t):ANSWERS[i][0].test(t)) return typeof ANSWERS[i][1]==='function'?ANSWERS[i][1](t):ANSWERS[i][1];
    return "That one is best answered by a person. Call "+P+", email "+E+", or use "+Q+".";
  }
  window.mssAnswer=answer;

  var fab=document.createElement('button'), panel=null, history=[], body, input;
  fab.className='chat-fab'; fab.type='button'; fab.setAttribute('aria-label','Ask a question'); fab.setAttribute('aria-expanded','false');
  fab.innerHTML="<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M21 11.5a8.38 8.38 0 0 1-8.5 8.5 8.5 8.5 0 0 1-3.8-.9L3 21l1.9-5.7A8.38 8.38 0 0 1 4 11.5 8.5 8.5 0 0 1 12.5 3 8.38 8.38 0 0 1 21 11.5z'/></svg><span>Ask us</span>";
  document.body.insertBefore(fab,document.querySelector('footer'));

  function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function add(html,who){ var m=document.createElement('div'); m.className='chat-msg chat-'+who; m.innerHTML=html; body.appendChild(m); body.scrollTop=body.scrollHeight; return m; }
  function ask(){
    var c=window.AbortController?new AbortController():null, t=setTimeout(function(){ if(c) c.abort(); },11000);
    return fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:history.slice(-8)}),signal:c?c.signal:undefined})
      .then(function(r){ return r.ok?r.json():null; }).then(function(d){ clearTimeout(t); return d&&d.reply?String(d.reply):null; }).catch(function(){ clearTimeout(t); return null; });
  }
  function send(text){
    text=(text||'').trim(); if(!text) return;
    add(esc(text),'user'); history.push({role:'user',text:text});
    var wait=add('One moment\u2026','bot');
    ask().then(function(r){
      if(r){ history.push({role:'assistant',text:r}); wait.innerHTML=esc(r).replace(/\n+/g,'<br>').replace(/customerservice@michiganshippers\.com/g,E); }
      else { var a=answer(text); wait.innerHTML=a; history.push({role:'assistant',text:a.replace(/<[^>]+>/g,'')}); }
      body.scrollTop=body.scrollHeight;
    });
  }
  function build(){
    panel=document.createElement('div'); panel.className='chat-panel'; panel.hidden=true; panel.setAttribute('role','dialog'); panel.setAttribute('aria-label','Ask a question');
    panel.innerHTML="<div class='chat-head'><b>Ask Michigan Shippers</b><button type='button' aria-label='Close'>&times;</button></div><div class='chat-body' role='log'></div><div class='chat-chips'></div><form><input type='text' placeholder='Type your question' autocomplete='off' aria-label='Your question'><button class='btn btn-primary'>Send</button></form><p>Automated answers. For a person, call "+P+".</p>";
    document.body.appendChild(panel);
    body=panel.querySelector('.chat-body'); input=panel.querySelector('input');
    ['What do you print?','How fast is it?','Is there a minimum?'].forEach(function(c){
      var b=document.createElement('button'); b.type='button'; b.textContent=c; b.addEventListener('click',function(){ send(c); }); panel.querySelector('.chat-chips').appendChild(b);
    });
    panel.querySelector('.chat-head button').addEventListener('click',close);
    panel.querySelector('form').addEventListener('submit',function(e){ e.preventDefault(); send(input.value); input.value=''; });
    add('What are you looking to print? I can answer questions about labels, timing, files and samples.','bot');
  }
  function open(){ if(!panel) build(); panel.hidden=false; fab.hidden=true; input.focus(); if(window.mssTrack) mssTrack('chat-open'); }
  function close(){ panel.hidden=true; fab.hidden=false; fab.focus(); }
  fab.addEventListener('click',open);
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&panel&&!panel.hidden) close(); });

  /* step aside when the quote form is on screen, so it never sits on a field or the send button */
  var q=document.getElementById('quoteForm');
  if(q&&'IntersectionObserver' in window) new IntersectionObserver(function(es){ fab.classList.toggle('away',es[0].isIntersecting); }).observe(q);
})();
