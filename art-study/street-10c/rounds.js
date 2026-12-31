  // The same opponents and camera are used for both sides of a comparison.
  function muster(){
    const seats=[null,[['boxer',600,424]],[['boxer',604,424],['pole',730,366]],
      [['boxer',811,421],['pole',212,370]]][round];
    queued=seats.map(([role,x,y],i)=>{
      const [kind,hp]=roster[role];
      return Object.assign(actor(x,y,kind),{role10:role,dir:sign(player.x-x)||-1,
        max:hp,hp,cd:.26+.13*i,streetTier:0,enter10:i,walk:i*.8,retry71:Infinity});
    });
  }
  function reset(i=round){
    prepare(1,0,false,i);
    nextCar=nextSpawn=Infinity;
  }
  function after(dt){
    if(!playable()||!player.hp)return;
    cool=Math.max(0,cool-dt);
    if(stage==='fight'&&!foes.some(active)){
      stage='between';rest=2;nextCar=Infinity;until=0;
      cue23('wood',.26,1.42);
    }else if(stage==='between'){
      rest=Math.max(0,rest-dt);
      if(!rest&&!player.toss&&!flask.drinking){
        if(round===3||!auto)stage='done';
        else {reset(round+1);challenge()}
      }
    }else if(stage==='wait'&&cool<=0&&steady()&&player.walking&&
        queued.some(f=>abs(f.x-player.x)<128&&abs(f.y-player.y)<47))challenge();
  }
  function close(){
    if(!player.hp)return reset();
    resume();tools();accum=0;
  }
  function book(lost=false){
    panel='gourdBook';
    const cards=[1,2,3].map(i=>btn('<canvas class="ydScene" width="408" height="110"></canvas><b>〇'+'一二三'[i-1]+'　'+forge.names[i]+'</b>',
      'yard'+i,'ydStage'+(round===i?' selected':''))).join('');
    const hand=['寸劲　L 抓住，方向加 K 摔出。','飞燕　J J K 挑起，再按 J 追空。','回澜　长按 L 松开发波，命中接 J。'][form];
    show('menu','yardPage','<section class="ydSheet"><header><span>拳过九渡　／　过早街</span><em>试　映</em></header>'+
      '<h1>'+(lost?'再来一手？':'一场好架')+'</h1><p>'+forge.descriptions[round]+'</p>'+
      '<div class="ydStages">'+cards+'</div><div class="ydBody">'+
      '<p><b>WASD</b>　双按急跑　<b>J / K</b>　拳腿　<b>L</b>　抓人或拿物　<b>L＋空格</b>　闪身</p>'+
      '<p><b>I</b>　饮酒　<b>H</b>　'+hand+'　<b>L＋K</b>　绝学</p>'+
      '<p><b>B</b>　切换拳脚与敌人打法，重置本阵　<b>N</b>　切换新增拟音　<b>F</b>　慢放</p></div>'+
      '<footer>'+btn(lost?'重试本阵　R':'回到街上　E','yardClose','ydBack')+
      btn('对照　'+(forge.modern()?'新版':'原版'),'yardCompare')+
      btn('心法　'+talentNames[form],'yardForm')+
      btn('连续三阵　'+(auto?'开':'关'),'yardAuto')+btn('重来　R','yardReset')+
      btn('拟音　'+(!forge.modern()?'原版':forge.layer()?'加强':'原声'),'yardFoley')+
      btn('慢放　'+(slow?'开':'关'),'yardSlow')+btn('声音　'+(sound?'开':'关'),'yardSound')+'</footer>'+
      '<div class="ydEnd">1 — 3　选阵　·　V　伤害数字 '+(forge.digits()?'开':'关')+'　·　每阵重置　·　不写存档</div></section>');
    document.querySelectorAll('.ydScene').forEach((cv,i)=>forge.card(cv,i+1));
  }
  function action(v){
    if(!v.startsWith('yard'))return false;
    if(v==='yardBook')book();
    else if(v==='yardClose')close();
    else if(/^yard[123]$/.test(v))reset(+v.slice(-1));
    else if(v==='yardCompare'){forge.toggle();reset()}
    else if(v==='yardReset')reset();
    else {
      if(v==='yardForm'){
        if(player.hp>0&&!steady()&&stage==='fight'){
          if(panel==='gourdBook')document.querySelector('.ydSheet p').textContent='收势后再换心法。';
          else say('收势后再换心法',.95);
          return true;
        }
        form=(form+1)%3;schoolEquip(form);native94.sync();until=0;
      }else if(v==='yardFoley'){
        if(forge.modern())forge.sound();
        say(!forge.modern()?'原版拟音':forge.layer()?'加强拟音':'原版拟音',.95);
      }else if(v==='yardSlow'){slow=!slow;say(slow?'慢放　× 0.4':'常速',.95)}
      else if(v==='yardAuto')auto=!auto;
      else if(v==='yardSound'){sound=!sound;volume23();if(!sound)quiet23();else wake()}
      if(mode==='menu')book(!player.hp);
    }
    return true;
  }
  function readyKey(k){
    const attack=k==='KeyJ'||k==='KeyK';
    const go=k==='KeyE'||k==='Enter';
    if((stage==='between'||stage==='done')&&(go||attack)){
      if(stage==='done'||go){reset(round%3+1);challenge()}
      return true;
    }
    if(k==='KeyI'){wake();flask.use();return true}
    if(flask.drinking&&['KeyL','KeyK','KeyJ','Space'].includes(k))return true;
    if(stage==='wait'&&(go||attack)){
      const dir=player.dir,carry=streetStall.state?.carry;
      wake();challenge();
      if(carry)player.dir=dir;
      return go;
    }
    return go;
  }
  function input(k){
    if(!webReady||!controls())return false;
    const menu=mode==='menu'&&panel==='gourdBook';
    if(!menu&&mode!=='play')return false;
    if(/^Digit[123]$/.test(k)){wake();reset(Number(k.slice(-1)));return true}
    if(k==='KeyV'){forge.numbers();say(forge.digits()?'伤害数字　开':'伤害数字　关',.95);if(menu)book(!player.hp);return true}
    const hot={KeyR:'Reset',KeyF:'Slow',KeyH:'Form',KeyB:'Compare',KeyN:'Foley'};
    if(hot[k]){wake();return action('yard'+hot[k])}
    if(menu){
      if(k==='Escape'||k==='KeyM'||k==='KeyE'||k==='Enter')close();
      else if(k==='KeyT')action('yardAuto');
      else if(k==='Tab')return false;
      return true;
    }
    if(k==='KeyM'||k==='Escape'){book();return true}
    if(readyKey(k))return true;
    return !['KeyJ','KeyK','KeyL','Space','KeyW','KeyA','KeyS','KeyD'].includes(k);
  }
  function touch(k){return readyKey(k)}
  function district(){return talentNames[form]+' · '+'一二三'[round-1]+' · '+(forge.modern()?'新':'原')+(slow?'  慢':'')}
  function hud(){
    if(!playable())return;
    const s=flask.state();c.save();drinkVessel.hud(c,s);c.restore();
    const el=$('hint');let msg='';
    if(s.blocked>.08)msg=s.reason;
    else if(s.p>=0)msg=slow?['扶腰饮','提膝饮','仰天饮'][s.form]:'';
    else if(gripCue())return;
    else if(live<until)msg=intro;
    else if(stage==='wait')msg=touchHints?'点拳迎战　·　试映册选阵':forge.names[round]+'　　J 迎战　　1 — 3 选阵　　B 新旧对照　　M 拳谱';
    else if(stage==='between')msg=auto&&round!==3?'下一阵　·　'+forge.names[round+1]:'收势';
    else if(stage==='done')msg=(round===3?'收拳　　J 从头来':'J 下一阵')+'　　R 重打本阵　　B 新旧对照';
    else if(clock<tipUntil&&tip.length<28)return;
    if(msg!==el.textContent)el.textContent=msg;
  }
