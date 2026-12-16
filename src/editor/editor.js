(function () {
  'use strict';
  var button=document.getElementById('export-draft'), status=document.getElementById('status');
  button.addEventListener('click',function(){
    try {
      var raw=localStorage.getItem('sg-case-editor-draft-v1');
      if(!raw){status.textContent='В этом браузере сохранённый черновик не найден.';return;}
      var data=JSON.parse(raw);
      if(!data || typeof data!=='object' || Array.isArray(data))throw Error('invalid draft');
      var blob=new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'});
      var url=URL.createObjectURL(blob), link=document.createElement('a');link.href=url;link.download='sg-case-draft.json';
      document.body.appendChild(link);link.click();link.remove();setTimeout(function(){URL.revokeObjectURL(url);},1000);
      status.textContent='Черновик скачан на устройство.';
    } catch(e) {status.textContent='Не удалось прочитать черновик в этом браузере.';}
  });
}());
