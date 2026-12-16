(function(){
  var SGUI=window.SGUI=window.SGUI||{};
  function safeUrl(value){try{var u=new URL(value,location.href);return ['http:','https:'].indexOf(u.protocol)>=0?u.href:'';}catch(e){return '';}}
  function make(tag,className,text){var el=document.createElement(tag);if(className)el.className=className;if(text)el.textContent=text;return el;}
  function appendFormatted(element,text){
    // Formatting is parsed into DOM nodes; content is never interpreted as HTML.
    var pattern=/\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)/g, last=0, match;
    while((match=pattern.exec(text))){
      element.appendChild(document.createTextNode(text.slice(last,match.index)));
      var node;
      if(match[1]){node=make('strong','',match[1]);}
      else if(match[2]){node=make('em','',match[2]);}
      else {var href=safeUrl(match[4]);if(href){node=make('a','',match[3]);node.href=href;node.target='_blank';node.rel='noopener noreferrer';}else node=document.createTextNode(match[0]);}
      element.appendChild(node);last=pattern.lastIndex;
    }
    element.appendChild(document.createTextNode(text.slice(last)));
  }
  var textObservers=new WeakMap();
  function alignText(root){
    if(!window.ResizeObserver)return;
    // Measure rendered lines so fonts, inline formatting and manual breaks count.
    var observer=new ResizeObserver(function(entries){
      entries.forEach(function(entry){
        var el=entry.target;
        var line=parseFloat(getComputedStyle(el).lineHeight);
        var height=entry.contentRect.height;
        if(height && line)el.classList.toggle('is-short',height<=line*3+1);
      });
    });
    root.querySelectorAll('.sg-case-content__intro,.sg-case-content__text').forEach(function(el){observer.observe(el);});
    textObservers.set(root,observer);
  }
  SGUI.renderCase=function(data,root){
    if(textObservers.has(root))textObservers.get(root).disconnect();
    root.replaceChildren();root.classList.add('sg-case-content');
    var hero=make('header','sg-case-content__hero');
    if(data.cover && safeUrl(data.cover)){var cover=make('img','sg-case-content__cover');cover.src=safeUrl(data.cover);cover.alt='';hero.appendChild(cover);}
    hero.appendChild(make('h1','',data.title));
    if(data.website && safeUrl(data.website)){var link=make('a','sg-case-content__link',data.websiteLabel||data.website);link.href=safeUrl(data.website);link.target='_blank';link.rel='noopener noreferrer';hero.appendChild(link);}
    root.appendChild(hero);
    if(data.intro)root.appendChild(make('p','sg-case-content__intro',data.intro));
    (data.blocks||[]).forEach(function(block){var el;
      if(block.type==='heading')el=make([2,3,4].indexOf(block.level)>=0?'h'+block.level:'h2','sg-case-content__heading',block.text);
      else if(block.type==='text')el=make('p','sg-case-content__text',block.text);
      else if(block.type==='visual_text'){el=make('p','sg-case-content__text');(block.runs||[]).forEach(function(run){if(typeof run.text!=='string')return;var node=document.createTextNode(run.text);if(run.bold){var bold=make('strong');bold.appendChild(node);node=bold;}if(run.italic){var italic=make('em');italic.appendChild(node);node=italic;}if(run.href){var target=safeUrl(run.href);if(target&&target.indexOf('https://')===0){var a=make('a');a.href=target;a.target='_blank';a.rel='noopener noreferrer';a.appendChild(node);node=a;}}el.appendChild(node);});}
      else if(block.type==='rich_text'){el=make('p','sg-case-content__text');appendFormatted(el,block.text||'');}
      else if(block.type==='list'){el=make(block.ordered?'ol':'ul','sg-case-content__list');(block.items||[]).forEach(function(item){el.appendChild(make('li','',item));});}
      else if((block.type==='image'||block.type==='video')&&safeUrl(block.url)){el=make(block.type==='image'?'img':'video','sg-case-content__media');el.src=safeUrl(block.url);if(block.type==='image'){el.alt=block.alt||'';el.loading='lazy';}else{el.controls=true;el.playsInline=true;el.preload='metadata';}}
      if(el){el.classList.add('sg-case-content__reveal');root.appendChild(el);}
    });
    alignText(root);
    var entries=root.querySelectorAll('.sg-case-content__reveal');
    if(!('IntersectionObserver' in window)){entries.forEach(function(el){el.classList.add('is-visible');});return;}
    var observer=new IntersectionObserver(function(items){items.forEach(function(item){if(item.isIntersecting){item.target.classList.add('is-visible');observer.unobserve(item.target);}});},{root:root,threshold:.08});
    entries.forEach(function(el){observer.observe(el);});
  };
}());
