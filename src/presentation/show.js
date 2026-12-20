(() => {
  const $ = selector => document.querySelector(selector);
  const stage = $('#stage'), dock = $('.sg-dock'), menu = $('[data-sg-dock-menu]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width:992px) and (pointer:fine) and (hover:hover)');
  const ease = 'cubic-bezier(.22,1,.36,1)';
  const expanded = () => dock.dataset.sgDockState === 'expanded';
  const scale = () => Math.min(innerWidth / 1920, $('.sg-page-content').clientHeight / 1080);
  new ResizeObserver(() => stage.style.setProperty('--scale',scale())).observe($('.sg-page-content'));

  // Index follows the frames from left to right, including the tall shop section.
  let step = 0, offset = 0, timer, hideTimer;
  const messages = {
    2:'Это переосмысление дизайн системы',
    3:'Мы привыкли к тому, что интерфейс выглядит так',
    10:'И это происходит постоянно',
    11:'Shadow Genetics',
    12:'Это попытка изменить привычное',
    13:'На удобное'
  };
  const captions = Object.entries(messages).map(([key,text]) => {
    const el = document.createElement('div');
    el.textContent = text;
    if (key === '3') el.style.width = '1433px';
    $('#copy').append(el);
    return [Number(key),el];
  });
  const spots = [[541,121],[-192,-253],[1195,545],[1257,-463],[39,431],[459,-427],[1346,-8],[-148,257]];
  const ads = spots.map(([left,top],i) => {
    const el = i ? $('.ad').cloneNode(true) : $('.ad');
    Object.assign(el.style,{left:left+'px',top:top+'px'});
    if(i) $('#spam').append(el);
    return el;
  });
  const cookies = [[260,766],[-114,125]].map(([x,y]) => {
    const el = $('.cookie').cloneNode(true);
    el.style.left=x+'px';
    el.style.top=y+'px';
    $('#spam').append(el);
    return el;
  });
  const products = [['pink','ПИНК НЕО'],['blue','БЛЮ НЕО'],['eclipse','ЭКЛИПС'],['moon','МУН']];
  products.forEach(([image,title],i) => {
    const item=document.createElement('div');
    item.className='product';
    item.style.left=77+i*564+'px';
    item.innerHTML='<img alt="" src="assets/'+image+'.webp"><span>'+title+' <small>1 ед.</small><br>'+(i<2?'4.999':'7.999')+' ₽</span><i></i>'+(i>1?'<b>НОВИНКА</b>':'');
    $('#catalog').append(item);
  });

  function show(el, visible, delay=0) {
    el.classList.add('fade');
    el.classList.toggle('on',visible);
    el.style.setProperty('--delay',visible ? delay+'ms':'0ms');
    el.setAttribute('aria-hidden',String(!visible));
  }
  function pop(el,visible,delay=0) {
    if (visible && !el.classList.contains('on') && !reduced.matches) {
      el.animate([{opacity:0,transform:'translateY(55px) scale(.73)'},{opacity:1,transform:'none'}],
        {duration:500,delay,easing:ease,fill:'backwards'});
    }
    show(el,visible);
  }
  const boxes = {
    15:[1381,14,492,84],17:[618,16,671,84],18:[618,974,671,84],
    20:[49,13,156,84],22:[198,13,218,84],23:[50,972,218,84],
    24:[749,813,425,160],25:[1271,10,92,92],26:[523,966,92,92]
  };
  function legacy(n) {
    show($('#legacy'),n>=4 && n<=9 || n>=14 && n<=27);
    const box=boxes[n], selection=$('#selection');
    if(box) Object.assign(selection.style,{
      transform:'translate('+box[0]+'px,'+box[1]+'px)',width:box[2]+'px',height:box[3]+'px'
    });
    selection.style.opacity=box?1:0;
    $('#phone').style.opacity=n<16?1:0;
    $('#logo').style.opacity=n<21?1:0;
    $('#cta').style.opacity=n<25?1:0;
    $('#nav').style.transform=n>=18?'translateY(958px)':'none';
    $('#city').style.transform=n>=23?'translate(-148px,959px)':'none';
    $('#search').style.transform=n>=26?'translate(-748px,956px)':'none';
    show($('#spam'),n>=5 && n<=9);
    for(const el of [$('#city-question'),$('.cookie')]) pop(el,n>=5 && n<=9);
    pop($('#chat'),n>=6 && n<=9);
    ads.forEach((el,i)=>pop(el,n<=9 && i<[0,1,3,3,8][n-5],i>2?(i-3)*70:i===2?110:0));
    cookies.forEach((el,i)=>pop(el,n===9,330+i*70));
    pop($('#error'),n===8 || n===9);
    $('#spam').style.transitionDuration=n===10?'0s':'';
  }
  const end = 1080+1800;
  function scrollShop(y, duration) {
    offset=Math.max(0,Math.min(end,y));
    $('#track').style.transition=reduced.matches?'none':'transform '+duration+'ms '+ease;
    $('#track').style.transform='translateY(-'+offset+'px)';
  }
  function shop(n,prev) {
    const section=$('#shop');
    show(section,n>=28 && n<=32);
    section.style.transform=n>32?'translateY(-110%)':n<28?'scale(.93)':'none';
    $('#window').style.height=(n===32?235:n===31?984:1060)+'px';
    show($('#mock'),n===28 || n===30);
    show($('#links'),n>=31,150);
    show($('#bag'),n>=31,150);
    if(n!==29) scrollShop(n>=30?end:0,prev===29?220:0);
  }
  function reveal(value) {
    document.body.classList.toggle('reveal',value || step>=33 || expanded());
  }
  function go(n) {
    clearTimeout(timer);
    const prev=step;
    step=n;
    if(document.activeElement===menu) menu.blur();
    stage.dataset.step=n;
    reveal(false);
    const intro=n===0 || n===33;
    show($('#brand'),intro,n===33?320:0);
    $('#brand').style.transform=intro?'none':'translateY(28px) scaleY(.22)';
    show($('#alpha'),n<=2 || n===33);
    $('h1').setAttribute('aria-hidden',String(n!==1 && n!==2));
    const key=n>=14 && n<=27?13:n>=4 && n<=9?3:n;
    for(const [id,el] of captions) {
      show(el,key===id,n===10?520:n===2?230:100);
      el.style.transform=key===id?'none':'translateY('+(id<key?-36:36)+'px)';
    }
    legacy(n);
    shop(n,prev);
    const final=$('#final');
    final.style.opacity=n>=33?1:0;
    final.style.transform='translateY('+(n===35?-1070:n===34?0:564)+'px)';
    final.querySelector('img').style.transform='translateX(-50%) rotate('+(n===35?180:n===34?0:-90)+'deg)';
    final.querySelector('b').style.opacity=n>=34?1:0;
    final.setAttribute('aria-hidden',String(n<34));
    // Short in-between poses run without requiring another wheel gesture.
    const holds={5:1500,7:870,8:740,15:640,17:520,18:800,20:650,22:480,23:850,25:630,26:820,31:1900,32:920};
    if(holds[n] && n>prev && !reduced.matches) timer=setTimeout(()=>go(n+1),holds[n]);
  }
  go(0);

  // A wheel burst advances one slide. Inside the store, preserve wheel distance.
  let last=-Infinity, lock=0, sum=0, direction=0;
  function move(delta,keyboard=false) {
    if(!desktop.matches || expanded()) return;
    const dir=Math.sign(delta), now=performance.now();
    if(!dir) return;
    if(!keyboard && step!==29 && now<lock) {
      last=now;
      return;
    }
    if(step===29 || step===28 && dir>0 || step===30 && dir<0) {
      if(step!==29) go(29);
      scrollShop(offset+(keyboard?dir*820:delta/scale()),keyboard?440:100);
      if(offset===0 || offset===end) {
        go(offset===0?28:30);
        lock=now+550;
      }
      last=now;
      direction=dir;
      return;
    }
    if(now-last>155 || dir!==direction) sum=0;
    last=now;
    direction=dir;
    if(!keyboard && sum===Infinity) return;
    sum+=Math.abs(delta);
    if(!keyboard && sum<22) return;
    sum=Infinity;
    lock=now+480;
    const next=step+dir;
    if(next>=0 && next<=35) go(next);
  }
  addEventListener('wheel',event=>{
    if(event.ctrlKey || !desktop.matches || Math.abs(event.deltaX)>Math.abs(event.deltaY)) return;
    event.preventDefault();
    move(event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?innerHeight:1));
  },{passive:false});
  addEventListener('keydown',event=>{
    if(event.key==='Escape' && expanded()) {
      menu.click();
      menu.focus({preventScroll:true});
      return;
    }
    if(!desktop.matches || expanded() || event.ctrlKey || event.metaKey || event.altKey) return;
    if(event.target.closest('button,a') && event.key===' ') return;
    const key=event.key;
    if(key==='Home' || key==='End') go(key==='Home'?0:35);
    else if(['ArrowDown','ArrowRight','PageDown',' '].includes(key)) move(event.shiftKey?-1:1,true);
    else if(['ArrowUp','ArrowLeft','PageUp'].includes(key)) move(-1,true);
    else return;
    event.preventDefault();
  });

  // Project the pointer 110 ms ahead, keeping the trigger visible in transit.
  let previous;
  addEventListener('pointermove',({clientX:x,clientY:y,timeStamp:t})=>{
    const dt=previous?t-previous.t:0;
    const forecast=dt>0 && dt<120?Math.min(5,110/dt):0;
    const px=x+(x-(previous?.x??x))*forecast, py=y+(y-(previous?.y??y))*forecast;
    previous={x,y,t};
    const near=(x,y)=>Math.abs(x-innerWidth/2)<menu.offsetWidth/2+72 && y>innerHeight-122;
    if(near(x,y) || y>innerHeight-255 && py>y && near(px,py)){
      clearTimeout(hideTimer);
      hideTimer=null;
      reveal(true);
    }else if(!hideTimer) hideTimer=setTimeout(()=>{hideTimer=null;reveal(false)},480);
  });
  document.documentElement.addEventListener('pointerleave',()=>reveal(false));
  new MutationObserver(()=>reveal(false)).observe(dock,{attributes:true,attributeFilter:['data-sg-dock-state']});
})();
