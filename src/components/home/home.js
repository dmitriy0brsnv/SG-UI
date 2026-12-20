(function () {
  document.querySelectorAll('[data-sg-home]').forEach(function (home) {
    // Previously published Tilda blocks still contain the original anchor.
    var presentation=home.closest('[data-sg-page]').querySelector('[data-sg-dock-action][href="#sg-ui"]');
    if(presentation) presentation.href='/sg_ui';
    var news=home.querySelector('.sg-news'), toggle=home.querySelector('[data-news-toggle]'), list=home.querySelector('.sg-news__list');
    function close(){
      list.hidden=true;
      toggle.setAttribute('aria-expanded','false');
      toggle.textContent='';
      var count=list.querySelectorAll('.sg-news__item').length;
      var thumbs=document.createElement('span');
      thumbs.className='sg-news__thumbs';
      thumbs.setAttribute('aria-hidden','true');
      for(var i=0;i<Math.min(count,3);i++){var thumb=document.createElement('span');thumb.className='sg-news__thumb';thumbs.appendChild(thumb);}
      if(count>3){var more=document.createElement('span');more.className='sg-news__more';more.textContent='+'+(count-3);thumbs.appendChild(more);}
      toggle.appendChild(thumbs);
      toggle.appendChild(document.createTextNode('Что нового?'));
    }
    close();
    toggle.addEventListener('click',function(){ if(!list.hidden){close();return;} list.hidden=false; toggle.setAttribute('aria-expanded','true'); toggle.textContent='Закрыть'; });
    document.addEventListener('pointerdown',function(e){if(!news.contains(e.target))close();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});
    var cookie=home.querySelector('.sg-cookie');
    var page=home.closest('[data-sg-page]'), trigger=page.querySelector('.sg-dock-trigger');
    var mobile=window.matchMedia('(max-width: 991px)');
    var cookieVisible=true;
    function updateCookie(){ var blocked=!cookie.hidden && cookieVisible && mobile.matches && !page.querySelector('.sg-case-view:not([hidden])'); if(trigger) trigger.inert=blocked; home.closest('.sg-page-content').classList.toggle('sg-cookie-blocking',blocked); }
    try { if(localStorage.getItem('sg-cookie-notice')==='accepted') cookie.hidden=true; } catch(e) {}
    updateCookie();
    if ('IntersectionObserver' in window) {
      var visibility=new IntersectionObserver(function(entries){
        cookieVisible=entries[entries.length-1].isIntersecting;
        updateCookie();
      },{root:page.querySelector('.sg-content-scroll')});
      visibility.observe(cookie);
    }
    page.addEventListener('sg:case-visibility',updateCookie);
    mobile.addEventListener('change',updateCookie);
    cookie.querySelector('button').addEventListener('click',function(e){e.stopPropagation(); try{localStorage.setItem('sg-cookie-notice','accepted');}catch(e){} cookie.classList.add('is-closing'); setTimeout(function(){cookie.hidden=true;updateCookie();},250);});
  });
}());
