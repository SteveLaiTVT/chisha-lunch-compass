import {catalog,initialBatch,filterCatalog,chooseBatch} from './catalog.js';
import {initDialogs,openDetails,openLocation,openPreferences,openLibrary} from './dialogs.js';
import {icon} from './icons.js';

const $=id=>document.getElementById(id);
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
document.querySelectorAll('[data-icon]').forEach(node=>node.innerHTML=icon(node.dataset.icon));
const defaults={distance:3,maxPrice:null,cuisine:'all',taste:'all',vegetarian:false};
function readSaved(key,fallback){
  try{return JSON.parse(localStorage.getItem('chisha.v1.'+key))??fallback}catch{return fallback}
}
function save(key,value){
  try{localStorage.setItem('chisha.v1.'+key,JSON.stringify(value))}catch{}
}
const state={
  filters:{...defaults,...readSaved('filters',{})},
  location:readSaved('location',{label:'上海 · 静安寺'}),
  preference:readSaved('preference',''),favorites:readSaved('favorites',[]),history:readSaved('history',[]),
  batch:[],page:0,matchedCount:0,storeCount:0,dataSource:'demo',selector:'local',
  spinning:false,busy:false,capabilities:{deepseek:false,meituan:false},sound:readSaved('sound',false)
};
let rotation=0;
let requestController=null;
let toneContext=null;
let toastTimer=null;
const categories=['川湘菜','中式快餐','日式料理','粉面','轻食','东南亚菜','粤式点心','韩式料理'];
const firstLabels=['辣子鸡','卤肉饭','日式牛丼','牛肉面','鸡肉沙拉','咖喱鸡饭','鲜虾饺','石锅拌饭'];
const colors=['#f3c878','#f0ddb1','#b2c399','#edb592','#efd08d','#f4e4bb','#afc09a','#edb492'];
const categoryIndex=dish=>Math.max(0,categories.indexOf(dish.category));
function toast(message){
  clearTimeout(toastTimer);$('toast').textContent=message;$('toast').hidden=false;
  toastTimer=setTimeout(()=>$('toast').hidden=true,3400);
}
function initializeBatch(){
  const matches=filterCatalog(catalog,state.filters);
  state.batch=initialBatch.every(d=>matches.includes(d))?initialBatch.slice():chooseBatch(matches);
  state.matchedCount=matches.length;state.storeCount=new Set(matches.map(d=>d.storeId)).size;
}
function sectorPoint(angle,radius){
  const a=angle*Math.PI/180;
  return [220+radius*Math.sin(a),220-radius*Math.cos(a)];
}
function drawWheel(){
  const dial=$('dial'), list=state.batch,n=list.length||8, step=360/n;
  dial.style.transition='none';dial.style.transform='rotate(0deg)';rotation=0;
  let markup='<defs><pattern id="paper-grain" x="0" y="0" width="180" height="180" patternUnits="userSpaceOnUse"><image href="assets/grain.png" width="180" height="180"/></pattern></defs><circle cx="220" cy="220" r="217" fill="#483323" stroke="#3b281c" stroke-width="3"/><circle cx="220" cy="220" r="212.6" fill="#522e21" stroke="#d2a660" stroke-width="2"/><circle cx="220" cy="220" r="199" fill="#f4cd83" stroke="#f1cd8d" stroke-width="1.5"/>';
  for(let i=0;i<36;i++){
    const [x,y]=sectorPoint(i*10,206.5);
    markup+='<circle cx="'+x+'" cy="'+(y+1.1)+'" r="3.3" fill="#2f2018"/><circle cx="'+x+'" cy="'+y+'" r="2.9" fill="#e8c686" stroke="#e4ae5c" stroke-width=".7"/>';
  }
  for(let i=0;i<n;i++){
    const start=sectorPoint((i-.5)*step,197),end=sectorPoint((i+.5)*step,197);
    markup+=n===1?'<circle cx="220" cy="220" r="197" fill="'+colors[0]+'"/>':'<path d="M220 220L'+start.join(' ')+'A197 197 0 0 1 '+end.join(' ')+'Z" fill="'+colors[i%8]+'" stroke="#67472d" stroke-width="1.5"/>';
  }
  markup+='<circle cx="220" cy="220" r="197" fill="url(#paper-grain)" stroke="#483323" stroke-width="2.5"/>';
  list.forEach((dish,i)=>{
    const index=categoryIndex(dish),angle=i*step;
    const [cx,cy]=sectorPoint(angle,n===1?123:133);
    const first=initialBatch.findIndex(x=>x.id===dish.id);
    const name=first>=0?firstLabels[first]:dish.name;
    const size=name.length>6?13.5:name.length>4?15.4:18;
    markup+='<g><title>'+esc(dish.store+' · '+dish.name)+'</title><image href="assets/food-ink-'+index+'.webp" x="'+(cx-36)+'" y="'+(cy-38)+'" width="72" height="57" preserveAspectRatio="xMidYMid meet"/><text x="'+cx+'" y="'+(cy+38)+'" text-anchor="middle" fill="#3c2b1b" font-family="Noto Serif CJK SC,Songti SC,SimSun,serif" font-weight="900" font-size="'+size+'">'+esc(name.length>7?name.slice(0,6)+'…':name)+'</text></g>';
  });
  if(!list.length)markup+='<text x="220" y="108" text-anchor="middle" fill="#695136" font-size="19">暂无候选</text>';
  dial.innerHTML=markup;
}
function renderMenu(){
  const list=state.batch,start=state.page*4,count=list.length;
  $('menu-count').textContent=count+' 道';
  $('menu-intro').innerHTML=(state.selector==='deepseek'?'DeepSeek 已从 ':'从符合偏好的 ')+'<strong>'+state.matchedCount+'</strong> 道菜中选出 <strong>'+count+'</strong> 道入盘';
  if(state.selector==='hybrid')$('menu-intro').textContent='DeepSeek 推荐 '+state.aiCount+' 道，按偏好随机补足 '+(count-state.aiCount)+' 道';
  if(!count){
    $('menu-list').innerHTML='<div class="menu-empty">当前条件下没有合适的菜品<button id="relax">调整筛选偏好</button></div>';
    $('relax').onclick=openPreferences;$('pagination').innerHTML='';return;
  }
  $('menu-list').innerHTML=list.slice(start,start+4).map((dish,offset)=>{
    const idx=start+offset,saved=state.favorites.some(d=>d.id===dish.id);
    const image=dish.image||'assets/food-ink-'+categoryIndex(dish)+'.webp';
    const rating=dish.rating==null?'':'<span class="rating">'+icon('star')+Number(dish.rating).toFixed(1)+'</span><span class="meta-div"></span>';
    return '<article class="dish-row"><button class="dish-link" data-detail="'+idx+'" aria-label="查看'+esc(dish.name)+'详情"><img class="dish-photo" src="'+esc(image)+'" alt=""><span class="dish-info"><strong class="dish-name">'+esc(dish.name)+'</strong><span class="dish-store">'+icon('shop')+esc(dish.store)+'</span><span class="dish-meta">'+rating+'<span>'+esc(dish.distance)+' km</span><span class="tag '+(dish.taste==='香辣'?'spicy':'')+'">'+esc(dish.category)+'</span></span></span></button><div class="dish-side"><span class="price"><small>¥</small>'+esc(dish.price)+'</span><button data-fav="'+idx+'" class="fav-button '+(saved?'selected':'')+'" aria-label="'+(saved?'取消收藏':'收藏')+esc(dish.name)+'" aria-pressed="'+saved+'">'+icon('heart')+'</button></div></article>';
  }).join('');
  const pages=Math.ceil(count/4);
  $('pagination').innerHTML='<span>显示 '+(start+1)+'–'+Math.min(count,start+4)+' 道，共 '+count+' 道</span><span class="pages"><button aria-label="上一页" id="prev" '+(state.page===0?'disabled':'')+'>'+icon('chevron-left')+'</button><b>'+(state.page+1)+' / '+pages+'</b><button aria-label="下一页" id="next" '+(state.page+1>=pages?'disabled':'')+'>'+icon('chevron-right')+'</button></span>';
  $('prev').onclick=()=>{state.page--;renderMenu()};
  $('next').onclick=()=>{state.page++;renderMenu()};
}
function syncControls(){
  for(const id of ['distance','maxPrice','cuisine','taste']){
    $(id).value=state.filters[id]??'';$(id).disabled=state.spinning;
  }
  for(const id of ['shuffle','preferences','location','favorites','history'])$(id).disabled=state.spinning;
  for(const id of ['spin','hub'])$(id).disabled=state.spinning||!state.batch.length||(state.busy&&state.capabilities.meituan);
  $('menu-list').inert=state.spinning;
  $('source-info').disabled=state.spinning;
  $('location-label').textContent=state.location.label;
  $('spin').querySelector('span').textContent=state.spinning?'正在开转':'转动罗盘';
  $('wheel-caption').textContent=state.spinning?'罗盘转动中，好味即将揭晓…':state.busy?'正在根据你的偏好筛选…':state.batch.length?'每次随机抽取一家店、一道菜':'放宽筛选条件，给罗盘加道菜';
  $('footer-stats').textContent=state.dataSource==='demo'?'64 家示例餐厅 · 384 道菜':state.storeCount+' 家符合偏好的餐厅';
  $('source-name').textContent=state.dataSource==='meituan'?'美团附近菜单':'本地演示菜单';
  $('shuffle').innerHTML=icon('shuffle')+(state.busy?'筛选中':'换一批');
  document.querySelector('.menu-card').setAttribute('aria-busy',String(state.busy));
  $('sound').innerHTML=icon(state.sound?'volume':'volume-x');
  $('sound').setAttribute('aria-pressed',String(state.sound));
  $('sound').title=state.sound?'关闭转动音效':'开启转动音效';$('sound').setAttribute('aria-label',$('sound').title);
}
function renderAll(){drawWheel();renderMenu();syncControls()}
function toggleFavorite(dish){
  const saved=state.favorites.some(d=>d.id===dish.id);
  state.favorites=saved?state.favorites.filter(d=>d.id!==dish.id):[dish,...state.favorites];
  save('favorites',state.favorites);renderMenu();toast(saved?'已取消收藏':'已加入我的收藏');return !saved;
}
async function refreshBatch(){
  requestController?.abort();
  const request=new AbortController();requestController=request;
  const previousIds=state.batch.map(d=>d.id);
  const matches=filterCatalog(catalog,state.filters);
  if(!state.capabilities.meituan){
    Object.assign(state,{batch:chooseBatch(matches,previousIds),matchedCount:matches.length,storeCount:new Set(matches.map(d=>d.storeId)).size,dataSource:'demo',selector:'local',page:0});
  }
  state.busy=state.capabilities.meituan||state.capabilities.deepseek;
  renderAll();
  if(!state.busy)return;
  try{
    const res=await fetch('/api/recommend',{method:'POST',headers:{'Content-Type':'application/json'},signal:request.signal,body:JSON.stringify({filters:state.filters,location:state.location,preference:state.preference,previousIds})});
    if(!res.ok)throw new Error('menu unavailable');
    const result=await res.json();
    if(!Array.isArray(result.batch))throw new Error('invalid menu');
    if(request.signal.aborted)return;
    Object.assign(state,result,{page:0});
    if(result.warning)toast(result.warning);
  }catch(error){
    if(request.signal.aborted)return;
    Object.assign(state,{batch:chooseBatch(matches,previousIds),matchedCount:matches.length,storeCount:new Set(matches.map(d=>d.storeId)).size,dataSource:'demo',selector:'local',page:0});
    toast('推荐服务暂未连接，已按条件筛选演示菜单。');
  }finally{
    if(!request.signal.aborted){state.busy=false;renderAll()}
  }
}
function tone(freq,duration=.045){
  if(!state.sound)return;
  try{
    toneContext??=new AudioContext();if(toneContext.state==='suspended')toneContext.resume().catch(()=>{});
    const osc=toneContext.createOscillator(),gain=toneContext.createGain(),t=toneContext.currentTime;
    osc.type='sine';osc.frequency.value=freq;gain.gain.setValueAtTime(.045,t);
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(gain);gain.connect(toneContext.destination);osc.start(t);osc.stop(t+duration);
  }catch{}
}
function spin(){
  if($('spin').disabled||!state.batch.length||state.spinning)return;
  requestController?.abort();state.busy=false;
  const index=Math.floor(Math.random()*state.batch.length),dish=state.batch[index],step=360/state.batch.length;
  const jitter=(Math.random()-.5)*step*.46;
  const target=((360-index*step+jitter)%360+360)%360;
  rotation+=360*5+(target-(rotation%360)+360)%360;
  const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?100:3400;
  state.spinning=true;syncControls();$('wheel').classList.add('is-spinning');
  $('dial').style.transition='transform '+duration+'ms cubic-bezier(.18,.68,.13,1)';
  $('dial').style.transform='rotate('+rotation+'deg)';
  if(state.sound){tone(540);for(let i=1;i<19;i++)setTimeout(()=>tone(420+5*i),duration*(i/20)**1.85)}
  setTimeout(()=>{
    state.spinning=false;$('wheel').classList.remove('is-spinning');syncControls();
    state.history=[{...dish,drawnAt:Date.now(),chosen:false},...state.history].slice(0,100);
    save('history',state.history);tone(790,.15);openDetails(dish,true);
  },duration+50);
}
function confirmDish(dish){
  const recent=state.history[0];
  if(recent?.id===dish.id)recent.chosen=true;
  else state.history.unshift({...dish,chosen:true,drawnAt:Date.now()});
  state.history=state.history.slice(0,100);save('history',state.history);
  toast('选好啦！今天吃'+dish.store+'的'+dish.name);
}
initDialogs({icon,esc,getState:()=>state,onToggleFavorite:toggleFavorite,onConfirm:confirmDish,onSpin:spin,onDetail:openDetails,
  onPreferences:({filters,preference})=>{state.filters=filters;state.preference=preference;save('filters',filters);save('preference',preference);refreshBatch()},
  onLocation:location=>{state.location=location;save('location',location);refreshBatch();toast(state.capabilities.meituan?'已更新附近菜单位置':'位置已保存，当前仍使用上海演示菜单。')}
});
for(const id of ['distance','maxPrice','cuisine','taste']){
  $(id).onchange=()=>{state.filters[id]=$(id).value||null;save('filters',state.filters);refreshBatch()};
}
$('spin').onclick=spin;$('hub').onclick=spin;$('shuffle').onclick=refreshBatch;
$('preferences').onclick=openPreferences;$('location').onclick=openLocation;
$('favorites').onclick=()=>openLibrary('favorites');$('history').onclick=()=>openLibrary('history');
$('home').onclick=()=>{window.scrollTo({top:0,behavior:'smooth'});$('spin').focus({preventScroll:true})};
$('sound').onclick=()=>{state.sound=!state.sound;save('sound',state.sound);syncControls();if(state.sound)tone(580,.07)};
$('menu-list').onclick=e=>{
  const detail=e.target.closest('[data-detail]'),fav=e.target.closest('[data-fav]');
  if(detail)openDetails(state.batch[Number(detail.dataset.detail)]);
  if(fav)toggleFavorite(state.batch[Number(fav.dataset.fav)]);
};
$('source-info').onclick=()=>toast((state.dataSource==='demo'?'示例数据：64 家虚构餐厅，384 道菜。':'菜品来自美团授权菜单。')+(state.selector==='deepseek'?'本轮由 DeepSeek 精选。':state.selector==='hybrid'?'本轮保留 AI 推荐并从其余店铺补选。':'本轮按筛选条件随机入盘。'));
initializeBatch();renderAll();
fetch('/api/status').then(r=>r.ok?r.json():null).then(status=>{
  if(!status||typeof status.meituan!=='boolean')return;
  state.capabilities=status;
  if(status.meituan&&!state.spinning)refreshBatch();
}).catch(()=>{});
