(function () {
  document.querySelectorAll('[data-sg-home]').forEach(function (home) {
    // Previously published Tilda blocks still contain the original anchor.
    var presentation=home.closest('[data-sg-page]').querySelector('[data-sg-dock-action][href="#sg-ui"]');
    if(presentation) presentation.href='/sg_ui';
    var news=home.querySelector('.sg-news'), toggle=home.querySelector('[data-news-toggle]'), list=home.querySelector('.sg-news__list');
    // Existing Tilda pages may still contain sample cards. Only show the live feed.
    news.hidden=true;
    news.style.display='none';
    list.replaceChildren();
    var articles=[];
    function thumb(item){
      var el=document.createElement(item.cover?'img':'span');
      el.className='sg-news__thumb';
      if(item.cover){el.alt='';el.src=item.cover;el.loading='lazy';}
      else el.textContent=Array.from(item.title)[0].toUpperCase();
      return el;
    }
    function label(kind,value){
      var el=document.createElement('span');
      el.className='sg-news__'+kind;
      el.textContent=value;
      return el;
    }
    var viewer=document.createElement('section');
    viewer.hidden=true;
    viewer.tabIndex=-1;
    viewer.className='sg-case-view sg-news-view';
    viewer.setAttribute('aria-label','Новость');
    home.closest('.sg-page-content').append(viewer);
    var scroll=home.closest('.sg-content-scroll'), nav=home.closest('[data-sg-page]');
    var dock=nav.querySelector('.sg-dock');
    function articleOpen(item){
      if(!window.SGUI?.renderCase || !viewer.hidden)return;
      close();
      viewer.hidden=false;
      viewer.scrollTop=0;
      window.SGUI.renderCase(item,viewer);
      var date=label('meta',formatDate(item.date));
      viewer.querySelector('.sg-case-content__hero').append(date);
      scroll.inert=true;
      dock.dataset.sgCanGoBack='true';
      nav.dispatchEvent(new Event('sg:case-visibility'));
      viewer.focus({preventScroll:true});
      if(viewer.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)
        viewer.animate([{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'none'}],{duration:360,easing:'cubic-bezier(.22,1,.36,1)'});
    }
    function articleClose(){
      viewer.hidden=true;viewer.replaceChildren();scroll.inert=false;
      dock.dataset.sgCanGoBack='false';
      nav.dispatchEvent(new Event('sg:case-visibility'));
      toggle.focus({preventScroll:true});
    }
    nav.addEventListener('sg:back',function(e){
      if(viewer.hidden)return;
      e.preventDefault();
      articleClose();
    });
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape'&&!viewer.hidden)articleClose();
    });
    function formatDate(date){
      return new Date(date+'T00:00:00Z').toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
    }
    fetch('https://sg-ui-editor.d-beresnev.workers.dev/public/news')
      .then(function(res){if(!res.ok)throw Error('News unavailable');return res.json();})
      .then(function(items){
        if(!Array.isArray(items)||!items.length)return;
        articles=items;
        items.forEach(function(item){
          var button=document.createElement('button'), copy=label('copy','');
          button.className='sg-news__item';button.type='button';
          copy.append(label('meta','Новость'),label('headline',item.title),label('meta',formatDate(item.date)));
          button.append(thumb(item),copy);
          button.addEventListener('click',function(){articleOpen(item);});
          list.append(button);
        });
        function ready(){
          if(!window.SGUI?.renderCase)return;
          close();news.hidden=false;news.style.removeProperty('display');
        }
        if(window.SGUI?.renderCase)ready();
        else window.addEventListener('load',ready,{once:true});
      }).catch(function(){news.hidden=true;});
    function close(){
      if(list.hidden && toggle.querySelector('.sg-news__thumbs') && !news.hidden)return;
      list.hidden=true;
      toggle.setAttribute('aria-expanded','false');
      toggle.textContent='';
      var count=list.querySelectorAll('.sg-news__item').length;
      var thumbs=document.createElement('span');
      thumbs.className='sg-news__thumbs';
      thumbs.setAttribute('aria-hidden','true');
      articles.slice(0,3).forEach(function(item){thumbs.appendChild(thumb(item));});
      if(count>3){var more=document.createElement('span');more.className='sg-news__more';more.textContent='+'+(count-3);thumbs.appendChild(more);}
      toggle.appendChild(thumbs);
      toggle.appendChild(document.createTextNode('Что нового?'));
    }
    close();
    toggle.addEventListener('click',function(){ if(!list.hidden){close();return;} list.hidden=false; toggle.setAttribute('aria-expanded','true'); toggle.textContent='Закрыть'; });
    document.addEventListener('pointerdown',function(e){if(!list.hidden&&!news.contains(e.target))close();});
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
