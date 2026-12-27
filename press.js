/* Home page: the still picture of the press starts running once the page is idle. It loads after everything
   else, only plays while it is on screen, and never loads for reduced motion or data saver. */
(function(){
  "use strict";
  var hero=document.getElementById('hero'); if(!hero) return;
  var calm=matchMedia('(prefers-reduced-motion:reduce)'), net=navigator.connection||{};
  if(calm.matches||net.saveData||/2g/.test(net.effectiveType||'')) return;
  function start(){
    var v=document.createElement('video'), b=document.createElement('button'), stopped=false, seen=true;
    v.muted=v.loop=v.playsInline=true; v.setAttribute('muted',''); v.setAttribute('playsinline',''); v.setAttribute('aria-hidden','true'); v.tabIndex=-1;
    v.src='images/press/'+(matchMedia('(max-width:720px)').matches?'tall':innerWidth*devicePixelRatio>2600?'wide-4k':'wide')+'.mp4?'+(document.currentScript||document.querySelector('script[src^="press.js"]')).src.split('?')[1];
    b.type='button'; b.className='press-stop';
    function run(){ stopped||!seen||document.hidden?v.pause():v.play().catch(function(){}); }
    function face(){ b.setAttribute('aria-label',stopped?'Play the moving picture':'Pause the moving picture'); b.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="'+(stopped?'M8 5l12 7-12 7z':'M7 5h4v14H7zM13 5h4v14h-4z')+'"/></svg>'; }
    b.addEventListener('click',function(){ stopped=!stopped; face(); run(); });
    v.addEventListener('playing',function(){ v.classList.add('on'); if(!b.isConnected) hero.appendChild(b); },{once:true});
    face(); hero.querySelector('.press').appendChild(v);
    new IntersectionObserver(function(e){ seen=e[0].isIntersecting; run(); }).observe(hero);
    document.addEventListener('visibilitychange',run);
    calm.addEventListener&&calm.addEventListener('change',function(){ if(calm.matches){ stopped=true; face(); run(); } });
  }
  function soon(){ (window.requestIdleCallback||function(f){ setTimeout(f,300); })(start); }
  document.readyState==='complete'?soon():addEventListener('load',soon);
})();
