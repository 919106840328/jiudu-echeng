// Separate silhouettes and arcs for each strike, oriented in the committed direction.
function staffA2(f,a,u) {
  const size=sizeA2(f), wind=a.t/a.wind, edge=a.t-a.wind;
  const thrust=a.id==='point', overhead=a.id==='cleave';
  if(edge>0.21) {
    stamp('duel',4,size,1,7);return;
  }
  if(wind<0.24) {stamp('masks',4,size,1,7);return;}
  if(wind<0.61 && !overhead) {stamp('duel',4,size,1,7);return;}
  const strike=easeA2((edge+0.12)/0.16);
  const raise=easeA2((wind-0.24)/0.36);
  // Cut away the extended forearm and articulate the staff at the forward wrist.
  c.save();
  pathA2([-125,-160,22,-160,22,-84,10,-79,9,-61,78,-59,78,15,-125,15]);
  c.clip();stamp('masks',6,size,1,7);c.restore();
  const shoulder=[6,-71];
  const wristX=overhead?mix(7,44,strike):thrust?mix(16,54,strike):mix(7,46,strike);
  const wristY=overhead?mix(-71-34*raise,-48,strike):thrust?mix(-64,-72,strike):mix(-84,-62,strike);
  const elbowX=mix(shoulder[0],wristX,0.5)-(1-strike)*16;
  const elbowY=mix(shoulder[1],wristY,0.5)+(overhead?-2:10)*(1-strike);
  limbA2(...shoulder,elbowX,elbowY,14,'#b27459','#f6c295');
  limbA2(elbowX,elbowY,wristX,wristY,10,'#8f7976','#dfcbb5');
  for(let i=1;i<5;i++){
    const x=mix(elbowX,wristX,i/5),y=mix(elbowY,wristY,i/5);
    line(x-2,y-4,x,y+4,'#e1c4a4',1.45);
  }
  const theta=overhead?mix(-2.74,0.87,strike):thrust?mix(-0.15,0,strike):mix(-2.77,0.19,strike);
  const reach=overhead?63:thrust?66:63;
  c.save();c.translate(wristX,wristY);
  if (!overhead && !thrust) c.scale(1,0.48);
  c.rotate(theta);
  limbA2(-11,0,reach,0,6,'#744127','#e5b065');
  line(reach-5,-3,reach-5,3,'#f3c276',3);
  c.restore();
  ellipse(wristX,wristY,6.6,6.4,'#361c20');ellipse(wristX,wristY,5,5,'#dc9d70');
  if(edge> -0.07 && edge<0.18) {
    c.globalAlpha=clamp(1-u,0,1);
    if(thrust) {
      poly([28,-80,133,-73,34,-74],'#ffda8cdd');line(45,-66,120,-69,'#fff3c8',2);
    } else {
      const t=overhead?theta:theta+0.22,ratio=overhead?0.93:0.36;
      ribbon(11,-65,104,t,1.9,13,ratio,'#ffaa57dc');
      ribbon(11,-65,111,t,1.41,4,ratio,'#fff3bb');
    }
  }
}
function paperA2(f,a,u) {
  const size=sizeA2(f), edge=a.t-a.wind;
  if (a.id==='knee') {
    const lift=phaseA2(edge,-0.21,0.20);
    const z=4*lift*(1-lift)*30;
    c.translate(0,-z);
    if(edge< -0.21 || edge>0.20) stamp('duel',0,size,1,7);
    else {
      stamp('duel',1,size,1,7);
      if(edge> -0.08 && edge<0.14)
        ribbon(1,-25,50,0.19-u,1.1,7,0.78,'#ffe6b4',-1);
    }
    return;
  }
  if(edge< -0.12) {
    stamp(a.beat?'masks':'duel',a.beat?1:0,size,1,7);
  } else if (edge< -0.05) stamp('masks',1,size,1,7);
  else if (edge<0.15) {
    if(a.beat) {
      c.translate(4,-3);
      c.rotate(0.10);
    }
    stamp('masks',2,size,1,7);
    const y=a.beat?-62:-75;
    poly([24,y-5,77-u*8,y-1,39,y+1],'#ffda9d');
    line(32,y+4,62,y+2,'#fff8df',1.5);
  } else stamp('masks',0,size,1,7);
}
function craneA2(f,a,u) {
  const edge=a.t-a.wind, size=sizeA2(f);
  if(a.id==='rush') {
    if(edge< -0.21) stamp('duel',8,size,1,7);
    else if(edge< -0.07) stamp('duel',9,size,1,7);
    else if(edge<0.18) {
      stamp('masks',10,size,1,7);
      const x=44+u*24;
      pool(x,-72,23,'#80e5eb');
      poly([-32,-68,x+18,-74,x,-67],'#b6fffaeb');
      line(-33,-56,47,-63,'#7ad7d6',2);
    } else stamp('duel',8,size,1,7);
    return;
  }
  if(edge< -0.22 || edge>0.25) {stamp('duel',8,size,1,7);return;}
  const kick=phaseA2(edge,-0.22,0.25);
  const turn=-Math.PI+TAU*kick;
  const forward=Math.cos(turn), opening=0.5+0.5*forward;
  const vx=78*forward;
  c.translate(0,-Math.sin(Math.PI*kick)*11);
  // The head and sleeves turn over the supporting foot. The other leg extends
  // through a horizontal arc like the player's 回潮旋腿.
  c.save();
  c.beginPath();c.rect(-90,-144,180,107);c.clip();
  stamp('masks',kick<0.31?9:10,size,kick<0.72?1:-1,6);
  c.restore();
  limbA2(-4,-42,-13,-23,14,'#1c5162','#358987');
  limbA2(-13,-23,-10,-6,9,'#35424a','#7f8985');
  limbA2(-10,-5,0,-4,7,'#242432','#838685');
  const ky=-38-opening*20, ty=ky-7-10*Math.sin(turn);
  limbA2(2,-42,vx*0.53,ky,15,'#164358','#39838b');
  limbA2(vx*0.53,ky,vx,ty,10,'#303a4f','#697879');
  limbA2(vx,ty,vx+8*sign(vx),ty-5,9,'#191a28','#a69b85');
  line(vx*0.53,ky-4,vx*0.53+3,ky+5,'#d7ad6c',2);
  ribbon(0,-56,93,turn,2.1,12,0.32,'#55daceb0');
  ribbon(0,-56,96,turn,1.5,4,0.32,'#e2fff9');
}
function rivalA2(f) {
  const a=f.a,m=a.move,s=depth(f.y),edge=a.t-a.wind;
  c.save();c.translate(proj(f.x,f.y),sightY(f.y));c.scale(a.dir,1);
  if(edge<0) {
    const progress=clamp(a.t/a.wind,0,1), left=m.around?-m.reach:0;
    const right=m.reach+a.step-stepDistanceA2(a,a.t);
    const caution=edge>=-windWindow?'#fff5b2':'#ffa56f';
    ellipse((right+left)/2,-2,(right-left)/2,m.lane*0.66,'#ce382c57');
    line(left,-2,mix(left,right,progress),-2,caution,2);
    line(right,-6,right,2,caution,2);
  }
  c.save(); c.scale(s,s);
  const u=phaseA2(edge,0,0.21);
  if(f.kind==='paper')paperA2(f,a,u);
  if(f.kind==='stick')staffA2(f,a,u);
  if(f.kind==='shade')craneA2(f,a,u);
  c.restore();
  c.scale(a.dir,1);
  const y=-actorHeight[f.kind]*s-17-(a.id==='cleave'?30:0);
  rect(-24,y,48,5,'#25151a');rect(-23,y+1,46*f.hp/f.max,3,'#ff8366');
  if(edge<0 && !a.read) {
    const imminent=edge>=-windWindow;
    const label=a.beat?'追拳':m.name;
    const w=label.length*14+18;
    rect(-w/2,y-26,w,22,imminent?'#993720f5':'#261c22e3');
    word(0,y-15,label,13,imminent?'#fff6b8':'#ffb48e','center');
    if(imminent) {
      const x= a.dir*30;
      line(x-9,-72,x+9,-72,'#fff8cb',2.4);line(x,-81,x,-63,'#fff8cb',2.4);
    }
  }
  c.restore();
}
