let nowA = 0;
const heldMsA = () => lab.input && !lab.input.used ? Math.max(0,Math.floor(nowA-lab.input.start)) : -1;
pose = function(f) {
  if (f === player && f.stun <= 0 && !f.a) {
    if (lab.grip) return ['boxing',lab.grip.beat>0.042 ? 7 : 13,0.421,0,1];
    if (f.toss > 0) return ['boxing',f.toss>0.08 ? 7 : 4,0.421,0,1];
    if (heldMsA()>=0 && !f.z) return ['motion',heldMsA()<lab.input.limit ? 12 : 13,0.412,0,1];
  }
  return baseA.pose(f);
};
fighterPose=function(f,info) {
  if(f.flight) return flightFigureA2(f);
  if(f.exit21 || f.reacting) return recoilPose21(f,info);
  if(f===player && f.stun<=0 && (lab.grip || (f.toss>0 && !f.a) || f.a?.kind==='grab')) return shouldersA2(f,info);
  return baseA.fighterPose(f,info);
};
function tagA(x,y,text,color=gold,w=102,q=null) {
  x=clamp(x,w/2+6,954-w/2);
  rect(x-w/2,y-13,w,26,'#101d23ed');
  word(x,y,text,14,color,'center');
  if(q!==null) rect(x-w/2,y+11,w*q,2,color);
}
fighter = function(f) {
  const x = proj(f.x,f.y), y = sightY(f.y), h = (actorHeight[f.kind]+f.z)*depth(f.y);
  if (f.embed) return embeddedA2(f);
  if(f.flight&&!f.flight.free) return;
  if (lab.review) {
    if(f.held) return;
    c.save();c.translate(x,y);c.scale(depth(f.y),depth(f.y));
    fighterPose(f,pose(f));
    c.restore();return;
  }
  if (f.held) {
    // The enemy and holding arm share a single local space in clinch23.
    rect(x-23,y-121,46,5,'#2b1721');rect(x-22,y-120,44*f.hp/f.max,3,'#f58762');
    return;
  }
  if (f.a?.move) return rivalA2(f);
  if (f === player) {
    ellipse(x,y-2,33,8,'#19252999');
    ellipse(x,y-2,32,8,'#ffdb85',false,2);
  }
  baseA.fighter(f);
  if (f !== player) return;
  const ms = heldMsA(), g = lab.grip;
  if (g) {
    const surface=wallA(f,vectorA());
    tagA(x,y-h-40,'抓打 '+g.count+'/3    K 摔'+surface,gold,surface?164:130,1-g.age/2.4);
  } else if (ms>=0) {
    const limit=lab.input.limit, charged=ms>=limit, q=clamp((ms-limit)/(1000-limit),0,1);
    const color=charged ? jade : gold;
    const px=x+f.dir*39,py=y-h*0.55;
    c.save();
    c.globalAlpha=0.78;
    pool(px,py,15+24*q,color);
    if(charged) {
      for(let j=0;j<3;j++) {
        const a=ambient*6+j*TAU/3,r=13+q*12;
        slash(px,py,r,a,a+1.5,color,2,1);
      }
    }
    c.restore();
    tagA(x,y-h-26,charged ? (q===1 ? '气满 · 松手发波' : '蓄力 · 松手发波') : '松手抓头',color,136,charged ? q : ms/limit);
  } else if (hasWind(f)) tagA(x,y-h-30,'借风  J / K',jade);
  else if (!f.a && f.stun<=0 && !f.z && !f.toss) {
    c.beginPath(); c.moveTo(x-7,y-h-20);c.lineTo(x+7,y-h-20);c.lineTo(x,y-h-11);c.closePath();
    c.fillStyle=gold;c.fill();c.strokeStyle='#422819';c.lineWidth=1.5;c.stroke();
  }
};
function letteringA(x,y,text,size,color=cream,align='left') {
  c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';
  c.font='bold '+size+'px KaiTi, STKaiti, "Microsoft YaHei", serif';
  c.fillText(text,x,y);
}
function ribbonA(x,y,w,h,flip=false) {
  c.save();c.translate(x,y);if(flip)c.scale(-1,1);
  c.fillStyle='#0a1c24e8';
  c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w-16,h);c.lineTo(0,h);c.closePath();c.fill();
  for(let i=0;i<8;i++)rect(w-i*2-4,i*h/8,i%3===0?12:7,2,'#17252cbb');
  c.restore();
}
hud = function() {
  const p = player;
  c.save();
  if(lab.review) {
    c.save();reviewCamera21();sparks21();debrisA2();c.restore();
    ribbonA(0,20,249,46);letteringA(20,43,'半速近景  ·  '+title21(),19,gold);
    c.restore();return;
  } else debrisA2();
  ribbonA(0,15,328,67);
  rect(0,15,4,67,'#bd4935');
  letteringA(19,38,'沈砚',21,gold);
  const x=75, w=166;
  rect(x,31,w,12,'#51453e');
  rect(x,31,w*p.hp/p.max,12,'#e56f4c');
  rect(x,31,w*p.hp/p.max,2,'#ffc397');
  word(251,37,p.hp+' / '+p.max,12,cream);
  letteringA(32,64,'气',16,'#95e8d8');
  for(let i=0;i<2;i++){
    rect(x+85*i,57,81,9,'#354949');
    rect(x+85*i,57,81*clamp((p.qi-100*i)/100,0,1),9,'#68d3bd');
  }
  word(251,62,lab.infinite ? '无限' : Math.floor(p.qi)+' / 200',12,jade);
  ribbonA(960,15,185,67,true);
  letteringA(938,37,'余敌   '+foes.filter(f=>!f.dying).length+' / '+lab.total,19,cream,'right');
  const cool = n=> n>0 ? n.toFixed(1)+'s' : '就绪';
  word(941,63,'闪 '+cool(p.skill)+'     波 '+cool(p.ranged),13,jade,'right');
  drawSeal();
  if (chainTime>0 && chain>1) {
    ribbonA(0,96,132,44);
    letteringA(23,119,chain,32,gold);
    letteringA(74,120,'连击',17);
  }
  if (lab.state === 'ready') {
    ribbonA(268,476,439,42);
    rect(268,476,4,42,'#e6553b');
    letteringA(480,498,lab.spot==='back'?'轻按 L 抓头  ·  W + K 入墙  ·  靠近按 J':'轻按 L 抓头  ·  移动或出招即开打',19,gold,'center');
  }
  if (lab.state==='paused') {
    rect(0,0,960,540,'#06182226');
    ribbonA(330,96,312,43);
    letteringA(480,119,'暂歇  ·  按 Esc 或点画面继续',19,gold,'center');
  }
  if (['won','lost'].includes(lab.state)) {
    rect(0,0,960,540,'#0618229e');
    letteringA(480,224,lab.state==='won'?'街 头 告 捷':'再 练 一 回',48,gold,'center');
    line(362,263,598,263,'#edc98588',1);
    letteringA(480,297,'按 R 或点画面再来一局',19,cream,'center');
  }
  c.restore();
};
