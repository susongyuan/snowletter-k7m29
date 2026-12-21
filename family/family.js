'use strict';
const riddles=[
 {scene:'lanes',name:'灯下拆字',kind:'猜一个字',prompt:'一家人，十一口。\n揭去屋顶，只剩个「古」。\n猜中这个字，讨个好彩头。',options:['吉','喜','福'],answer:0,
 hint:'把「十」「一」「口」从上到下叠起来。',reason:'「士」下面添个「口」就是「吉」。\n去掉最上面一横，正好是「古」。',blessing:'吉祥如意',wish:'愿家里常有笑声，出门常遇好事。'},
 {scene:'tea',name:'巧数汤圆',kind:'猜一猜有多少颗',prompt:'一锅汤圆，不到七十颗。\n三颗一数余一，四颗一数余二，\n五颗一数余三。一共有多少颗？',options:['28 颗','46 颗','58 颗'],answer:2,
 hint:'再放两颗，每种数法都能刚好分完。',reason:'添两颗后，能被 3、4、5 整除。\n最小公倍数是 60，所以原有 58 颗。',blessing:'团团圆圆',wish:'愿咱们常回家吃饭，常坐下聊聊。'},
 {scene:'night',name:'哪盏灯里藏着福字？',kind:'三句话里只有一句真话',prompt:'红灯说「福字在金灯里。」\n金灯说「福字不在我这里。」\n青灯说「福字不在红灯里。」',options:['红灯','金灯','青灯'],answer:0,
 hint:'先看红灯和金灯，这两句话能同时为真吗？',reason:'红灯和金灯的话，必有一句是真的。\n所以青灯说了假话，福字就在红灯里。',blessing:'福满家门',wish:'愿一家老小，四季平安，事事顺心。'}
];
let index=0,questionSolved=false;
const page=$('pages'),images=riddles.map(r=>{const im=new Image();im.src=r.scene+'.webp';return im});
const hanging=Array.from($('lamps').children);
hanging.forEach((lamp,k)=>lamp.onclick=()=>{if(index===2&&!questionSolved)answer(k)});
function arrive(i){
 $('lamps').hidden=i!==2;
 $('lamps').classList.remove('found');
 hanging.forEach(l=>{l.disabled=false;l.textContent=''});
 if(i===riddles.length){finale();return}
 show('trip');index=i;questionSolved=false;
 const item=riddles[i];
 $('vista').src=images[i].src;$('vista').alt=['小狐狸提灯逛长街','一碗热腾腾的汤圆','万家灯火'][i];
 $('art').style.backgroundImage='url("'+images[i].src+'")';
 $('art').className=item.scene;
 page.innerHTML='<div class="entry"><small>第'+['一','二','三'][i]+'题 · '+item.kind+'</small><h2>'+item.name+'</h2><p>'+item.prompt+'</p><div class="options">'+item.options.map((a,k)=>'<button class="option" data-i="'+k+'">'+a+'</button>').join('')+'</div><div class="help"><button id="hint">看提示</button><button id="reveal">揭晓谜底</button></div></div>';
 page.scrollTop=0
}
function showHint(wrong){
 const btn=$('hint');
 btn.className='clue';btn.textContent=(wrong?'再想想。':'')+riddles[index].hint;
}
function answer(k){
 const item=riddles[index];
 if(k!==null&&k!==item.answer){
  page.querySelector('[data-i="'+k+'"]').disabled=true;
  if(index===2)hanging[k].disabled=true;
  showHint(true);return
 }
 questionSolved=true;
 if(index===2){
  $('lamps').classList.add('found');
  hanging.forEach(l=>l.disabled=true);
  hanging[item.answer].textContent='福'
 }
 page.innerHTML='<div class="entry result"><small>'+(k===null?'谜底':'猜对啦')+' · '+item.options[item.answer]+'</small><h2>'+item.blessing+'</h2><p>'+item.reason+'</p><p class="wish">'+item.wish+'</p><button id="next" class="gold">'+(index===2?'一起看烟花':'下一道灯谜')+'</button></div>';
 page.scrollTop=0;magicAt(['paws','dumpling','lantern'][index],W*.5,H*.32,true)
}
page.onclick=e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.id==='hint')showHint(false);
 else if(b.id==='reveal')answer(null);
 else if(b.id==='next'){chime(1);arrive(index+1)}
 else if(b.dataset.i!==undefined)answer(Number(b.dataset.i))
}
const sweets=[
 ['阖家安康','愿长辈们身体硬朗，精神好，\n每天吃得香、睡得甜、笑得开怀！'],
 ['平安顺遂','愿在外忙碌的家人们一路平安，\n工作顺心，回到家就有热饭吃。'],
 ['茁壮成长','愿家里的孩子们平安长大，\n有好奇心，有好朋友，天天有进步。'],
 ['笑口常开','愿家里的笑声比鞭炮还响，\n好日子像这碗汤圆一样，甜甜满满。'],
 ['年年团圆','愿咱们一家人常相聚，多欢笑，\n一年四季，平安幸福！']
];
let treatTimer=0,wishNumber=0;
function closeWish(){
 clearTimeout(treatTimer);treatTimer=0;
 $('tangyuan').classList.remove('eaten');
 $('goodWish').hidden=true;
 $('letter').inert=false;
 document.querySelector('header').inert=false
}
function clearTreat(){
 closeWish();wishNumber=0
}
function acceptWish(){
 if($('goodWish').hidden)return;
 closeWish();$('tangyuan').focus({preventScroll:true})
}
$('tangyuan').onclick=()=>{
 if(phase!=='letter'||treatTimer||!$('goodWish').hidden)return;
 const btn=$('tangyuan'),r=btn.getBoundingClientRect();
 btn.classList.add('eaten');
 magicAt('candy',r.left+r.width/2,r.top+r.height*.45,true);
 treatTimer=setTimeout(()=>{
  treatTimer=0;
  if(phase!=='letter')return;
  const [title,words]=sweets[wishNumber++%sweets.length];
  $('flavor').textContent='一颗汤圆送祝福';
  $('wishTitle').textContent=title;
  $('wishLine').textContent=words;
  $('goodWish').hidden=false;
  $('letter').inert=true;
  document.querySelector('header').inert=true;
  $('takeWish').focus({preventScroll:true});
  chime(2)
 },reduce?0:545)
};
$('takeWish').onclick=acceptWish;
$('goodWish').onclick=e=>{if(e.target===$('goodWish'))acceptWish()};
document.addEventListener('keydown',e=>{
 if($('goodWish').hidden)return;
 if(e.key==='Escape')acceptWish();
 if(e.key==='Tab'){e.preventDefault();$('takeWish').focus()}
});
