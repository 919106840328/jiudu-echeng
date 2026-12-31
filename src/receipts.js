const streetMeal = (() => {
  const faceFont = '"STXingkai","Xingkai SC","STKaiti","KaiTi",serif';
  const menuFont = '"STKaiti","KaiTi","Noto Serif CJK SC",serif';
  const randomH = n => (Math.sin(n*127.1)*43758.5453)%1 + 1 - Math.floor((Math.sin(n*127.1)*43758.5453)%1 + 1);
  const dish = (...args) => journalUI.dish(...args);
    function words(p,text,x,y,size,fill='#2b271f',align='center',font=menuFont){
    p.fillStyle=fill;p.textAlign=align;p.textBaseline='middle';p.font='bold '+size+'px '+font;
    p.fillText(text,x,y,align==='left' ? (y>530?318:435) : 1200);
  }
  function stroke(p,points,width,color){
    p.strokeStyle=color;p.lineWidth=width;p.beginPath();
    for(let i=0;i<points.length;i++){
      const [x,y]=points[i];if(!i)p.moveTo(x,y);else p.lineTo(x,y);
    }
    p.stroke();
  }
  const paper=(p,x,y,w,h)=>{
    p.save();p.translate(x,y);
    p.shadowColor='#130e09bf';p.shadowBlur=32;p.shadowOffsetY=14;
    const hue=p.createRadialGradient(.5*w,.4*h,0,.5*w,.4*h,w*.54);
    hue.addColorStop(0,'#fff3d5');hue.addColorStop(.7,'#f3e1b9');hue.addColorStop(1,'#d1a86f');
    p.fillStyle=hue;p.fillRect(0,0,w,h);p.shadowColor='transparent';
    p.strokeStyle='#8c693e96';p.lineWidth=2;p.strokeRect(12,12,w-24,h-24);
    p.lineWidth=1;p.strokeRect(17,17,w-34,h-34);
    for(let i=0;i<620;i++){
      p.fillStyle='#9d733d16';p.fillRect(randomH(i+62)*w,randomH(i+700)*h,3+randomH(i+6)*6,1);
    }
    p.restore();
  };
  function seal(p,words2,x,y,r,t){
    p.save();p.translate(x,y);p.rotate(-.12);
    const k=softMotion?1:1+Math.max(0,1-t*6)**2*.52;
    p.scale(k,k);
    p.fillStyle='#982f22';p.fillRect(-r,-r,r*2,r*2);
    p.strokeStyle='#ffedcb';p.lineWidth=2;p.strokeRect(-r+4,-r+4,r*2-8,r*2-8);
    words(p,words2,1,0,r*.79,'#fff0cd','center',faceFont);p.restore();
  }
  function celebrate(movie,fallback){
    const p=$('cutIn').getContext('2d'),t=softMotion?1.26:movie.t,info=movie.result;
    const book=!!info.move,packed=info.how==='pack',fresh=info.fresh;
    const reach=t=>1-(1-clamp(t,0,1))**3;
    const u=reach(t/.18);
    p.clearRect(0,0,1440,810);
    p.save();p.globalAlpha=u;p.translate(0,42*(1-u));
    paper(p,133,128,1174,552);
    p.save();p.beginPath();p.rect(146,0,604,665);p.clip();
    const k=reach(t/.38);
    if(book){
      const v=info.move;
      p.save();p.translate(418,400);p.rotate(-.063-.16*(1-k));
      p.shadowColor='#1e0d08b0';p.shadowBlur=32;p.shadowOffsetX=13;p.shadowOffsetY=13;
      journalUI.cover(p,v.cover,-176,-235,352,470);p.shadowColor='transparent';
      p.fillStyle='#f5e7bfe8';p.fillRect(81,-226,72,315);
      for(const [i,ch] of Array.from(v.title).entries())words(p,ch,118,-180+i*53,47,'#322517','center',faceFont);
      p.restore();
    }else if(packed||fallback){
      dish(p,info.food,194+30*k,173,449,451);
    }else{
      const i=info.food%3,f=t<.3?0:t<.81?1:2;
      const pic=info.food<3?images.breakfast:images.supper;
      const hop=Math.sin(clamp(t/.81,0,1)*Math.PI)*8;
      if(info.food===0){
        const x=200-(1-k)*40;
        p.save();p.shadowColor='#54250d56';p.shadowOffsetX=6;p.shadowOffsetY=12;p.shadowBlur=16;
        laneArt.bowl(p,f,x,110+hop,472,472);
        p.restore();
      }
      else p.drawImage(pic,418*f+3,418*i+5,411,407,150-(1-k)*40,83+hop,582,582);
    }
    p.restore();
    const left=787;
    words(p,book?'翻 页 漫 画 屋':info.how==='bag'?'随 身　·　行 囊':info.food<3?'过 早 街　·　周 记':'司 门 口　·　桂 嫂',left,232,26,'#84542f','left');
    stroke(p,[[left,269],[1215,269]],2,'#9a693b93');
    const name=book?info.move.name:menuFood[info.food][0];
    words(p,name,left,337,64,'#8d281e','left',faceFont);
    words(p,book?info.move.keys+'　·　已装备':packed?'收入行囊　× '+db.food[info.food]:
      info.recovery||'趁热吃',left,417,35,'#163f39','left');
    const extra=book?info.plus||'下一场就能用上':fresh?'首尝　'+attrs[info.bonus][0]+' +1':packed?'按 M 到行囊里取用':'这一口，舒坦。';
    words(p,extra,left,481,31,'#523525','left');
    if(t>.56||packed)seal(p,book?'习得':packed?'带走':fresh?'初尝':info.food>=3?'夜宵':'过早',1171,551,47,packed?t:t-.56);
    if(info.markText){
      const [pay,upgrade]=info.markText.replace(/^　／　/,'').split('　升至 ');
      words(p,pay,left,573,23,'#942e1f','left');
      if(upgrade)words(p,'升至 '+upgrade,left,609,24,'#942e1f','left');
    }
    p.restore();
  }

  const pending=new Map();
  const sheets=i=>i===0?[]:i<3?['breakfast']:['supper'];
  function load(key){
    if(images[key])return Promise.resolve(true);
    if(!pending.has(key)){
      const task=new Promise(resolve=>{
        const im=new Image();
        const done=ok=>{if(ok)images[key]=im;pending.delete(key);resolve(ok)};
        im.onload=()=>done(true);
        im.onerror=()=>done(false);
        im.fetchPriority='low';
        im.src=ASSETS[key];
      });
      pending.set(key,task);
    }
    return pending.get(key);
  }
  function warm(i){if(typeof ASSETS==='undefined'||!ASSETS.breakfast)return;for(const k of sheets(i))load(k)}
  let current=null;
  function finish(){
    if(!current)return;
    cancelAnimationFrame(current.raf);
    clearTimeout(current.timeout);
    current.box.remove();
    current=null;
  }
  function intercept(e){
    if(!current || e.ctrlKey || e.metaKey || e.altKey)return;
    e.stopImmediatePropagation();
    if(e.cancelable)e.preventDefault();
    if(e.repeat || e.type==='keyup')return;
    if(e.type==='click' || ['Escape','Space','KeyK','Enter','KeyJ','KeyE'].includes(e.code))finish();
  }
  for(const type of ['keydown','keyup','click'])window.addEventListener(type,intercept,true);
  function play(info){
    if(typeof ASSETS==='undefined'||!ASSETS.breakfast)return;
    if(current)return;
    const box=document.createElement('div');
    box.id='mealMoment';
    box.setAttribute('role','status');
    box.innerHTML='<canvas width="1440" height="810" id="cutIn" aria-hidden="true"></canvas><span></span><button type="button">轻触跳过　·　Esc</button>';
    const status=box.querySelector('span');
    status.textContent=info.move?'翻页漫画屋 · 习得':menuFood[info.food][0]+'　·　'+(info.how==='pack'?'打包带走':'趁热享用');
    $('stage').append(box);
    const film=current={box,t:0,result:info};
    const keys=info.move||info.how==='pack'?[]:sheets(info.food);
    if(keys.some(k=>!images[k])) status.textContent=info.move?'翻页漫画屋 · 习得':menuFood[info.food][0]+'　·　正在上菜…';
    const waiting=new Promise(resolve=>{film.timeout=setTimeout(()=>resolve([false]),24000)});
    Promise.race([Promise.all(keys.map(load)),waiting]).then(ok=>{
      if(current!==film)return;
      clearTimeout(film.timeout);
      const fallback=ok.includes(false);
      status.hidden=true;
      if(!softMotion)cue23('cloth',.28,1.14);
      const duration=softMotion?.84:info.how==='pack'?.93:1.53;
      function draw(now){
        if(current!==film)return;
        const prev=film.t;
        film.t+=Math.min(.14,Math.max(0,now-(film.last??now))/1000);
        film.last=now;
        if(film.t>=duration){finish();return}
        if(!softMotion && prev<.39 && film.t>=.39 && !info.move && info.how!=='pack'){
          if([2,5].includes(info.food)){
            tone(205,.105,'sine',.058,119);tone(191,.10,'sine',.058,121,.13);
          }else{cue23('cloth',.19,1.46);tone(765,.105,'sine',.025,880,.35)}
        }
        celebrate(film,fallback);
        film.raf=requestAnimationFrame(draw);
      }
      film.timeout=setTimeout(()=>{if(current===film)finish()},10000);
      film.raf=requestAnimationFrame(draw);
    }).catch(err=>{if(current===film)finish();console.error(err)});
  }
  return {warm,play,active:()=>!!current};
})();
