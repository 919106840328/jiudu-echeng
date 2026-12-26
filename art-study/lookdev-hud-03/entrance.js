'use strict';
// A separate clock for the illustrated interlude. No combat time elapses
// behind the painting. All cues are bound to crossings on that clock.
const introLengthH=5.04;
const portionH=(t,a,b)=>easeA2((t-a)/(b-a));
function syncEntranceH(){
  const show=!!battleH.intro&&!clockH.panel;
  $('skip').hidden=!show;
  $('bar').hidden=clockH.panel||show;
  $('pad').hidden=clockH.panel||show||!$('touch').checked;
}
function endEntranceH(skipped=false){
  if(!battleH.intro)return;
  if(skipped)quiet23();
  battleH.intro=null;clockH.last=0;clockH.carry=0;
  syncEntranceH();
}
function runEntranceH(dt){
  const film=battleH.intro;
  const from=film.t;film.t+=dt;
  const cue=t=>from<t&&film.t>=t;
  if(cue(.08))cue23('cloth',.43,.68);
  if(cue(.47))cue23('throw',.27,.77);
  if(cue(1.05)){cue23('slam',.54,.72);cue23('wood',.21,.85)}
  if(cue(3.43))cue23('swing',.44,.78);
  if(cue(3.86))cue23('cloth',.22,.93);
  if(cue(4.44)){cue23('slam',.35,.86);cue23('cloth',.22,1.12)}
  if(film.t>=introLengthH)endEntranceH();
}
function plumeH(x,y,size,rot,alpha){
  c.save();c.translate(x,y);c.rotate(rot);c.scale(size,size);
  c.globalAlpha*=alpha;
  c.beginPath();c.moveTo(-28,5);
  c.quadraticCurveTo(-5,-12,21,0);
  c.quadraticCurveTo(4,10,-16,4);
  c.lineTo(-11,1);c.closePath();c.fillStyle='#ffedc8';c.fill();
  c.beginPath();c.moveTo(-23,4);c.quadraticCurveTo(-2,-3,28,2);
  c.strokeStyle='#c19a5e';c.lineWidth=.85;c.stroke();
  c.restore();
}
// Draw a fall and landing with three of the guardian's original poses.
// The cinematic never mutates the hitbox, position, or enemy cooldowns.
function descendH(f,x,y,s,t){
  const u=clamp((t-3.98)/.46,0,1),after=t-4.44;
  const above=148*(1-u*u),travel=48*(1-u);
  c.save();c.translate(x+travel,y-above);c.scale(s,s);
  const cell=after<0?14:after<.135?13:12;
  fighterPose(f,['duel',cell,actorHeight.crane/292,0,1]);
  c.restore();
  if(after<0)return;
  const phase=clamp(after/.6,0,1);
  c.save();c.translate(x,y);c.globalAlpha=1-phase;
  ellipse(0,0,26+106*Math.sqrt(phase),6+phase*21,'#ffe4a3',false,2.4);
  for(let i=0;i<12;i++){
    const side=i%2?1:-1;
    const v=randomH(i+11);
    plumeH((24+phase*(66+76*v))*side,-6-(.3+v)*97*phase*(1.55-phase),
      .19+v*.28,side*(v+phase*2),.93);
  }
  c.restore();
}
function drawEntranceH(t){
  if(t>4.27)return;
  const still=softMotion;
  const lit=portionH(t,0,.39),out=portionH(t,3.44,4.27);
  c.save();
  if(still)c.globalAlpha=1-out;
  else if(out>0){
    // Dry-brush edge, sliding diagonally off the fight.
    const edge=-244+1420*out;
    c.beginPath();c.moveTo(960,0);c.lineTo(960,540);
    for(let i=72;i>=0;i--)c.lineTo(edge+120-i*2.7+randomH(i)*92,i*7.5);
    c.closePath();c.clip();
  }
  rect(0,0,960,540,'#0a1422');
  c.save();
  c.globalAlpha*=.25+.75*lit;
  const zoom=still?1:1+.055*(1-portionH(t,0,3.75));
  c.translate(670,135);c.scale(zoom,zoom);c.translate(-670,-135);
  c.drawImage(images.craneArt,0,0,960,540);
  c.restore();
  rect(0,0,960,540,gradientH(0,0,0,540,'#050a1740','#1b172600','#09152300','#0a112349'));
  for(let i=0;i<42;i++){
    const u=randomH(i+1),v=randomH(i+34),w=randomH(i+97);
    const drift=still?0:t*(15+w*24);
    const py=(570+550*v-drift)%570;
    c.save();c.globalAlpha*=(.22+w*.52)*lit;
    diamondH((u*1020-drift*.5+1020)%1020-30,py,.7+w*1.9,'#ffde9a');c.restore();
  }
  c.save();c.translate(58,90);
  c.globalAlpha*=portionH(t,.18,.5);
  typeH(3,0,'黄 鹤 楼　·　夜 擂',16,'#f8cb82');
  line(176,0,323,0,gradientH(176,0,323,0,'#f2c07f','#e9c18200'),1);
  diamondH(176,0,5,'#ffda88');
  c.restore();
  for(let i=0;i<4;i++){
    const u=portionH(t,.36+i*.14,.67+i*.14);
    c.save();c.globalAlpha*=u;
    c.translate(91+i*78,157-(i%2)*5+(still?0:(1-u)*18));
    c.rotate([-.085,.02,-.05,-.03][i]);
    c.shadowColor='#080a15';c.shadowBlur=6;c.shadowOffsetY=3;
    typeH(0,0,'守楼鹤影'[i],i===2?89:83,gradientH(0,-38,0,41,'#fff6d5','#ffe6ab','#e9a754'),'center',faceFont,false);
    c.restore();
  }
  const stamp=portionH(t,.95,1.14);
  c.save();c.globalAlpha*=stamp;
  c.translate(395,138);c.rotate(.065);
  const k=still?1:1+(1-stamp)*1.24;c.scale(k,k);
  rect(-14,-24,28,48,'#a32a1e');c.strokeStyle='#f6cc89';c.lineWidth=.85;c.strokeRect(-12,-22,24,44);
  for(let i=0;i<2;i++)typeH(0,-10+i*20,'首领'[i],18,'#fff2be','center');
  c.restore();
  c.save();c.globalAlpha*=portionH(t,1.05,1.51);
  streakH(56,213,284,1,gradientH(55,0,340,0,'#ffd680','#ffd68000'));
  typeH(59,235,'「想上楼，先接我三羽。」',17.5,'#ffebc6');
  c.restore();
  if(!still)for(let i=0;i<8;i++){
    const u=(t-.36-i*.23)/2.02;
    if(u<0||u>1)continue;
    const a=randomH(i+502);
    plumeH(248+i*84-335*u,255+a*204+46*u+23*Math.sin(u*6+i),.35+a*.61,
      u*1.5+Math.sin(7*u+i)*.44-.8,Math.sin(u*Math.PI)*.78);
  }
  c.restore();
}
