'use strict';
// Explicit saves build a standard, seekable MP4. No camera or user data is stored.
const keepsake=(()=>{
 const phone=/Android|iPhone|iPod|iPad|Mobile|HarmonyOS/i.test(navigator.userAgent)||
   (navigator.maxTouchPoints>1&&(/Mac/i.test(navigator.platform)||matchMedia('(pointer:coarse)').matches));
 const wechat=/MicroMessenger/i.test(navigator.userAgent);
 const name='圣诞星.mp4',mime='video/mp4',sizes=[37567434,164311173],ids=['def2860f','44994b2e'];
 const vault=[null,null],urls=[],persisted=[],notice=['',''],fallback=[false,false];
 let job=null,dbPromise,activated,restored,preheated=false;
 const selected=()=>Number(fullQuality);
 function db(){
  if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
   const req=indexedDB.open('sy-film-files',1);
   req.onupgradeneeded=()=>req.result.createObjectStore('films');
   req.onsuccess=()=>resolve(req.result);
   req.onerror=req.onblocked=()=>reject(new Error('no storage'))
  });
  return dbPromise
 }
 async function storage(k,save){
  const store=await db();
  return new Promise((resolve,reject)=>{
   const tx=store.transaction('films',save?'readwrite':'readonly'),table=tx.objectStore('films');
   const req=save?table.put(save,ids[k]):table.get(ids[k]);
   tx.oncomplete=()=>resolve(req.result);
   tx.onerror=tx.onabort=()=>reject(new Error('storage unavailable'))
  })
 }
 function ready(k,file){
  if(file?.size!==sizes[k])throw new Error('size');
  vault[k]=file instanceof File?file:new File([file],name,{type:mime});
  urls[k]=URL.createObjectURL(vault[k])
 }
 function start(){
  if(!hasStream)return;
  if('serviceWorker' in navigator){
   activated=navigator.serviceWorker.register('./mv-cache.js',{scope:'./'})
     .then(()=>navigator.serviceWorker.ready).catch(()=>null)
  }
  restored=Promise.all([0,1].map(k=>storage(k).then(file=>{
   if(file&&!vault[k]){ready(k,file);persisted[k]=true;refresh()}
  }).catch(()=>{})))
 }
 function preheat(){
  const net=navigator.connection;
  if(!hasStream||!fullQuality||preheated||vault[1]||net?.saveData||['slow-2g','2g'].includes(net?.effectiveType))return;
  preheated=true;
  const warm=()=>{
   if(!fullQuality||vault[1]||activeBell!==0||!cinema.hidden)return;
   for(const path of ['hd/star.m3u8','hd/init.mp4','hd/s00.m4s']){
    fetch(path,{priority:'low'}).then(r=>r.blob()).catch(()=>{})
   }
  };
  Promise.race([Promise.all([activated,restored]),new Promise(r=>setTimeout(r,1200))]).then(warm)
 }
 function canOffer(k){
  try{return !!(phone&&vault[k]&&!fallback[k]&&navigator.share&&navigator.canShare?.({files:[vault[k]]}))}
  catch(_){return false}
 }
 function view(){
  return '<div class="movieActions">'+button('watch',sound?'播放 MV':'播放并开启声音',true)+
    '<button class="saveMovie" data-choice="keepFilm"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></svg><span></span></button></div>'+
    '<div id="keepDetails"><span id="keepState" role="status"></span> <button data-choice="helpFilm" aria-label="查看保存说明">保存帮助</button></div>'+
    '<div id="keepHelp" hidden><span></span> <button data-choice="plainFilm" hidden>直接下载文件</button> <a class="rawFilm" target="_blank" rel="noopener" download="圣诞星.mp4">直接下载流畅版</a> <button data-choice="linkFilm">复制放映厅链接</button><input readonly hidden aria-label="放映厅链接"></div>'
 }
 function refresh(){
  const el=$('keepState');
  if(!el)return;
  const k=selected(),has=!!vault[k],busy=job?.k===k;
  const entry=panel.querySelector('.saveMovie');
  entry.querySelector('span').textContent=busy?'取消保存':!phone?'下载 MP4':has&&!canOffer(k)?'下载到手机':'保存到相册';
  entry.disabled=!!job&&!busy;
  entry.classList.toggle('nextSave',has&&phone);
  const direct=$('keepHelp').querySelector('.rawFilm');
  direct.href=film.dataset.movie;
  $('keepHelp').querySelector('[data-choice=plainFilm]').hidden=!has||!phone;
  const size=k?'164 MB':'38 MB';
  const state=has?(persisted[k]?'已缓存，复看优先用本机视频':'已备好，本次打开可直接复看'):size+' · '+(phone?'保存后可离线观看':'完整视频，可离线观看');
  const result=job?'正在准备 '+(job.k?'1080p':'720p')+' · '+Math.floor(job.done/sizes[job.k]*100)+'%':notice[k]||state;
  if(result!==el.textContent)el.textContent=result;
  $('keepHelp').querySelector('span').textContent=phone?
    (wechat?'微信没弹出保存菜单？点右上角「…」用浏览器打开，或复制链接到浏览器。':'')+
    '有系统分享菜单时选「存储视频」或「保存视频」。若只下载了文件，请从「文件」或「下载」里打开，再存入相册。':
    '下载后可在浏览器的下载列表中打开《圣诞星.mp4》。若未开始，再点一次「下载 MP4」。'
 }
 function help(open){
  const el=$('keepHelp');if(!el)return;
  el.hidden=open===undefined?!el.hidden:!open;
  if(!el.hidden)requestAnimationFrame(()=>{if(!el.hidden)panel.scrollTop=panel.scrollHeight})
 }
 async function copyLink(){
  const url=new URL(location.href);url.searchParams.set('v','10');url.hash='mv';
  const field=$('keepHelp').querySelector('input'),btn=$('keepHelp').querySelector('button');
  try{await navigator.clipboard.writeText(url.href);btn.textContent='已复制，去浏览器打开'}
  catch(_){field.hidden=false;field.value=url.href;field.focus();field.select();panel.scrollTop=panel.scrollHeight}
 }
 function send(k,direct=false){
  if(!direct&&canOffer(k)){
   notice[k]='请在系统菜单选择「存储视频」或「保存视频」';refresh();
   try{
    navigator.share({files:[vault[k]]}).then(()=>{notice[k]='已交给系统，请在相册或文件中查看';refresh()}).catch(e=>{
     if(e.name==='AbortError')notice[k]='已取消分享，视频还在，可以再次保存';
     else{fallback[k]=true;notice[k]='系统未能分享，请改用下载';help(true)}
     refresh()
    });
    return
   }catch(_){fallback[k]=true}
  }
  if(!vault[k])return;
  const a=document.createElement('a');
  a.href=urls[k];a.download=name;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove();
  notice[k]=phone?'请查看下载列表，再从文件存入相册':'已请求下载，可在下载列表中查看';
  if(phone)help(true);refresh()
 }

 async function read(url,current,expected,track=false){
  // Retry just the failed fragment. A user cancellation also stops in-flight requests.
  for(let n=0;n<3;n++){
   if(current.stop)throw new Error('cancelled');
   const ac=new AbortController();current.pending.add(ac);
   let timer;
   const renew=()=>{clearTimeout(timer);timer=setTimeout(()=>ac.abort(),39000)};
   try{
    renew();
    const response=await fetch(url,{signal:ac.signal});
    if(!response.ok)throw new Error('HTTP '+response.status);
    let bytes;
    if(track&&response.body?.getReader){
     const reader=response.body.getReader();let at=0,previous=0;
     bytes=new Uint8Array(expected);
     for(;;){
      const block=await reader.read();if(block.done)break;
      renew();bytes.set(block.value,at);at+=block.value.length;
      if(at-previous>=300000){current.done=previous=at;refresh()}
     }
     if(at!==expected)throw new Error('short file')
    }else bytes=new Uint8Array(await response.arrayBuffer());
    if(expected&&bytes.length!==expected)throw new Error('short fragment');
    return bytes
   }catch(e){
    if(current.stop||n===2)throw e;
    await new Promise(r=>setTimeout(r,(n+1)*650))
   }finally{clearTimeout(timer);current.pending.delete(ac)}
  }
 }
 async function original(current){
  // Restore the original frame order without transcoding. Seal each 4 MiB window
  // as a Blob once complete instead of allocating a 164 MB JavaScript buffer.
  const index=await read('hd/restore.bin',current,462682);
  const end=new DataView(index.buffer).getUint32(0)+4;
  const manifest=JSON.parse(new TextDecoder().decode(index.subarray(4,end)));
  const span=4*1024*1024,buffers=[],parts=[];
  function write(offset,bytes){
   for(let off=0;off<bytes.length;){
    const page=Math.floor(offset/span),start=offset%span;
    const target=buffers[page]||(buffers[page]={data:new Uint8Array(Math.min(span,sizes[1]-page*span)),n:0});
    const count=Math.min(target.data.length-start,bytes.length-off);
    target.data.set(bytes.subarray(off,off+count),start);
    off+=count;offset+=count;target.n+=count;
    if(target.n===target.data.length){
     parts[page]=new Blob([target.data]);buffers[page]=null
    }
   }
  }
  write(0,index.subarray(end));current.done=index.length-end;
  let next=0;
  async function worker(){
   while(next<manifest.length){
    const i=next++,[size,cuts]=manifest[i];
    const data=await read('hd/s'+String(i).padStart(2,'0')+'.m4s',current,size);
    if(current.stop)throw new Error('cancelled');
    for(let j=0;j<cuts.length;j+=3){
     const n=cuts[j+2];write(cuts[j],data.subarray(cuts[j+1],cuts[j+1]+n));current.done+=n
    }
    refresh()
   }
  }
  await Promise.all(Array.from({length:phone?2:3},worker));
  if(current.done!==sizes[1])throw new Error('bad index');
  return new File(parts,name,{type:mime})
 }
 function halt(t){t.stop=true;t.pending.forEach(request=>request.abort())}
 async function choose(){
  const k=selected();
  if(job){
   if(job.k===k){halt(job);job=null;notice[k]='已取消，可重新保存';refresh()}
   return
  }
  if(vault[k]){send(k);return}
  const task=job={k,done:0,stop:false,pending:new Set()};help(false);refresh();
  try{
   const file=k?await original(task):new File([await read(film.dataset.movie,task,sizes[0],true)],name,{type:mime});
   if(task.stop)return;
   ready(k,file);
   storage(k,file).then(()=>{
    persisted[k]=true;
    if(k&&'caches' in window)caches.delete('christmas-film-44994b2e-hls').catch(()=>{});
    refresh()
   }).catch(()=>{});
   job=null;
   if(phone){
    notice[k]=canOffer(k)?'视频已备好，再点「保存到相册」选择存储视频':'视频已备好，点「下载到手机」保存文件';
    if(!canOffer(k)&&wechat)help(true)
   }else if(!panel.hidden&&$('keepState')&&cinema.hidden&&selected()===k)send(k);
   else notice[k]='视频已备好，点击「下载 MP4」';
  }catch(_){
   if(task.stop)return;
   halt(task);job=null;notice[k]=k?'未能取完原画，点保存重试或选流畅版':'下载中断，点保存重试';
  }finally{refresh()}
 }
 function select(){
  try{localStorage.setItem('sy-film-resolution',fullQuality?'hd':'sd')}catch(_){}
  help(false);refresh();preheat()
 }
 function boot(){
  if(!hasStream)return;
  try{fullQuality=localStorage.getItem('sy-film-resolution')!=='sd'}catch(_){}
  start();
  if(location.hash==='#mv'){activeBell=0;premiere()}
 }
 return {view,boot,select,refresh,help,copyLink,choose,preheat,download:()=>send(selected(),true),source:()=>urls[selected()]}
})();
