'use strict';
const $ = (s, parent=document)=>parent.querySelector(s);
const $$ = (s, parent=document)=>Array.from(parent.querySelectorAll(s));
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const album = {
  'x7':'BMW X7', 'c-class':'Mercedes-Benz C-Класс', 'gle':'Mercedes-Benz GLE',
  'x5':'BMW X5', 'tail':'Mercedes-Benz C-Класс', 'black-bmw':'BMW в студии CarSkin',
  'lexus':'Lexus', 'niva':'Нива', 'seat':'SEAT', 'light':'Полировка фары',
  'x7-gloss':'BMW X7', 'audi':'Audi', 'volvo':'Volvo', 'porsche':'Салон Porsche',
  'reflection':'Mercedes-Benz C-Класс', 'paint':'Отражение на кузове', 'studio':'Студия CarSkin', 'building':'Въезд в студию'
};
const services=[
  ['Полировка кузова','5 000','black-bmw','На солнце видна каждая царапина от щётки. Осмотрим лак, подберём пасту и отполируем кузов, чтобы в нём снова отражалось небо.'],
  ['Защитная плёнка','4 999','x7-gloss','Часто ездите по трассе? Закроем плёнкой зоны риска. Она примет на себя удары мелких камней. Стоимость зависит от того, какие детали вы хотите защитить.'],
  ['Керамика','4 999','reflection','На гладком кузове свет отражается ровнее, а вода собирается в капли. Нанесём покрытие и расскажем, как мыть машину, чтобы блеск сохранился дольше.'],
  ['Цветная оклейка','5 000','niva','Как насчёт «Нивы» цвета фуксии? Подберём оттенок винила для вашей машины. Можно сменить цвет всего кузова или выделить одну деталь.'],
  ['Антихром','1 000','audi','Заменим блестящие акценты на чёрный глянец. Можно начать с эмблемы, молдингов или окантовки решётки радиатора.'],
  ['Химчистка салона','4 999','porsche','Очистим обивку, ковролин и дверные карты. Пройдёмся по швам сидений и стыкам, куда редко добираются при обычной уборке.']
];
const reviews=[
  ['Мила','Получила эффект новой машины и по кузову и в салоне.'],
  ['Д. Рубанов','…делаю у них уже 5-ю машину'],
  ['Александр Черкасов','Никита очень грамотно и понятно объяснил как ухаживать за авто после нанесения защитного покрытия.'],
  ['Сергей Д.','Стоимость услуг приятная, работа сделана в срок.']
];
const hero=$('.hero'), slides=$$('.slide'), pause=$('#autoplay');
const viewer=$('#portfolio'), quote=$('#quote'), rail=$('.rail');
const select=$('#choose'), model=$('#model');
const menu=$('#menu'), toggle=$('#menuToggle');
const ids=Object.keys(album);
function makeThumb(id,action){
  const b=document.createElement('button');
  b.className='mini';
  b.setAttribute('aria-label','Показать фото — '+album[id]);
  const img=new Image();img.src='images/thumb/'+id+'.webp';img.alt='';
  b.append(img);b.onclick=action;return b;
}
function setActive(box,index){
  Array.from(box.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===index?'true':'false'));
}
function swipe(el,handler){
  let start;
  el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  el.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    const dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*1.6)handler(dx>0?1:-1);
    start=null;
  },{passive:true});
}
function setMenu(visible){
  menu.classList.toggle('open',visible);
  toggle.setAttribute('aria-expanded',String(visible));
  toggle.setAttribute('aria-label',visible?'Закрыть меню':'Открыть меню');
  run();
}
toggle.onclick=()=>setMenu(!menu.classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);toggle.focus()}});
document.addEventListener('click',e=>{if(menu.classList.contains('open')&&!toggle.contains(e.target))setMenu(false)});
let current=0, auto=!motion.matches, inView=true, timer, animation, change=0;
const interval=8500;
function run(){
  clearTimeout(timer);animation?.cancel();
  pause.classList.toggle('stopped',!auto);
  const label=auto?'Остановить смену фото':'Включить смену фото';
  pause.setAttribute('aria-label',label);pause.title=label;
  if(!auto||!inView||document.hidden||viewer.open||quote.open||menu.classList.contains('open'))return;
  if(!motion.matches)animation=$('.time').animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:interval,fill:'forwards'});
  timer=setTimeout(()=>showSlide(current+1),interval);
}
function getCover(i){
  const el=slides[i];
  if(!el.firstElementChild){
    const img=new Image();img.alt='';img.src='images/'+el.dataset.id+'.webp';el.append(img);
  }
  return el.firstElementChild;
}
async function showSlide(n){
  const next=(n+slides.length)%slides.length;
  const token=++change;
  clearTimeout(timer);
  try{await getCover(next).decode()}catch{run();return}
  if(token!==change)return;
  current=next;
  slides.forEach((el,i)=>el.classList.toggle('active',i===current));
  setActive($('.thumbs'),current);
  run();
  if(auto)getCover((current+1)%slides.length);
}
slides.forEach((el,i)=>$('.thumbs').append(makeThumb(el.dataset.id,()=>showSlide(i))));
setActive($('.thumbs'),current);
pause.onclick=()=>{auto=!auto;run()};
swipe(hero,dir=>showSlide(current+dir));
motion.addEventListener('change',()=>{auto=!motion.matches;run()});
document.addEventListener('visibilitychange',run);
new IntersectionObserver(([e])=>{inView=e.isIntersecting;run()},{threshold:.15}).observe(hero);
window.addEventListener('load',()=>{if(auto)getCover(1)});

