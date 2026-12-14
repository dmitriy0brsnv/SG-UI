(function(){
  var SGUI=window.SGUI=window.SGUI||{};
  function safeUrl(value){try{var u=new URL(value,location.href);return ['http:','https:'].indexOf(u.protocol)>=0?u.href:'';}catch(e){return '';}}
  function make(tag,className,text){var el=document.createElement(tag);if(className)el.className=className;if(text)el.textContent=text;return el;}
  SGUI.renderCase=function(data,root){
    root.replaceChildren();root.classList.add('sg-case-content');
    var hero=make('header','sg-case-content__hero');
    if(data.cover && safeUrl(data.cover)){var cover=make('img','sg-case-content__cover');cover.src=safeUrl(data.cover);cover.alt='';hero.appendChild(cover);}
    hero.appendChild(make('h1','',data.title));
    if(data.website && safeUrl(data.website)){var link=make('a','sg-case-content__link',data.websiteLabel||data.website);link.href=safeUrl(data.website);link.target='_blank';link.rel='noopener noreferrer';hero.appendChild(link);}
    root.appendChild(hero);
    if(data.intro)root.appendChild(make('p','sg-case-content__intro',data.intro));
    (data.blocks||[]).forEach(function(block){var el;
      if(block.type==='heading')el=make('h2','sg-case-content__heading',block.text);
      else if(block.type==='text')el=make('p','sg-case-content__text',block.text);
      else if(block.type==='list'){el=make(block.ordered?'ol':'ul','sg-case-content__list');(block.items||[]).forEach(function(item){el.appendChild(make('li','',item));});}
      else if((block.type==='image'||block.type==='video')&&safeUrl(block.url)){el=make(block.type==='image'?'img':'video','sg-case-content__media');el.src=safeUrl(block.url);if(block.type==='image'){el.alt=block.alt||'';el.loading='lazy';}else{el.controls=true;el.playsInline=true;el.preload='metadata';}}
      if(el){el.classList.add('sg-case-content__reveal');root.appendChild(el);}
    });
    var entries=root.querySelectorAll('.sg-case-content__reveal');
    if(!('IntersectionObserver' in window)){entries.forEach(function(el){el.classList.add('is-visible');});return;}
    var observer=new IntersectionObserver(function(items){items.forEach(function(item){if(item.isIntersecting){item.target.classList.add('is-visible');observer.unobserve(item.target);}});},{root:root,threshold:.08});
    entries.forEach(function(el){observer.observe(el);});
  };
}());
