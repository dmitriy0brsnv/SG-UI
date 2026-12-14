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
      document.body.appendChild(flight); view.hidden=false; thumb.style.visibility='hidden';
      if(card._caseData && window.SGUI.renderCase){ window.SGUI.renderCase(card._caseData,view); view.prepend(thumb); }
      var end=thumb.getBoundingClientRect();
      var reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var animation=flight.animate([{transform:'translate(0,0) scale(1,1)'},{transform:'translate('+(end.left-start.left)+'px,'+(end.top-start.top)+'px) scale('+(end.width/start.width)+','+(end.height/start.height)+')'}],{duration:reduced?0:500,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'});
      animation.finished.catch(function(){}).then(function(){flight.remove();thumb.style.visibility='';busy=false;});
      dock.dataset.sgCanGoBack='true';
    }
    page.addEventListener('sg:back',function(event){if(!active)return;event.preventDefault();active=false;busy=false;view.hidden=true;dock.dataset.sgCanGoBack='false';if(lastFocus && lastFocus.focus)lastFocus.focus({preventScroll:true});});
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
    section.querySelectorAll('.sg-case').forEach(bindCard);
    if(window.SGUI.assetBase) fetch(window.SGUI.assetBase+'content/cases/index.json').then(function(response){if(!response.ok)throw Error('No case index');return response.json();}).then(function(cases){
      var grid=section.querySelector('.sg-cases__grid');
      cases.forEach(function(data){
        var card=grid.querySelector('.sg-case').cloneNode(true);card.dataset.caseId=data.slug;card._caseData=data;
        card.querySelector('.sg-case__title').textContent=data.title;
        card.querySelector('.sg-case__description').textContent=data.intro||'';
        card.querySelector('.sg-case__hit').setAttribute('aria-label','Открыть кейс '+data.title);
        var visual=card.querySelector('.sg-case__visual');if(data.cover){var image=document.createElement('img');image.src=data.cover;image.alt='';image.className='sg-case__cover';visual.appendChild(image);}
        grid.appendChild(card);bindCard(card);
      });
    }).catch(function(){});
  });
}());
