'use strict';
// A single fixed-step clock owns both the attack and its warning. Distances
// are ground coordinates. A form never tracks the player after commitment.
const strokes3={
  anvil:{name:'沉山砸',wind:.76,active:.085,recover:.52,reach:91,lane:25,step:27,high:130,hit:15},
  ram:{name:'铁闩破门',wind:.64,active:.10,recover:.46,reach:105,lane:20,step:76,high:65,hit:12},
  wheel:{name:'盘龙双扫',wind:.61,active:.09,recover:.51,reach:102,lane:37,step:13,high:36,hit:9,second:.56},
  skim:{name:'掠江穿云',wind:.73,active:.35,recover:.62,reach:72,lane:27,step:275,high:68,hit:16},
  dive:{name:'鹤落惊汀',wind:1.04,active:.085,recover:.76,reach:84,lane:46,high:44,hit:19},
  rain:{name:'飞羽封江',wind:.96,active:.09,recover:.67,reach:49,lane:34,high:155,hit:14}
};
const safeX3=x=>clamp(x,35,scene.width-35);
const busy3=()=>live<lab.nextTell||foes.filter(g=>g.a&&!g.dying).length>=2;
const high3=a=>a.beat?105:a.move.high;
const aim3=(a,x,y)=>((x-a.mark)/a.move.reach)**2+((y-a.lane)/a.move.lane)**2<=1;
function begin3(f,p,id){
  const m=strokes3[id],d=sign(p.x-f.x)||f.dir;
  const advance=id==='skim'?Math.min(m.step,Math.max(133,abs(f.x-p.x)+52)):
    Math.min(m.step||0,Math.max(0,abs(p.x-f.x)-47));
  const lane=clamp(p.y,scene.min,502);
  const mark=safeX3(p.x);
  const a=f.a={kind:'jab',form3:true,id,move:m,t:0,wind:m.wind,dur:m.wind+(m.second||0)+m.active,
    dir:d,from:f.x,row:f.y,to:safeX3(f.x+d*advance),lane,mark,beat:0,
    did:false,read:false,hit:false,connected:false,sounded:false,previous:f.x};
  if(id==='dive')a.to=safeX3(mark-32*d);
  if(id==='rain')a.marks=[mark-121,mark,mark+121].filter(x=>x>=26&&x<=scene.width-26);
  f.dir=d;f.vx=0;f.walking=false;
  lab.nextTell=live+(f.boss?a.dur+.10:.56);
  cue23(f.boss?'cloth':'wood',.2,f.boss?1.16:.76);
}
function touches3(f,p,a,ahead=false){
  if(p.z>=high3(a))return false;
  const m=a.move;
  if(a.id==='dive')return aim3(a,p.x,p.y);
  if(a.id==='rain')return a.marks.some(x=>((p.x-x)/m.reach)**2+((p.y-a.lane)/m.lane)**2<=1);
  if(abs(p.y-a.row)>m.lane)return false;
  if(a.id==='skim'){
    const left=Math.min(a.previous,f.x),right=Math.max(a.previous,f.x);
    return p.x>=left+(a.dir<0?-m.reach:-12)&&p.x<=right+(a.dir>0?m.reach:12);
  }
  const dx=(p.x-(ahead?a.to:f.x))*a.dir;
  return dx<=(a.beat?m.reach+7:m.reach)&&dx>=(a.beat?-m.reach:-14);
}
const ordinaryWind3=imminentHit;
imminentHit=function(p,f){
  const a=f.a;
  if(!a?.form3)return ordinaryWind3(p,f);
  return !f.boss&&!a.did&&!a.read&&!f.dying&&a.wind>a.t&&a.wind-a.t<=windWindow+1e-8&&touches3(f,p,a,true);
};
function strike3(f,a){
  const smash=a.id==='anvil'||a.id==='dive';
  if(smash){
    const x=f.boss?a.mark:safeX3(f.x+a.dir*76);
    dust(x,f.y,a.dir,'#ffdda0',13);
    effects.push({type:'ring',t:0,life:.25,x,y:f.y,z:4,color:f.boss?'#98efff':'#ffb74e'});
    if(!softMotion)shake=Math.max(shake,3.8);
  }
  cue23(smash?'slam':a.id==='rain'?'throw':'swing',smash?.48:.35,f.boss?1.12:a.beat?1.06:.79);
  if(!f.boss)cue23('wood',.24,a.beat?1.15:.72,.028);
}
function stepForm3(f,p,dt){
  const a=f.a,m=a.move;
  a.t+=dt;
  const elapsed=a.t-a.wind;
  a.previous=f.x;
  if(a.id==='skim'){
    f.x=mix(a.from,a.to,clamp(elapsed/m.active,0,1));
  }else if(a.id==='dive'){
    const q=portionH(a.t,.20,a.wind);
    f.x=mix(a.from,a.to,q);f.y=mix(a.row,a.lane,q);
    const flight=clamp((a.t-.22)/(a.wind-.22),0,1);
    f.z=4*flight*(1-flight)*Math.min(109,Math.max(55,(f.y-262)*.9));f.vz=0;
  }else if(!f.boss){
    f.x=mix(a.from,a.to,portionH(a.t,m.wind-(a.id==='ram'?.18:.12),m.wind));
  }
  if(elapsed>=0){
    if(!a.sounded){strike3(f,a);a.sounded=true}
    if(!a.hit&&!a.read&&elapsed<m.active&&touches3(f,p,a)){
      a.hit=true;
      const hp=p.hp;
      hurtP(m.hit+(a.beat?3:0),f.x,false,f.streetTier);
      if(p.hp<hp){
        a.connected=true;
        cue23(f.boss?'kick':'elbow',.48,f.boss?1.19:.82);
        if(!a.beat&&m.second){p.guard=.43;p.stun=.135;p.vx*=.45}
      }
    }
    if(elapsed+1e-7>=m.active){
      if(m.second&&!a.beat){
        // The returning end has its own warning and can be dodged independently.
        a.beat=1;a.wind=m.wind+m.second;a.read=a.hit=a.sounded=false;
        return;
      }
      f.a=null;f.z=f.vz=0;
      f.coolPose3=a.id;f.recover3=live+m.recover;f.cd=m.recover+.48;
      if(!f.boss&&!a.connected)exposeH(f,a.read?'借风破势':'棍招落空');
    }
  }
}
function moveCloser3(f,p,dt,speed,goal){
  const dx=p.x-f.x,dy=p.y-f.y;
  const x=abs(dx)>goal?sign(dx):abs(dx)<31?-sign(dx):0,y=abs(dy)>7?sign(dy):0;
  f.dir=sign(dx)||f.dir;
  if(x||y){
    f.walking=true;f.walk+=dt*9.5;
    f.x=safeX3(f.x+x*dt*speed);f.y=clamp(f.y+y*speed*dt*.79,scene.min,502);
  }
}
function teacher3(f,p,dt){
  physics(f,dt);f.x=safeX3(f.x);f.y=clamp(f.y,scene.min,502);f.wallKick=false;
  if(f.a)return stepForm3(f,p,dt);
  if(openHoldsH(f)||f.recover3>live)return;
  const id=['anvil','ram','wheel'][f.turn3%3],m=strokes3[id];
  const range=m.reach+m.step-10;
  if(!busy3()&&f.cd<=0&&abs(p.x-f.x)<range&&abs(p.y-f.y)<Math.min(20,m.lane)){
    f.turn3++;begin3(f,p,id);return;
  }
  moveCloser3(f,p,dt,71,range-19);
}
function guardian3(f,p,dt){
  const a=f.a;
  if(a&&!a.form3){
    const did=a.did;
    fightAIH(f,p,dt);
    if(!did&&a.did)cue23(a.ring?'slam':a.fan?'throw':'swing',a.ring?.54:.38,a.fan?1.18:.82);
    if(!f.a){f.cd=.58;f.recover3=live+.14;f.coolPose3=null}
    return;
  }
  // The dive uses its own arc and contact height. Normal physics resumes on landing.
  if(a?.id==='dive'){f.glow-=dt;f.cd-=dt;}
  else physics(f,dt);
  f.x=safeX3(f.x);f.y=clamp(f.y,scene.min,502);
  if(a)return stepForm3(f,p,dt);
  if(f.dying||f.stun>0||f.z>0||f.recover3>live)return;
  const dx=p.x-f.x,dy=p.y-f.y;
  f.dir=sign(dx)||f.dir;
  const low=f.hp<=f.max/2;
  const list=['fan','skim','dive','palm','ring','skim','palm','dive'];
  let id=list[f.turn3%list.length];
  const rain=low&&(!f.red3||f.turn3>=f.nextRain3);
  if(rain)id='rain';
  if(id==='palm'&&abs(dx)>153)id='skim';
  if(id==='ring'&&abs(dx)>183)id='dive';
  if(id==='fan'&&abs(dx)<115)id='ring';
  const aimed=id==='dive'||id==='rain';
  const reach=({fan:455,skim:315,palm:108,ring:142,dive:391,rain:470})[id];
  const width=({fan:43,skim:24,palm:28,ring:49})[id];
  if(f.cd>0||busy3()||abs(dx)>reach||(!aimed&&abs(dy)>width)){
    moveCloser3(f,p,dt,92,Math.min(81,reach-20));return;
  }
  if(rain){f.red3=true;f.nextRain3=f.turn3+3}
  else f.turn3++;
  if(strokes3[id])return begin3(f,p,id);
  const fan=id==='fan',ring=id==='ring',wind=fan?.77:ring?.83:.53;
  f.a={t:0,wind,dur:fan?1.51:wind+.52,long:fan,fan,ring,kind:fan?'feather':ring?'spin':'jab'};
  lab.nextTell=live+.54;
  if(fan)flash(f.x,f.y-171,'鹤羽三叠','#adfff3',15);
}
// Existing projectiles from this isolated fight cannot damage after the
// guardian falls. No scheduled callbacks survive a restart.
const projectiles3=featherStep;
featherStep=function(dt){
  if(battleH.leader?.boss&&(battleH.leader.dying||battleH.leader.gone)){
    effects=effects.filter(e=>e.type!=='feather');return;
  }
  projectiles3(dt);
};