function openDialog(el){
  setMenu(false);el.showModal();run();
}
[viewer,quote].forEach(el=>{
  $('.close',el).onclick=()=>el.close();
  el.addEventListener('click',e=>{if(e.target===el)el.close()});
  el.addEventListener('close',run);
});
let photo=0;
function showPhoto(n){
  photo=(n+ids.length)%ids.length;
  const key=ids[photo], img=$('.stage img');
  img.src='images/'+key+'.webp';img.alt=album[key];
  $('figcaption').textContent=album[key];
  $('.count').textContent=(photo+1)+' / '+ids.length;
  setActive(rail,photo);
  const chosen=rail.children[photo];
  rail.scrollTo({left:chosen.offsetLeft-rail.offsetLeft-rail.clientWidth/2+chosen.clientWidth/2,behavior:'instant'});
}
function openAlbum(id){
  if(!rail.children.length)ids.forEach((key,i)=>rail.append(makeThumb(key,()=>showPhoto(i))));
  openDialog(viewer);showPhoto(id?ids.indexOf(id):current);
}
$('.prev').onclick=()=>showPhoto(photo-1);
$('.next').onclick=()=>showPhoto(photo+1);
swipe($('.stage'),dir=>showPhoto(photo+dir));
viewer.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft')showPhoto(photo-1);
  if(e.key==='ArrowRight')showPhoto(photo+1);
});
function draft(){
  const car=model.value.trim();
  const msg='Здравствуйте, Никита! '+(car?'У меня '+car+'. ':'')+
  (select.value?'Интересует услуга «'+select.value+'». Подскажите стоимость и ближайшее время для записи.':'Помогите подобрать уход для машины. Подскажите, пожалуйста, варианты и стоимость.');
  $('#waLink').href='https://wa.me/79029084658?text='+encodeURIComponent(msg);
  $('#tgLink').href='https://t.me/TinSkin71?text='+encodeURIComponent(msg);
}
select.onchange=model.oninput=draft;
function openQuote(name){
  select.value=name||'';draft();openDialog(quote);
}
const sample=$('.sample');
let selected=0;
function activateService(index){
  selected=index;
  $$('.item').forEach((el,i)=>{
    $('.toggle',el).setAttribute('aria-expanded',String(index===i));
    $('.details',el).hidden=i!==index;
  });
  if(selected<0)return;
  const key=services[index][2];
  sample.dataset.gallery=key;
  const img=$('img',sample);
  img.src='images/'+key+'.webp';
  img.alt=album[key];
  if(!motion.matches)img.animate([{opacity:.45},{opacity:1}],{duration:350});
}
services.forEach(([title,price,id,description],i)=>{
  select.add(new Option(title,title));
  const item=document.createElement('div');item.className='item';
  item.innerHTML='<h3><button class="toggle" aria-controls="detail'+i+'" aria-expanded="'+(i===0)+'"><span>'+title+'</span><span class="price">от '+price+' ₽</span><span class="plus" aria-hidden="true"></span></button></h3>'+
   '<div id="detail'+i+'" class="details" '+(i?'hidden':'')+'><button class="mobile-sample" aria-label="Открыть фото — '+album[id]+'" data-gallery="'+id+'"><img alt="" loading="lazy" src="images/'+id+'.webp"><span class="photoIcon"><svg class="icon"><use href="#expand"/></svg></span></button><p>'+description+'</p><button class="under" data-calc="'+title+'">Узнать цену для моей машины</button></div>';
  $('.catalog').append(item);
  $('.toggle',item).onclick=()=>{
    const old=selected;
    activateService(i===selected?-1:i);
    if(old!==i&&item.getBoundingClientRect().top<0)item.scrollIntoView({block:'start'});
  };
});
$$('[data-gallery]').forEach(b=>b.onclick=()=>openAlbum(b.dataset.gallery));
$$('[data-calc]').forEach(b=>b.onclick=()=>openQuote(b.dataset.calc));
const dots=$('.dots');
let review=0;
function readReview(i){
  review=(i+reviews.length)%reviews.length;
  const [name,words]=reviews[review];
  $('blockquote').textContent='«'+words+'»';
  $('.quotation p').textContent=name+'  ·  Яндекс Карты';
  setActive(dots,review);
  if(!motion.matches)$('.quotation').animate([{opacity:.25},{opacity:1}],{duration:270});
}
reviews.forEach(([name],i)=>{
  const dot=document.createElement('button');dot.setAttribute('aria-label','Отзыв — '+name);
  dot.onclick=()=>readReview(i);dots.append(dot);
});
swipe($('.testimony'),dir=>readReview(review+dir));
readReview(0);
run();
