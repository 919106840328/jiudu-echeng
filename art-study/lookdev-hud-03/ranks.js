'use strict';
// A single promoted opponent per round. Openings use live combat time, so hit
// stops, menus and the film never subtract from a player's reaction window.
const breakTimeH=1.5;
const groundH=f=>f&&f.hp>0&&!f.dying&&!f.gone&&!f.held&&!f.flight&&!f.embed&&f.z<12&&f.knock<=0;
const openHoldsH=f=>f?.rank==='elite'&&groundH(f)&&live<f.opening;
const rankNameH=f=>f.boss?'守楼鹤影':'铁杆教头';
const closeHoldsH=(p,f)=>abs(f.x-p.x)<=(grappleState.reach??83)&&abs(f.y-p.y)<=30&&(f.x-p.x)*p.dir>=-15;
const pinTargetH=targetA;
targetA=function(embedded=false){
  if(embedded)return pinTargetH(true);
  // Exclude the closed guard *before* selecting the nearest target. A closed
  // elite cannot shield another, valid, grapple target from the player's L.
  const p=player;
  const valid=f=>!f.boss&&rowA2(f)!=null&&groundH(f)&&closeHoldsH(p,f);
  const elite=battleH.leader;
  if(openHoldsH(elite)&&valid(elite))return elite;
  const distance=f=>abs(f.x-p.x)+abs(f.y-p.y);
  return foes.filter(f=>f.rank==='regular'&&valid(f)).sort((a,b)=>distance(a)-distance(b))[0];
};
function failedGripH(fallback){
  const f=targetH();
  if(!f||!groundH(f)||!closeHoldsH(player,f))return fallback;
  if(f.boss)return '首领不可擒　·　可抓小兵撞向她';
  return '架势未破　·　正踢或避开棍招后再抓';
}
function exposeH(f,why){
  if(!groundH(f)||f.rank!=='elite')return;
  const fresh=!openHoldsH(f);
  f.a=null;f.opening=live+breakTimeH;f.exposedBy=why;
  f.cd=Math.max(f.cd,breakTimeH+.26);
  battleH.hintUntil=0;
  if(fresh){
    burst(f.x,f.y-78,'#ffd072',11,114);
    cue23('wood',.36,1.53);
    tone(1160,.16,'sine',.085,524);
  }
}
const catchH=lab.onCatch;
lab.onCatch=function(){
  const f=lab.grip.f;
  if(f.rank==='elite'){f.opening=0;battleH.run.catches++}
  battleH.hintUntil=0;
  catchH();
};
const contactH=hurtF;
hurtF=function(f,dmg,a,force,up,kd,dx){
  const old=f.hp;
  const heavy=f.rank==='elite'&&groundH(f)&&
    (a?.kind==='kick'||a?.heavyA||a?.kind==='hammer'||a?.counter&&a.kind==='jab');
  contactH(f,dmg,a,force,up,kd,dx);
  if(f.hp===old||f.rank!=='elite')return;
  if(!heavy){if(!groundH(f)||kd||up>0)f.opening=0;return;}
  if(!f.hp)return;
  // A grounded guard break arrests the knockback of a normal finisher. This
  // keeps him standing in grab range. Damage and on-hit timing stay intact.
  Object.assign(f,{z:0,vz:0,knock:0,wallKick:false,fallSound:false,vx:f.recoil*46});
  exposeH(f,'重击破势');
};
const thinkRankH=thinkA2;
thinkA2=function(f,p,dt){
  if(f.rank==='elite')return teacher3(f,p,dt);
  return thinkRankH(f,p,dt);
};
const fightAIH=enemy;
enemy=function(f,p,dt){
  if(f.boss&&!f.dying)return guardian3(f,p,dt);
  return fightAIH(f,p,dt);
};
function rankNoteH(f){
  if(f.dying)return '已击破';
  if(f.held)return '被擒';
  if(f.flight)return '摔出';
  if(f.embed)return '嵌墙 · 可补击';
  if(openHoldsH(f))return f.exposedBy.slice(0,2)+' · 可擒';
  if(!f.boss&&(f.z>2||f.knock>0))return f.z>2?'浮空':'倒地';
  if(!f.boss&&f.stun>0)return '受击';
  const a=f.a;
  if(a?.form3)return a.id==='wheel'&&a.beat?'回身上扫':a.move.name;
  if(f.recover3>live)return '收势';
  if(a&&!a.did)return f.boss?(a.fan?'鹤羽三叠':a.ring?'震地':'探掌'):a.move.name;
  return f.boss?'不可擒拿':'架势稳固';
}
