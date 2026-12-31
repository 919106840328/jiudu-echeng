(async()=>{
  const queue=[...bootSheets],fail=[];
  async function loadArt(){while(queue.length){const key=queue.shift();try{await webImage(key)}catch{fail.push(key)}}}
  await Promise.all(Array.from({length:6},loadArt));
  if(fail.length)throw new Error(fail.join(', '));
  webReady=alley09.ready=true;window.removeEventListener('keydown',webSelect,true);
  window.removeEventListener('click',webSelect,true);
  yard.prepare(1);
  webBadge.remove();
  requestAnimationFrame(frame);
})().catch(error=>{
  webBadge.textContent='试映载入有误，请重新打开页面。';console.error(error)
});
