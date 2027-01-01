(function(){
  var SGUI=window.SGUI=window.SGUI||{};
  function safeUrl(value){try{var u=new URL(value,location.href);return ['http:','https:'].indexOf(u.protocol)>=0?u.href:'';}catch(e){return '';}}
  function make(tag,className,text){var el=document.createElement(tag);if(className)el.className=className;if(text)el.textContent=text;return el;}
  // Accept only public Kinescope URLs. Never insert supplied markup or player options.
  SGUI.kinescopeId=function(value){
    try{
      var url=new URL(value);
      if(url.origin!=='https://kinescope.io'||url.username||url.password)return '';
      var match=/^\/(?:embed\/)?([a-zA-Z0-9_-]{8,64})\/?$/.exec(url.pathname);
      return match ? match[1] : '';
    }catch(e){return '';}
  };
  if(window.customElements && !customElements.get('sg-kinescope')){
    class CaseVideo extends HTMLElement {
      connectedCallback(){
        var id=SGUI.kinescopeId(this.dataset.url);
        if(!id)return;
        var base='https://kinescope.io/';
        var container=this.closest('.sg-case-view,.case-preview');
        this.near=false;
        this.visible=false;
        this.exited=false;
        this.sync=()=>{
          if(!SGUI.videoAllowed?.()){
            if(!this.querySelector('button')){
              const button=make('button','sg-button','Настроить видео и cookie');
              button.type='button';
              button.onclick=()=>document.dispatchEvent(new Event('sg:settings'));
              this.replaceChildren(button);
            }
            return;
          }
          if(this.querySelector('button'))this.replaceChildren();
          if(this.near||this.visible)this.size();
          var covered=!container && document.querySelector('dialog[open]');
          var play=!document.hidden && !covered && this.getClientRects().length &&
            (this.visible || (this.near && !this.exited));
          if(!play){this.replaceChildren();return;}
          if(this.firstChild)return;
          var frame=make('iframe');
          frame.title=this.getAttribute('aria-label') || 'Видео проекта';
          frame.allow='autoplay; encrypted-media';
          frame.tabIndex=-1;
          frame.src=base+'embed/'+id+'?background=1&autopause=0';
          this.appendChild(frame);
        };
        this.size=()=>{
          if(this.sized||!SGUI.videoAllowed?.())return;
          this.sized=true;
          fetch(base+'oembed?url='+encodeURIComponent(base+id),{credentials:'omit',referrerPolicy:'no-referrer'})
            .then(r=>r.ok?r.json():null).then(info=>{
              if(!info)return;
              var ratio=Number(info.width)/Number(info.height);
              if(ratio>0.05 && ratio<20)this.style.aspectRatio=String(ratio);
            }).catch(()=>{}); // Keep the default frame if metadata is unavailable.
        };
        document.addEventListener('sg:consent',this.sync);
        this.sync();
        document.addEventListener('visibilitychange',this.sync);
        document.addEventListener('sg:preview',this.sync);
        if(!window.IntersectionObserver){this.visible=true;this.size();this.sync();return;}
        // Start approaching videos early, but release the player as soon as it leaves.
        this.warm=new IntersectionObserver(entries=>{
          this.near=entries[entries.length-1].isIntersecting;
          if(this.near)this.size();else this.exited=false;
          this.sync();
        },{root:container,rootMargin:'320px 0px'});
        this.screen=new IntersectionObserver(entries=>{
          entries.forEach(entry=>{
            if(this.visible&&!entry.isIntersecting)this.exited=true;
            this.visible=entry.isIntersecting;
            if(this.visible){this.exited=false;this.size();}
          });
          this.sync();
        });
        this.warm.observe(this);
        this.screen.observe(this);
      }
      disconnectedCallback(){
        if(this.warm)this.warm.disconnect();
        if(this.screen)this.screen.disconnect();
        document.removeEventListener('sg:consent',this.sync);
        document.removeEventListener('visibilitychange',this.sync);
        document.removeEventListener('sg:preview',this.sync);
        this.replaceChildren();
      }
    }
    customElements.define('sg-kinescope',CaseVideo);
  }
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
  SGUI.renderCase=function(data,root,coverSlot){
    if(textObservers.has(root))textObservers.get(root).disconnect();
    root.replaceChildren();root.classList.add('sg-case-content');
    var hero=make('header','sg-case-content__hero');
    if(coverSlot)hero.appendChild(coverSlot);
    else if(data.cover && safeUrl(data.cover)){var cover=make('img','sg-case-content__cover');cover.src=safeUrl(data.cover);cover.alt='';hero.appendChild(cover);}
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
      else if(block.type==='video' && SGUI.kinescopeId(block.url)){
        el=make('sg-kinescope','sg-case-content__media');
        el.dataset.url=block.url;
        if(block.alt)el.setAttribute('aria-label',block.alt);
      }
      else if((block.type==='image'||block.type==='video')&&safeUrl(block.url)){el=make(block.type==='image'?'img':'video','sg-case-content__media');el.src=safeUrl(block.url);if(block.type==='image'){el.alt=block.alt||'';
        if(Number.isInteger(block.width)&&block.width>=10&&block.width<100){
          el.style.maxWidth='min('+block.width+'%, '+(14.4*block.width)+'px)';
        }
        el.loading='lazy';}else{el.controls=true;el.playsInline=true;el.preload='metadata';}}
      if(el){el.classList.add('sg-case-content__reveal');root.appendChild(el);}
    });
    alignText(root);
    var entries=root.querySelectorAll('.sg-case-content__reveal');
    if(!('IntersectionObserver' in window)){entries.forEach(function(el){el.classList.add('is-visible');});return;}
    var observer=new IntersectionObserver(function(items){items.forEach(function(item){if(item.isIntersecting){item.target.classList.add('is-visible');observer.unobserve(item.target);}});},{root:root,threshold:.08});
    entries.forEach(function(el){observer.observe(el);});
  };
}());
