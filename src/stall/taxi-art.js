// 7.1A. Reuse the street atlas for the cab, opening door and its passenger.
// All marks run on the car's simulation clock, including the ink wash.
const taxiArt71=(()=>{
  function path(points){
    c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.closePath();
  }
  function shape(pts,fill,outline='#251f2b',width=1){
    path(pts);c.fillStyle=fill;c.fill();
    if(outline){c.strokeStyle=outline;c.lineWidth=width;c.stroke()}
  }
  function glow(x,y,w,h,tint){
    c.save();c.translate(x,y);c.scale(w,h);
    const grad=c.createRadialGradient(0,0,.03,0,0,1);
    grad.addColorStop(0,tint);grad.addColorStop(1,tint.slice(0,7)+'00');
    ellipse(0,0,1,1,grad);c.restore();
  }
  const glass=[-35,-42,-19,-62,0,-62,0,-42];
  const door=[-37,-10,-37,-41,-20,-64,3,-64,3,-10];
  function windowSeat(v,occupied){
    c.save();path(glass);c.clip();
    const shade=c.createLinearGradient(-18,-62,-18,-41);
    shade.addColorStop(0,'#506c97');shade.addColorStop(.52,'#304467');shade.addColorStop(.53,'#242c49');
    shade.addColorStop(1,'#141829');
    rect(-37,-64,39,24,shade);
    shape([-12,-41,-7,-57,-4,-59,0,-57,0,-41],'#546186','#191b31');
    line(-6,-56,-10,-42,'#8192ab',1.25);
    line(-30,-48,-22,-41,'#141528',2.2);
    if(occupied){
      c.save();c.translate(-10,-62);
      if(v.damage71&&!softMotion)c.rotate(-.27*Math.exp(-8*(v.t-v.bumpedAt)));
      c.scale(-.187,.187);
      c.drawImage(images.walkers,120,721,155,155,-68,0,155,155);c.restore();
      shape([-11,-44,-16,-46,-22,-45,-26,-49,-29,-48,-24,-42,-15,-40],'#be7750','#322338',.66);
      line(-26,-48,-24,-45,'#ffd9a3',1.1);
      shape([-7,-50,-11,-49,-17,-46,-16,-41,-6,-41],'#d0bc9d','#312433',.75);
      line(-12,-47,-15,-45,'#ffefd2',1.05);
    }
    shape([-34,-44,-22,-64,-11,-64,-25,-43],'#c1ecff23',null);
    line(-23,-58,-31,-48,'#bdd4e689',.9);
    c.restore();
  }
  function open(v,q){
    if(q<=0)return;
    shape(door,'#182032');
    shape([-34,-42,-19,-61,-2,-61,-2,-42],'#38475f','#131623',1.8);
    shape([-23,-32,-14,-52,-8,-57,-1,-56,-2,-23,-28,-23],'#2e344b','#161926');
    line(-5,-52,-11,-33,'#626984',2);line(-16,-35,-5,-34,'#454e67',1);
    shape([-34,-21,-29,-29,-8,-29,0,-24,-2,-18,-32,-18],'#3e4253');
    line(-27,-28,-10,-28,'#62647b',1.1);
    line(-34,-15,0,-15,'#413e46',1.5);
    line(-36,-12,1,-12,'#706159',2);
    c.save();c.translate(-37,-11);c.transform(1-.68*q,.29*q,0,1,0,0);
    c.translate(37,11);path(door);c.clip();
    stamp('traffic',v.type,v.w/551,-1,5);
    windowSeat(v,false);
    line(2,-63,2,-9,'#171c2a',3);line(.1,-63,.1,-11,'#ebcf9b',1.3);
    c.restore();
  }
  function buckle(v,stalled,t){
    const tilt=stalled?easeA2(t/.21):0;
    c.save();c.translate(-43,-45);c.rotate(tilt*.56);
    const hood=c.createLinearGradient(-14,-7,-12,7);
    hood.addColorStop(0,'#bfce76');hood.addColorStop(.43,'#799a4a');
    hood.addColorStop(.57,'#37542b');hood.addColorStop(1,'#202a23');
    shape([0,2,-11,-4,-20,1,-29,-3,-41,5,-42,10,-24,5,-12,9,0,6],hood);
    line(-41,5,-29,-3,'#fbebae',1.4);line(-29,-3,-20,1,'#d0d48b',1.1);
    line(-19,2,-12,7,'#20252a',1.5);line(-18,1,-11,-3,'#dee3a2',1);
    shape([-14,1,-11,-2,-3,1,-12,0],'#e8e4a0',null);c.restore();
    if(!stalled)return;
    shape([-86,-37,-76,-40,-71,-34,-78,-25,-86,-27],'#322d30');
    line(-82,-35,-77,-30,'#beb5a3',1);
    shape([-80,-42,-68,-45,-46,-45,-53,-40,-74,-39],'#21202a');
    for(let i=0;i<7;i++){
      const x=-96+i*5,y=2+i%2*4;
      shape([x,y,x+2,y-2,x+4,y+1],i%2?'#918376':'#ede7c8','#474044',.5);
    }
    for(const [x,y] of [[-36,-59],[-44,-48],[-31,-58],[-46,-44],[-37,-48]]){
      const u=mix(x,-40,.5)+.9,w=mix(y,-52,.5);
      line(-40,-52,u,w,'#cfdeeca6',.72);line(u,w,x,y,'#b0c9dba3',.57);
    }
  }
  function body(v){
    const stalled=v.brake==='disabled',t=stalled?v.t-v.disabledAt:0;
    c.save();c.lineJoin='round';
    windowSeat(v,!stalled||t<.12);
    if(v.damage71)buckle(v,stalled,t);
    if(stalled){
      open(v,easeA2((t-.05)/.29)*(1-easeA2((t-.93)/.35)));
      if(Math.sin(t*10)>0){
        for(const x of [-84,82]){
          glow(x,-30,18,14,'#ff9821b0');rect(x-3,-32,7,4,'#ffca65');
        }
      }
    }
    c.restore();
  }

  // Two dry brush stamps, built once. Broken edges and thin pale streaks
  // follow the same spiral in both the radiator steam and the sooty plume.
  const brushes=[];
  function brush(pale){
    const tile=document.createElement('canvas');tile.width=tile.height=160;
    const g=tile.getContext('2d');g.translate(80,80);
    const palette=pale?['#c4b998','#fcebd0','#fef6e8','#abaca6']:['#211e2c','#433237','#674537','#272230'];
    for(let i=0;i<84;i++){
      const a=i*2.39,r=5+Math.sqrt(i/84)*44;
      const x=Math.cos(a)*r,y=Math.sin(a)*r;
      g.beginPath();g.moveTo(x,y);
      const size=30-r*.38+6*Math.cos(i);
      for(let j=0;j<=16;j++){
        const w=j*TAU/16,d=size*(.87+.13*Math.cos(j*11+i*17));
        g.lineTo(x+d*Math.cos(w),y+d*Math.sin(w));
      }
      g.fillStyle=palette[i%4];g.globalAlpha=(1-i/96)*.51;g.fill();
      g.beginPath();g.arc(x,y,size*.89,a,a+1.9);g.strokeStyle=palette[(i+2)%4];
      g.lineWidth=i%3?.8:2;g.stroke();
    }
    return tile;
  }
  function wash(x,y,r,angle,alpha,pale){
    const pic=brushes[+pale]??=brush(pale);
    c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha*=alpha;
    c.drawImage(pic,-r,-r,r*2,r*2);c.restore();
  }
  // The driver, wheel and taxi lamp share a small set of short-lived marks.
  // Store their street positions, not their screen positions or actor offsets.
  function splash(v,x,y,power){
    (v.ripples71??=[]).push({x,y,power,at:v.t});
  }
  function spray(v){
    if(softMotion)return;
    for(const p of v.ripples71){
      const age=v.t-p.at;
      if(age>.32)continue;
      c.save();c.translate(proj(p.x,p.y),sightY(p.y));c.scale(p.power,p.power);
      c.lineCap='round';
      for(let i=0;i<8;i++){
        const q=age/(.14+(i*7%11)*.016);
        if(q>=1)continue;
        const d=i%4?-1:1,span=9+(i*13)%22,h=3+(i*17)%10;
        const x=d*(3+span*q),y=-4*h*q*(1-q);
        c.globalAlpha=.89*(1-q*q);
        line(x,y,x+d*(2.1-q),y+(2*q-1)*3,'#b3c5cd',1.45);
        ellipse(x,y,.99,.85,'#fff4cf');
      }
      c.restore();
    }
  }
  function wetRoad(v,duration){
    for(const p of v.ripples71||[]){
      const q=clamp((v.t-p.at)/.46,0,1);
      const r=p.power*(7+22*(1-(1-q)**2));
      c.save();c.translate(proj(p.x,p.y),sightY(p.y));c.globalAlpha=(1-q)**2;
      ellipse(0,0,r,r*.21,'#c4e3ec42');
      for(let i=0;i<3;i++){
        c.beginPath();c.ellipse(0,0,r,r*.21,0,i*2.08,i*2.08+1.62);
        c.strokeStyle=i===1?'#fff5ce':'#c6e2ec';c.lineWidth=1.1;c.stroke();
      }
      c.restore();
    }
    const hot=v.phase71==='burn',ash=v.phase71==='wreck';
    if(!hot&&!ash)return;
    const age=v.t-(hot?v.fireAt:v.blastAt);
    if(ash&&age>=8)return;
    const flash=ash?1-easeA2(age/.97):0;
    const glowLevel=hot ? .38+.48*clamp(age/duration,0,1) : .31*(1-easeA2(age/8))+.69*flash;
    const x=v.x+v.d*(65-20*flash);
    c.save();c.globalAlpha=glowLevel*(softMotion?.58:1);
    glow(proj(x,v.y+22),sightY(v.y+22),62+101*flash,30+26*flash,'#ff872db0');
    // Break the reflected column along individual paving stones.
    const wave=softMotion?0:age*8,spread=1+1.65*flash;
    for(let i=0;i<31;i++){
      const dy=11+(i*19)%39,w=(2+i*11%13)*spread;
      const u=x+spread*(Math.cos(i*13.2)*24+2*Math.sin(wave+i));
      const X=proj(u,v.y+dy),Y=sightY(v.y+dy);
      const hue=i%4===0?'#ffe9a4c9':i%3===0?'#ff8b316d':'#ffb644a3';
      line(X-w*.47,Y,X+w*.53,Y-.36,hue,.63+.6*(1+Math.cos(wave+i)));
    }
    c.restore();
  }
  function warning(p,v){
    const x=proj(p.x,p.y),y=sightY(p.y);
    const pulse=softMotion ? .5 : .5+.5*Math.sin((v.t-v.fireAt)*17);
    c.save();c.globalAlpha=.68+.29*pulse;
    glow(x,y,39,11,'#ff6c22ec');
    c.beginPath();c.ellipse(x,y,28,6.8,0,.29,Math.PI-.29);
    c.strokeStyle='#ffcb6e';c.lineWidth=1.65;c.stroke();c.restore();
  }
  function halo(v,rx,ry,q){
    const pulse=.5+.5*Math.sin(16*q+q*q*14);
    // Sample the danger ellipse in street coordinates before applying
    // perspective, so the far and near edges both match the actor's feet.
    function arc(a,span,count,inset){
      c.beginPath();
      for(let j=0;j<=count;j++){
        const w=a+span*j/count,y=v.y+Math.sin(w)*(ry-inset);
        c.lineTo(proj(v.x+44*v.d+Math.cos(w)*(rx-inset),y),sightY(y));
      }
    }
    c.save();arc(0,TAU,92,0);c.closePath();
    c.fillStyle='#ec531a26';c.fill();
    c.strokeStyle='#962f19cc';c.lineWidth=3;c.stroke();
    c.strokeStyle='#ff9b46da';c.lineWidth=1.3;c.stroke();
    for(let i=0;i<19;i++){
      const a=i*TAU/19-Math.PI/2;
      arc(a,.18+pulse*.11,5,2);
      c.strokeStyle=i/19<q?'#fff0aa':'#ef602685';c.lineWidth=i/19<q?2.4:1.6;c.stroke();
    }
    c.restore();
  }
  function fire(age,q){
    glow(-17,-53,93+q*38,72+q*36,'#ff7b239e');
    for(let i=0;i<4;i++){
      const wave=Math.sin(age*12+i*4),k=(i+Math.floor(age*8))%2;
      const h=(46+q*61)*(1+.17*wave)*(i===0||i===3?.67:1);
      c.save();c.translate(-41+i*17,-35);c.scale(i%2?-1:1,1);
      celFx(k,0,-h*.43,h*.77,h,wave*.18,.95);c.restore();
    }
  }
  function blast(t,rx,ry){
    const burst=easeA2(t/.21),fade=1-easeA2((t-.28)/.61);
    const size=.41+.59*burst;
    if(t<.42){
      const edge=1-(1-clamp(t/.37,0,1))**3;
      c.save();c.globalAlpha*=1-easeA2((t-.12)/.3);
      ellipse(0,0,rx*edge,ry*edge,'#fff2b0da',false,4*(1-edge)+1.2);
      celFx(3,0,-7,rx*2*edge,ry*2*edge,0,.92);c.restore();
    }
    glow(0,-62,179*size,133*size,'#f975236e');
    for(let i=0;i<(softMotion?3:8);i++){
      const a=i*2.39,d=(57+i*6)*burst;
      wash(Math.cos(a)*d,-56+Math.sin(a)*d*.61-t*72,(43+t*39),a+t,.91*fade,false);
    }
    celFx(4,0,-62,216*size,151*size,-.31,fade*.9);
    celFx(5,0,-103*size,282*size,225*size,-.06,fade);
    if(!softMotion)celFx(2,-16,-69,233*size,126*size,-.09,fade*.81);
    if(t<.17&&!softMotion)glow(0,-48,150,108,'#fff7c0c5');
    for(let i=0;i<(softMotion?6:23);i++){
      const speed=Math.cos(i*2.39)*(84+(i*113)%219),lift=40+(i*83)%282;
      const x=12*Math.sin(i*53)+t*speed,y=-43-lift*t+418*t*t;
      if(y>4)continue;
      c.save();c.translate(x,y);c.rotate(i*19+t*(7+i*.62));
      const k=.23+(i%6)*.156;c.scale(k,k);
      shape([-4,-2,3,-1,6,2,-2,1],i%3?'#413036':'#a99858','#201e29',.7);
      line(-4,-2,3,-1,'#ffbf57',1);c.restore();
    }
  }
  function heat(v,rx,ry,warning){
    const hot=v.phase71==='burn',ash=v.phase71==='wreck';
    const age=ash?v.t-v.blastAt:hot?v.t-v.fireAt:v.t-v.disabledAt;
    const q=clamp(age/warning,0,1);
    if(ash&&age>=15)return;
    c.save();c.translate(proj(v.x+44*v.d,v.y),sightY(v.y));c.scale(-v.d,1);
    // Ease back only when the smoke would overlap a fighter's face.
    const bursting=ash&&age<.93;
    const center=v.x+v.d*(bursting?44:62);
    const overlap=easeA2((v.y-29-player.y)/18)*
      easeA2(((bursting?126:63)-abs(player.x-center))/(bursting?61:38));
    c.globalAlpha*=1-.48*overlap;
    if(hot||ash&&age<1)glow(0,-2,151,35,'#ff90275e');
    const opacity=ash ? .6*(1-easeA2((age-4)/11)) : .83;
    for(let i=0;i<(softMotion?5:12);i++){
      const p=(age*.53+i*.237)%1;
      if(!hot&&!ash&&p>age*.53)continue;
      const r=12+p*(hot||ash?50:29);
      const dx=-18+Math.sin(i*31+p*3)*r*.58+p*47;
      wash(dx,(ash?-21:-46)-p*(hot?139:111),r,i*17+p,(1-p)*opacity,!hot&&!ash);
    }
    if(hot)fire(age,q);
    if(bursting)blast(age,rx,ry);
    if(hot||ash&&age<1.6){
      for(let i=0;i<(softMotion?5:21);i++){
        const u=(age*.97+i*.317)%1,x=-19+Math.sin(i*29+u*2)*(22+u*61),y=-43-u*153;
        line(x,y,x+2,y-3-i%4,i%2?'#ffe6a2':'#ff793b',1.45*(1-u)+.36);
      }
    }
    c.restore();
  }
  return {body,heat,halo,wash,glow,shape,path,splash,spray,wetRoad,warning};
})();
