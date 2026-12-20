(function () {
  document.querySelectorAll('[data-sg-cases]').forEach(function (section) {
    var page=section.closest('[data-sg-page]'), content=page.querySelector('.sg-page-content'), dock=page.querySelector('.sg-dock');
    var view=document.createElement('section'); view.className='sg-case-view'; view.hidden=true; view.setAttribute('aria-label','Просмотр кейса');
    content.appendChild(view);
    view.tabIndex=-1;
    var scroll=page.querySelector('.sg-content-scroll');
    var image=null, slot=null, current=null, closing=false, motion=[], keyboard=false;
    function animate(el,frames,options){
      var animation=el.animate(frames,options);
      motion.push(animation);
      return animation.finished.catch(function(){});
    }
    async function transition(card,opening){
      if(!view.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      var duration=opening?525:410;
      var options={duration:duration,easing:'cubic-bezier(.22,.74,.18,1)',fill:'both'};
      var frame=content.getBoundingClientRect();
      var bounds=card.getBoundingClientRect();
      var inset=[bounds.top-frame.top,frame.right-bounds.right,frame.bottom-bounds.bottom,bounds.left-frame.left];
      var crop='inset('+inset.map(function(v){return Math.max(0,v)+'px';}).join(' ')+' round 32px)';
      var target=slot;
      var useCover=image && target && image.naturalWidth && target.getBoundingClientRect().top>=frame.top;
      if(!opening && image && !useCover)card.querySelector(".sg-case__visual").appendChild(image);
      var pending=[];
      function between(a,b){return opening?[a,b]:[b,a];}
      // If the user is deep in the case, collapse the current view without jumping to the top.
      pending.push(animate(view,between({clipPath:crop,opacity:0},{clipPath:'inset(0px 0px 0px 0px round 0px)',opacity:1}),options));
      if(useCover){
        var original=card.querySelector('.sg-case__visual');
        function position(el){
          var rect=el.getBoundingClientRect();
          return {left:rect.left-frame.left+'px',top:rect.top-frame.top+'px',width:rect.width+'px',height:rect.height+'px',borderRadius:getComputedStyle(el).borderTopLeftRadius};
        }
        var small=position(original),large=position(target);
        // Keep the crop continuous while the image moves outside its tile.
        small.objectPosition=opening?getComputedStyle(image).objectPosition:'50% 0%';
        large.objectPosition='50% 50%';
        // Move the decoded image itself. Cloning it would fetch no-store media again.

        image.classList.add('sg-case-flight');
        content.appendChild(image);
        pending.push(animate(image,between(small,large),options));
      }
      await Promise.all(pending);
      if(useCover){
        (opening?target:original).appendChild(image);
        image.classList.remove('sg-case-flight');

      }
      motion.forEach(function(a){a.cancel();});
      motion=[];
    }
    async function openCase(card,event){
      if(current || !window.SGUI.renderCase)return;
      current=card;
      keyboard=event.detail===0;
      view.hidden=false;
      image=card.querySelector('.sg-case__cover');
      slot=image?document.createElement('div'):null;
      if(slot)slot.className='sg-case-content__cover';
      window.SGUI.renderCase(card._caseData || {title:card.querySelector('.sg-case__title').textContent},view,slot);
      view.scrollTop=0;
      page.dispatchEvent(new Event('sg:case-visibility'));
      dock.dataset.sgCanGoBack='true';
      var opening=transition(card,true);
      scroll.inert=true;
      card.classList.remove('is-preview');
      view.focus({preventScroll:true});
      await opening;
      if(image && slot && image.parentNode!==slot)slot.appendChild(image);
    }
    page.addEventListener('sg:back',async function(event){
      if(!current)return;
      event.preventDefault();
      if(closing)return;
      closing=true;
      if(motion.length){
        motion.forEach(function(a){a.finish();});
        await new Promise(requestAnimationFrame);
      }
      var card=current;
      dock.dataset.sgCanGoBack='false';
      await transition(card,false);
      if(image && image.parentNode===slot)card.querySelector('.sg-case__visual').appendChild(image);
      image=null;
      slot=null;
      view.hidden=true;
      view.replaceChildren();
      scroll.inert=false;
      current=null;
      closing=false;
      page.dispatchEvent(new Event('sg:case-visibility'));
      if(keyboard)card.querySelector('.sg-case__hit').focus({preventScroll:true});
    });
    function clearPreview(){
      section.querySelectorAll('.sg-case.is-preview').forEach(function(card){card.classList.remove('is-preview');});
    }
    document.addEventListener('pointerdown',function(event){
      if(!event.target.closest('.sg-case.is-preview'))clearPreview();
    });
    function bindCard(card){
      var hit=card.querySelector('.sg-case__hit');
      var open=card.querySelector('.sg-case__open');
      var pointer='';
      hit.addEventListener('pointerdown',function(event){pointer=event.pointerType;});
      hit.addEventListener('click',function(event){
        if(event.detail!==0 && (event.pointerType||pointer)==='touch' && !card.classList.contains('is-preview')){
          clearPreview();
          card.classList.add('is-preview');
          return;
        }
        openCase(card,event);
      });
      open.addEventListener('click',function(event){openCase(card,event);});
    }
    var configuredSource=section.getAttribute('data-sg-cases-source');
    // Existing Tilda embeds predate the feed attribute and contain demo cards.
    var grid=section.querySelector('.sg-cases__grid');
    var template=grid.querySelector('[data-case-template]');
    var prototype=template ? template.content.querySelector('.sg-case') : grid.querySelector('.sg-case');
    if(!prototype)return;
    if(!configuredSource && /^(www\.)?dimaberesnev\.ru$/.test(location.hostname) && location.pathname==='/'){
      configuredSource='https://sg-ui-editor.d-beresnev.workers.dev/public/cases';
    }
    if(configuredSource){
      section.hidden=true;
      grid.replaceChildren();
    } else section.querySelectorAll('.sg-case').forEach(bindCard);
    var source=window.SGUI.assetBase ? window.SGUI.assetBase+'content/cases/index.json' : '';
    if(configuredSource){source='';try{var parsed=new URL(configuredSource,location.href);if(parsed.protocol==='https:')source=parsed.href;}catch(e){}}
    if(source) fetch(source).then(function(response){if(!response.ok)throw Error('No case index');return response.json();}).then(function(cases){
      if(!Array.isArray(cases))return;
      cases.forEach(function(data){
        var card=prototype.cloneNode(true);card.classList.remove('is-preview');card.dataset.caseId=data.slug;card._caseData=data;
        card.querySelector('.sg-case__title').textContent=data.title;
        card.querySelector('.sg-case__description').textContent=data.intro||'';
        card.querySelector('.sg-case__hit').setAttribute('aria-label','Открыть кейс '+data.title);
        var visual=card.querySelector('.sg-case__visual');if(data.cover){var image=document.createElement('img');image.loading='lazy';image.src=data.cover;image.alt='';image.className='sg-case__cover';visual.appendChild(image);}
        grid.appendChild(card);bindCard(card);
        section.hidden=false;
      });
    }).catch(function(){});
  });
}());
