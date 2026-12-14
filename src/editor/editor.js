(function(){
  var $=function(id){return document.getElementById(id)}, fields=['slug','title','intro','cover','website','websiteLabel'];
  var blocks=$('blocks'),status=$('status'), dialog=$('publish-dialog'), token=$('token');
  var draftKey='sg-case-editor-draft-v1';
  function collect(){var data={version:1};fields.forEach(function(id){data[id]=$(id).value.trim()});data.blocks=Array.from(blocks.children).map(function(el){var type=el.dataset.type,value=el.querySelector('textarea,input').value.trim();return type==='list'?{type:type,items:value.split('\n').map(function(x){return x.trim()}).filter(Boolean),ordered:el.querySelector('select').value==='ordered'}:type==='image'||type==='video'?{type:type,url:value,alt:el.querySelector('[data-alt]')?.value.trim()||''}:{type:type,text:value}});return data;}
  function save(){try{localStorage.setItem(draftKey,JSON.stringify(collect()));status.textContent='Черновик сохранён';}catch(e){status.textContent='Не удалось сохранить черновик';}}
  function add(type,data){data=data||{};var el=document.createElement('section');el.className='block';el.dataset.type=type;var head=document.createElement('div');head.className='block-head';var label=document.createElement('span');label.textContent=({text:'Текст',heading:'Заголовок',list:'Список',image:'Изображение',video:'Видео'})[type];var controls=document.createElement('div');[['↑',function(){if(el.previousElementSibling)blocks.insertBefore(el,el.previousElementSibling)}],['↓',function(){if(el.nextElementSibling)blocks.insertBefore(el.nextElementSibling,el)}],['×',function(){el.remove()}]].forEach(function(pair){var b=document.createElement('button');b.type='button';b.textContent=pair[0];b.onclick=pair[1];controls.appendChild(b)});head.append(label,controls);el.appendChild(head);
    var input=document.createElement(type==='heading'||type==='image'||type==='video'?'input':'textarea');input.placeholder=type==='image'||type==='video'?'Публичный HTTPS URL':type==='list'?'Один пункт на строку':'Начните писать…';input.value=type==='list'?(data.items||[]).join('\n'):(data.text||data.url||'');if(input.tagName==='TEXTAREA')input.rows=type==='list'?3:4;el.appendChild(input);
    if(type==='list'){var select=document.createElement('select');select.innerHTML='<option value="unordered">Маркированный список</option><option value="ordered">Нумерованный список</option>';select.value=data.ordered?'ordered':'unordered';el.appendChild(select)}
    if(type==='image'){var alt=document.createElement('input');alt.dataset.alt='';alt.placeholder='Описание изображения';alt.value=data.alt||'';el.appendChild(alt)}
    input.addEventListener('keydown',function(e){if(e.key==='/'&&!input.value){e.preventDefault();$('slash').hidden=false;}});blocks.appendChild(el);return input;}
  document.querySelectorAll('[data-add]').forEach(function(b){b.addEventListener('click',function(){add(b.dataset.add).focus();$('slash').hidden=true})});$('add').onclick=function(){add('text').focus()};$('save').onclick=save;
  try{var saved=JSON.parse(localStorage.getItem(draftKey)||'null');if(saved){fields.forEach(function(id){$(id).value=saved[id]||''});(saved.blocks||[]).forEach(function(b){add(b.type,b)});status.textContent='Черновик восстановлен';}}catch(e){};
  if(!blocks.children.length)add('text');
  $('publish').onclick=function(){save();$('publish-error').textContent='';dialog.showModal()};
  $('confirm-publish').onclick=async function(){var data=collect(), secret=token.value.trim(), button=$('confirm-publish');
    if(!/^[a-z0-9][a-z0-9_-]*$/.test(data.slug)||!data.title||!secret){$('publish-error').textContent='Укажите название, корректный адрес строчными латинскими буквами и токен.';return;}
    button.disabled=true;$('publish-error').textContent='Публикуем…';
    try{var path='src/content/cases/'+data.slug+'.json',base='https://api.github.com/repos/dmitriy0brsnv/SG-UI/contents/',headers={'Accept':'application/vnd.github+json','Authorization':'Bearer '+secret,'Content-Type':'application/json','X-GitHub-Api-Version':'2022-11-28'};
      var existing=await fetch(base+path,{headers:headers});var sha;if(existing.ok)sha=(await existing.json()).sha;else if(existing.status!==404)throw new Error('Не удалось проверить существующий кейс: '+existing.status);
      var encoded=btoa(unescape(encodeURIComponent(JSON.stringify(data,null,2)+'\n')));var body={message:'Publish case: '+data.slug,content:encoded,branch:'main'};if(sha)body.sha=sha;
      var response=await fetch(base+path,{method:'PUT',headers:headers,body:JSON.stringify(body)});if(!response.ok){var error=await response.json();throw new Error(error.message||('Ошибка '+response.status));}
      token.value='';dialog.close();status.textContent='Опубликовано в GitHub; ожидается GitHub Pages';
    }catch(error){$('publish-error').textContent=error.message;}finally{button.disabled=false;token.value='';}
  };dialog.addEventListener('close',function(){token.value=''});
}());
