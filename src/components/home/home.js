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
    const shell=home.closest('.sg-page-shell'),hero=home.querySelector('.sg-home__hero');
    const desktop=matchMedia('(min-width:992px)');
    // Older Tilda embeds still contain the original video and artwork.
    const video=hero.querySelector('video');
    if(video){video.pause();video.replaceChildren();video.removeAttribute('src');video.load();video.remove();}
    const logo=hero.querySelector('.sg-home__logo'),title=hero.querySelector('.sg-home__title');
    const assets=new URL('.',logo.src);
    logo.src=new URL('design-logo.svg',assets);
    title.src=new URL('design-title.png',assets);
    const orderUrl='https://t.me/dima_beresnev';
    const order=control('заказать',orderUrl);
    order.classList.add('sg-home__cta');
    order.dataset.sgRole='cta';
    const dockOrder=dock.querySelector('[href="#contact"]');
    if(dockOrder)dockOrder.href=orderUrl;
    const artboard=document.createElement('div'),tools=document.createElement('div');
    artboard.className='sg-home__art';
    artboard.append(logo,title,order);
    tools.className='sg-home__tools';
    for(const id of ['vk','telegram']){
      const social=control('');
      social.classList.add('sg-home__social');
      social.dataset.sgReady='true';
      social.dataset.network=id;
      social.setAttribute('aria-label',id==='vk'?'VK':'Telegram');
      social.disabled=true;
      const icon=document.createElement('img');
      icon.src=new URL(id+'.svg',assets);icon.alt='';
      social.append(icon);tools.append(social);
    }
    const language=control('EN');
    language.classList.add('sg-home__language');
    language.setAttribute('aria-label','English');
    tools.append(language,news);hero.append(artboard,tools);
    const panel=document.createElement('aside'),dismiss=control('Закрыть');
    panel.className='sg-news-panel';
    panel.setAttribute('aria-label','Новости');
    panel.inert=true;
    panel.append(dismiss);
    shell.append(panel);
    let fromPanel=false,lastStory;
    function reserveNews(){
      if(desktop.matches&&toggle.offsetWidth)hero.style.setProperty('--news-slot','calc('+toggle.offsetWidth+'px + var(--sg-base-padding))');
    }
    if('ResizeObserver' in window)new ResizeObserver(reserveNews).observe(toggle);
    else window.addEventListener('resize',reserveNews);
    function openPanel(){
      panel.append(list);
      list.hidden=false;
      toggle.setAttribute('aria-expanded','true');
      panel.inert=false;
      shell.classList.add('has-news-panel');
      dock.dataset.sgCanGoBack='true';
      (lastStory||dismiss).focus({preventScroll:true});
    }
    function hidePanel(){
      if(panel.inert)return;
      panel.inert=true;
      shell.classList.remove('has-news-panel');
      dock.dataset.sgCanGoBack='false';
      toggle.setAttribute('aria-expanded','false');
      // Keep the list in place while the panel slides out.
      setTimeout(()=>{
        if(panel.inert&&panel.contains(list)){list.hidden=true;news.append(list);}
      },320);
      toggle.focus({preventScroll:true});
    }
    dismiss.onclick=hidePanel;
    desktop.addEventListener('change',()=>{
      hidePanel();
      list.hidden=true;news.append(list);close();reserveNews();
    });
    let translations,toggleEnglish;
    language.onclick=async()=>{
      language.disabled=true;language.removeAttribute('title');
      try{
        translations??=await fetch(window.SGUI.assetBase+'components/home/en.json').then(res=>{
          if(!res.ok)throw Error('English unavailable');
          return res.json();
        });

        if(!toggleEnglish)installLanguage(translations);
        toggleEnglish();
      }catch{language.title='Не удалось загрузить перевод. Попробуйте ещё раз';}
      finally{language.disabled=false}
    };
    function installLanguage(words){
      let english=false;
      const originals=new WeakMap();
      const art=[['.sg-home__title','hero-title-en'],['.sg-cases__heading img','cases-heading-en']].map(([selector,file])=>{
        const el=home.querySelector(selector);
        return {el,ru:el.src,en:window.SGUI.assetBase+'assets/'+file+'.png'};
      });
      function apply(node,key,value,write){
        if(!value)return;
        let saved=originals.get(node);
        if(!saved){saved=new Map(); originals.set(node,saved);}
        const old=saved.get(key);
        if(old&&old.en===value){
          if(!english){write(old.ru);saved.delete(key);}
          return;
        }
        if(!english||!/[а-яё]/i.test(value))return;
        const clean=value.trim();
        let en=words[clean];
        if(clean.startsWith('Открыть кейс ')){
          const title=clean.slice(13);
          en='Open project '+(words[title]||title);
        }
        if(node.parentElement?.dataset.sgDate){
          en=new Date(node.parentElement.dataset.sgDate+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
        }
        if(!en||typeof en!=='string')return;
        const result=value.replace(clean,()=>en);
        saved.set(key,{ru:value,en:result});write(result);
      }
      function walk(node){
        if(node.nodeType===3){apply(node,'text',node.data,v=>node.data=v);return}
        if(node.nodeType!==1||node.matches('script,style,template'))return;
        for(const key of ['aria-label','alt','title'])apply(node,key,node.getAttribute(key),v=>node.setAttribute(key,v));
        node.childNodes.forEach(walk);
      }
      const observer=new MutationObserver(records=>{
        for(const record of records){
          if(record.type==='childList')record.addedNodes.forEach(walk);
          else walk(record.target);
        }
      });
      toggleEnglish=()=>{
        observer.disconnect();
        english=!english;
        shell.lang=english?'en':'ru';
        language.textContent=english?'RU':'EN';
        language.setAttribute('aria-label',english?'Русский':'English');
        art.forEach(a=>a.el.src=english?a.en:a.ru);
        walk(shell);
        if(english)observer.observe(shell,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','alt','title']});

      };

    }
    function articleOpen(item){
      if(!window.SGUI?.renderCase || !viewer.hidden)return;
      fromPanel=!panel.inert;
      if(fromPanel){lastStory=document.activeElement?.closest('.sg-news__item');hidePanel();}
      else close();
      viewer.hidden=false;
      viewer.scrollTop=0;
      window.SGUI.renderCase(item,viewer);
      var date=label('meta',formatDate(item.date));
      date.dataset.sgDate=item.date;viewer.querySelector('.sg-case-content__hero').append(date);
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
      if(fromPanel&&desktop.matches)openPanel();
      else toggle.focus({preventScroll:true});
    }
    nav.addEventListener('sg:back',function(e){
      if(!panel.inert){e.preventDefault();hidePanel();return;}
      if(viewer.hidden)return;
      e.preventDefault();
      articleClose();
    });
    document.addEventListener('keydown',function(e){
      if(e.key!=='Escape'||prompt.open)return;
      if(!viewer.hidden)articleClose();
      else if(!panel.inert)hidePanel();
      else if(!desktop.matches)close();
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
          copy.lastChild.dataset.sgDate=item.date;button.append(thumb(item),copy);
          button.addEventListener('click',function(){articleOpen(item);});
          list.append(button);
        });
        function ready(){
          if(!window.SGUI?.renderCase)return;
          close();news.hidden=false;news.style.removeProperty('display');reserveNews();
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
    toggle.addEventListener('click',function(){
      if(desktop.matches){lastStory=null;openPanel();return;}
      if(!list.hidden){close();return;}
      list.hidden=false;
      toggle.setAttribute('aria-expanded','true');
      toggle.textContent='Закрыть';
    });
    document.addEventListener('pointerdown',function(e){if(!panel.inert){if(!panel.contains(e.target)&&!e.target.closest('.sg-dock-trigger,.sg-home__tools,.sg-dock'))hidePanel();}else if(!desktop.matches&&!list.hidden&&!news.contains(e.target))close();});
    const page=home.closest('[data-sg-page]');
    // Older Tilda embeds still have the original one-button notice.
    home.querySelector('.sg-cookie')?.remove();
    const policy='https://dmitriy0brsnv.github.io/SG-UI/cookies/';
    const key='sg-cookie-choice-v1', lifetime=180*86400000;
    let choice=null, expiry, prompt, opener;
    function control(text,href){
      const el=document.createElement(href?'a':'button');
      el.className='sg-button';
      if(href)el.href=href;else el.type='button';
      el.textContent=text;
      return el;
    }
    const footer=document.createElement('footer');
    footer.className='sg-footer';
    const links=document.createElement('div');
    const settings=control('Настройки cookie');
    links.append(control('Политика файлов cookie',policy),settings);
    footer.append(links);
    home.append(footer);

    prompt=document.createElement('dialog');
    prompt.className='sg-consent';
    prompt.setAttribute('aria-labelledby','sg-consent-title');
    prompt.innerHTML='<h2 id="sg-consent-title">Файлы cookie</h2>'+
      '<p>Технические cookie защищают сайт от атак. Тильда ведёт статистику без аналитических cookie.</p>'+
      '<p>С вашего согласия загрузим видео Kinescope. Плеер получит IP-адрес, сведения о браузере и просмотрах для показа видео и статистики. Он может использовать cookie и хранилище браузера.</p>'+
      '<p>Выбор сохраним на 180 дней. Его можно изменить внизу главной.</p>';
    const details=document.createElement('a');
    details.href=policy;details.target='_blank';details.rel='noopener';
    details.textContent='Политика файлов cookie ↗';
    const state=document.createElement('p');
    const actions=document.createElement('div');
    const deny=control('Только необходимые'),accept=control('Согласен на видео');
    actions.append(deny,accept);
    const banner=document.createElement('p');
    banner.append('Сайт использует ',Object.assign(details.cloneNode(),{textContent:'файлы cookie'}),'. Нажимая «ОК», вы разрешаете загрузку видео Kinescope и сбор статистики просмотров.');
    const configure=control('Настройки cookie'),ok=control('ОК');
    const quick=document.createElement('div');
    quick.append(configure,ok);
    prompt.append(details,state,actions,banner,quick);
    function compact(on){
      prompt.classList.toggle('is-banner',on);
      for(const child of prompt.children)child.hidden=on!==(child===banner||child===quick);
      if(on){
        prompt.removeAttribute('aria-labelledby');
        prompt.setAttribute('aria-label','Файлы cookie');
      }else{
        prompt.removeAttribute('aria-label');
        prompt.setAttribute('aria-labelledby','sg-consent-title');
      }
    }
    configure.onclick=openSettings;
    ok.onclick=()=>decide(true);
    // Inherit the live dock height from the same shell as the content.
    home.closest('.sg-page-shell').append(prompt);
    function openSettings(){
      if(prompt.open){
        if(!prompt.classList.contains('is-banner'))return;
        prompt.close();
      }else opener=document.activeElement;
      compact(false);
      state.textContent=allowed()?'Сейчас видео разрешены':choice?'Сейчас только необходимые cookie':'';
      prompt.showModal();
    }
    function allowed(){
      return choice?.video===true && Date.now()<choice.at+lifetime;
    }
    function sync(){
      clearTimeout(expiry);
      if(choice){
        const left=choice.at+lifetime-Date.now();
        if(left<=0){
          choice=null;
          try{localStorage.removeItem(key)}catch{}
        }else expiry=setTimeout(sync,Math.min(left,2147483647));
      }
      document.dispatchEvent(new Event('sg:consent'));
    }
    function restore(){
      try{
        localStorage.removeItem('sg-cookie-notice');
        const record=JSON.parse(localStorage.getItem(key));
        choice=record?.version===1 && typeof record.video==='boolean' &&
          Number.isSafeInteger(record.at) && record.at<=Date.now()?record:null;
      }catch{choice=null}
      if(choice&&prompt.open&&prompt.classList.contains("is-banner"))prompt.close();
      sync();
    }
    function decide(video){
      choice={version:1,video,at:Date.now()};
      try{localStorage.setItem(key,JSON.stringify(choice))}
      catch{try{localStorage.removeItem(key)}catch{}}
      prompt.close();sync();
      if(opener?.isConnected)opener.focus({preventScroll:true});
    }
    window.SGUI=window.SGUI||{};
    window.SGUI.videoAllowed=allowed;
    document.addEventListener('sg:settings',openSettings);
    settings.onclick=openSettings;
    deny.onclick=()=>decide(false);
    accept.onclick=()=>decide(true);
    prompt.addEventListener('cancel',e=>{if(!choice)e.preventDefault()});
    window.addEventListener('storage',e=>{if(e.key===key||!e.key)restore()});
    window.addEventListener('pageshow',e=>{if(e.persisted)restore()});
    function fromPolicy(){
      if(location.hash!=='#cookie-settings')return;
      openSettings();
      history.replaceState(history.state,'',location.pathname+location.search);
    }
    window.addEventListener('hashchange',fromPolicy);
    restore();
    fromPolicy();
    if(!choice&&!prompt.open){
      opener=document.activeElement;
      compact(true);
      const mobile=matchMedia('(max-width: 991px)');
      function showBanner(){
        if(mobile.matches){prompt.showModal();prompt.focus({preventScroll:true});}
        else prompt.show();
      }
      mobile.addEventListener('change',()=>{
        if(!prompt.open||!prompt.classList.contains('is-banner'))return;
        prompt.close();
        showBanner();
      });
      showBanner();
    }
  });
}());
