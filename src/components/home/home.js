(function () {
  document.querySelectorAll('[data-sg-home]').forEach(function (home) {
    var news=home.querySelector('.sg-news'), toggle=home.querySelector('[data-news-toggle]'), list=home.querySelector('.sg-news__list');
    function close(){ list.hidden=true; toggle.setAttribute('aria-expanded','false'); toggle.innerHTML='<span class="sg-news__thumb"></span>Что нового?'; }
    toggle.addEventListener('click',function(){ if(!list.hidden){close();return;} list.hidden=false; toggle.setAttribute('aria-expanded','true'); toggle.textContent='Закрыть'; });
    document.addEventListener('pointerdown',function(e){if(!news.contains(e.target))close();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});
    var cookie=home.querySelector('.sg-cookie');
    try { if(localStorage.getItem('sg-cookie-notice')==='accepted') cookie.hidden=true; } catch(e) {}
    cookie.querySelector('button').addEventListener('click',function(){try{localStorage.setItem('sg-cookie-notice','accepted');}catch(e){} cookie.classList.add('is-closing'); setTimeout(function(){cookie.hidden=true;},250);});
  });
}());
