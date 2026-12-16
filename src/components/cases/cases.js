(function () {
  document.querySelectorAll('[data-sg-cases]').forEach(function (section) {
    var page=section.closest('[data-sg-page]'), content=page.querySelector('.sg-page-content'), dock=page.querySelector('.sg-dock');
    var view=document.createElement('section'); view.className='sg-case-view'; view.hidden=true; view.setAttribute('aria-label','Просмотр кейса');
    var thumb=document.createElement('div'); thumb.className='sg-case-view__thumbnail'; view.appendChild(thumb); content.appendChild(view);
    var active=false, busy=false, lastFocus=null;
    function openCase(card) {
      if(busy || active) return;
      busy=true; active=true; lastFocus=document.activeElement;
      var start=card.querySelector('.sg-case__visual').getBoundingClientRect();
      var flight=document.createElement('div'); flight.className='sg-case-flight';
      Object.assign(flight.style,{left:start.left+'px',top:start.top+'px',width:start.width+'px',height:start.height+'px'});
      document.body.appendChild(flight); view.hidden=false; page.dispatchEvent(new Event('sg:case-visibility')); thumb.style.visibility='hidden';
      if(card._caseData && window.SGUI.renderCase){ window.SGUI.renderCase(card._caseData,view); view.scrollTop=0; }
      var target=view.querySelector('.sg-case-content__cover') || view.querySelector('h1') || thumb;
      if(target.tagName==='IMG'){
        var cover=target.cloneNode();
        cover.className='sg-case__cover';
        flight.appendChild(cover);
      }
      var end=target.getBoundingClientRect();
      var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var animation=flight.animate([{transform:'translate(0,0) scale(1,1)'},{transform:'translate('+(end.left-start.left)+'px,'+(end.top-start.top)+'px) scale('+(end.width/start.width)+','+(end.height/start.height)+')'}],{duration:reduced?0:500,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'});
      animation.finished.catch(function(){}).then(function(){flight.remove();thumb.style.visibility='';busy=false;});
      dock.dataset.sgCanGoBack='true';
    }
    page.addEventListener('sg:back',function(event){if(!active)return;event.preventDefault();active=false;busy=false;view.hidden=true;page.dispatchEvent(new Event('sg:case-visibility'));dock.dataset.sgCanGoBack='false';if(lastFocus && lastFocus.focus)lastFocus.focus({preventScroll:true});});
    function bindCard(card) {
      var hit=card.querySelector('.sg-case__hit');
      var open=card.querySelector('.sg-case__open');
      function activate(event) {
        if (event.pointerType === 'touch' && !card.classList.contains('is-preview')) {
          section.querySelectorAll('.sg-case.is-preview').forEach(function(other){other.classList.remove('is-preview');});
          card.classList.add('is-preview');
          return;
        }
        openCase(card);
      }
      hit.addEventListener('click',activate);
      open.addEventListener('click',function(){openCase(card);});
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
