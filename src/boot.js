
const bootSheets=Object.keys(ASSETS).filter(k=>!['breakfast','noodles','supper'].includes(k));
webReady=false;
let webQueued = '', webCount = 0;
const webStudy = location.hash === '#jiudu-study';
const webBadge = document.createElement('div');
webBadge.id = 'webBoot';
webBadge.setAttribute('role','status');
webBadge.innerHTML = '<span></span><i></i>';
$('stage').append(webBadge);
function webProgress() {
  const label = webQueued ? '载入后自动进入 · Esc 取消' : '正在铺开街巷';
  webBadge.firstChild.textContent = label + '　' + webCount + ' / ' + bootSheets.length;
  webBadge.lastChild.style.width = (webCount * 100 / bootSheets.length) + '%';
}
webProgress();
async function webImage(name) {
  const url = ASSETS[name];
  for(let attempt=0;attempt<3;attempt++){
    const image = new Image();
    image.fetchPriority = ['cineRiver','cineLogo'].includes(name) ? 'high' : 'auto';
    const loaded = await new Promise(done=>{
      const timer=setTimeout(()=>done(false),25000);
      image.onload=()=>{clearTimeout(timer);done(true)};
      image.onerror=()=>{clearTimeout(timer);done(false)};
      image.src=url;
    });
    if(loaded){
      images[name]=image;
      webCount++;
      webProgress();
      return;
    }
    if(attempt<2) await new Promise(resolve=>setTimeout(resolve,450*(attempt+1)));
  }
  throw new Error(name);
}
function webSelect(e) {
  if(webReady || e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.type === 'click' && e.target.closest('#webBoot')) return;
  const k=e.code;
  if(!webStudy && mode==='start' && ['KeyW','KeyS','ArrowUp','ArrowDown'].includes(k)) return;
  e.stopImmediatePropagation();
  if(k==='Escape') webQueued='';
  if(webStudy || mode!=='start') return;
  const btn=e.type==='click'?e.target.closest('[data-do]'):null;
  if(btn) webQueued=btn.dataset.do;
  else if(k==='KeyT')webQueued='drillOpen';
  else if(k==='KeyV') webQueued='@dojo';
  else if(['Enter','Space','KeyJ','KeyE'].includes(k)) {
    e.preventDefault();
    webQueued=(document.activeElement.dataset.do || ov.querySelector('.cineSelected')?.dataset.do || 'begin');
  }
  webProgress();
}
window.addEventListener('keydown',webSelect,true);
window.addEventListener('click',webSelect,true);

(async()=>{
  const titleArt=['cineRiver','cineLogo'];
  await Promise.all(titleArt.map(webImage));
  if(!webStudy){
    read();
    if(db.toneDown) softMotion=true;
    title();
    requestAnimationFrame(frame);
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  }
  if(!webStudy) {
    streetMeal.warm(0);
    streetMeal.warm(3);
  }
  const street=['cineCover','cineSteps','cineShots','cineFaces','street','hero','motion','boxing','tech','foodlane','walkers','traffic'];
  const queue=[...new Set([...street,...bootSheets])].filter(n=>ASSETS[n] && !images[n]);
  const failures=[];
  async function work(){
    while(queue.length){
      const key=queue.shift();
      try{await webImage(key)}catch(e){failures.push(key)}
    }
  }
  await Promise.all(Array.from({length:6},work));
  if(failures.length) throw new Error(failures.join(','));
  webReady=alley09.ready=true;
  window.removeEventListener('keydown',webSelect,true);
  window.removeEventListener('click',webSelect,true);
  webBadge.remove();
  if(webStudy){
    for (const id of ['overlay','hint','touch','tools','sceneBtns']) $(id).style.display='none';
    journey93.start();
    requestAnimationFrame(frame);
  }else if(webQueued==='@dojo')native94.key('KeyV',true);
  else if(webQueued)handle(webQueued);
})().catch(err=>{
  webBadge.textContent='街景载入失败　';
  const retry=document.createElement('button');
  retry.textContent='重新加载';
  retry.onclick=()=>location.reload();
  webBadge.append(retry);
  console.error(err);
});


