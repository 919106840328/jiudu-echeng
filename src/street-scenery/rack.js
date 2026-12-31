// The cloth strips follow a loaded rope. Its two tails recoil independently
// when cut, so their hems fall after the knot, not in the same frame.
const streetRack=(()=>{
  const x=665,y=335;
  let time, load, velocity, caught, cut, center, tags;
  const ink='#32252a',flax='#d4ac70',dark='#452f25';
  const cloth=[['shirt',.285,.73,.047],['coat',.27,.64,.066],['pants',.17,.61,.064]];
  function reset(){time=load=velocity=center=0;caught=null;cut=-1;tags=[];}
  reset();
  function catchAt(f){
    caught=f;center=f.x-x;velocity=softMotion?0:455;
    cue23('cloth',.62,.83);tone(178,.13,'triangle',.105,86);
  }
  function release(){caught=null;velocity=-85;cue23('cloth',.3,1.05)}
  function snap(){
    caught=null;cut=time;
    cue23('cloth',.83,1.44);noiseLayer(.112,3450,.165);
    for(let i=0;i<(softMotion?4:12);i++){
      const d=i%2===0?-1:1;
      tags.push({x:center+d*i*3,y:-82+i*2,vx:d*(49+12*i),vy:-184+i*9,spin:d*(6+i),age:0});
    }
  }
  function tick(dt){
    time+=dt;
    velocity+=((caught?43:0)-load)*232*dt;
    velocity*=Math.exp(-8.6*dt);load+=velocity*dt;
    for(const p of tags){
      p.age+=dt;p.x+=p.vx*dt;p.vy+=729*dt;p.y+=p.vy*dt;
      if(p.y>0){p.y=0;p.vy*=-.34;p.vx*=.54;p.spin*=.47;}
    }
    tags=tags.filter(p=>p.age<1.42);
  }
  function stroke(a,b,col,w){line(...a,...b,col,w)}
  function cane(x0,y0,x1,y1,w){
    const l=Math.hypot(x1-x0,y1-y0);
    c.save();c.translate(x0,y0);c.rotate(Math.atan2(x1-x0,y0-y1));
    const g=c.createLinearGradient(-w,0,w,0);
    for(const [t,color] of [[0,'#48302b'],[.12,'#9c6137'],[.23,'#dfaa63'],[.44,'#ab703b'],[.72,'#75432d'],[1,'#392323']])g.addColorStop(t,color);
    c.fillStyle=g;c.fillRect(-w,-l,w*2,l);
    line(w,-1,w,-l,ink+'bb',.85);
    for(let i=0;i<l/2;i++){
      const a=w*(.83*Math.sin(i*6.74+1)),v=-l+((3.781*i)%l);
      line(a,v,a+.28,Math.min(-1,v+2+(i%8)),i%4?'#4c291d57':'#ffe3a881',.33+i%3*.17);
    }
    for(let v=-l+10;v<-1;v+=24+Math.sin(v)*4){
      line(-w-.4,v,w+.55,v+.5,'#472c24',1.54);
      line(-w-.34,v-1,.16*w,v-.59,'#ffd99b',.88);
      line(-w+.2,v-2.5,-w+.4,v-5,'#f0c082',.64);
    }
    ellipse(0,-l,w+.34,1.33,'#dba16b');ellipse(.2,-l,w*.78,.87,'#58402c');
    c.restore();
  }
  function lash(h,seed){
    for(let j=0;j<5;j++){
      const y=h+j*1.22+Math.sin(j*1.33)*.38;
      line(-5,y+.4,5,y-1,dark,1.72);
      line(-4.7,y,4,y-1.3,j%2?'#be8a53':'#a57044',.8);
      line(-4,y,-2,y-.4,'#f8d89b',.47);
    }
    line(-3,h-1,3,h+6,ink,1.7);line(-3,h-1,3,h+6,'#c69a62',.82);
    line(2,h+3,6,h+7,dark,1.16);line(6,h+7,5+seed,h+14,'#93704f',1);
  }
  function post(d,lean){
    const u=d*107;
    shadow(u+2,-1,24,4,.57);
    line(u+1,-2,u+36,-12,'#36273260',2.9);
    c.save();c.translate(u,0);c.rotate(lean*d);
    cane(-12,-4,2,-33,2.1);cane(15,-2,-1,-34,2.44);
    cane(0,-1,d*1.8,-142+(d>0?1:-3),3.48);
    for(const h of [-131,-34])lash(h,d);
    line(-12,-2,13,-2,'#61422d',1.6);
    line(-13,-3,10,-2.6,'#bd8246',.7);
    c.restore();
  }
  const hem=(i,z)=>{
    const f=cut<0?0:cap((time-cut-i*.038)/.64);
    return f*f*(3-2*f)*z;
  };
  const cap=t=>Math.max(0,Math.min(t,1));
  function rope(u,d=u<center?-1:1){
    const t=cap((u-d*107)/(center-d*107));
    const q=cut<0?0:cap((time-cut)/.49);
    const slack=softMotion?0:Math.sin(time*2.1+u*.024)*1.48;
    return [u+d*t*(q*(68-d*center)+Math.sin(q*Math.PI)*10),
       -128+t*(8+load*(1-q)+slack+q*q*85)];
  }
  // Both pegs follow the actual loaded line. Each paper garment pivots
  // about their midpoint. The lower hem follows gravity after a rope break.
  function fabric(u,w,h,index){
    const [id,left,right,pin]=cloth[index],mid=(left+right)*.5;
    const a=rope(u+w*left),b=rope(u+w*right);
    const wind=softMotion?0:Math.sin(2.27*time-index*.88)*.027+Math.sin(3.8*time+.26*index)*.012;
    const fall=hem(index,1),spin=(index%2?-1:1);
    const age=cut<0?0:Math.max(0,time-cut-index*.038);
    // Detachment keeps the silhouette at full height until it touches the paving.
    const roll=cap((fall-.40)/.60),contact=roll*roll*(3-2*roll);
    const floor=h*(1-contact*.85);
    const sway=clamp(Math.atan2(b[1]-a[1],b[0]-a[0]),-.68,.68);
    const angle=(sway+wind+(softMotion?0:velocity*.00036))*(1-fall)+spin*contact*.093;
    const px=(a[0]+b[0])*.5*(1-fall)+(u+w*mid+spin*7)*fall;
    const base=(a[1]+b[1])*.5;
    const py=Math.min(-floor*(1-pin)+3,base+(softMotion?fall*120:413*age*age));
    shadow(px+12,-2,w*.51,4,.08+contact*.38);
    c.save();c.translate(px,py);c.rotate(angle);
    laneArt.paint(c,id,-mid*w,-floor*pin,w,floor);
    c.restore();
  }
  function draw(){
    c.save();c.translate(proj(x,y),sightY(y));c.lineCap='round';c.lineJoin='round';
    shadow(11,-1,121,6,cut<0?.16:.35);
    const lean=-load*.00093;
    post(-1,lean);post(1,lean);
    for(const d of [-1,1]){
      const a=d*107;
      for(const [col,w] of [[dark,2.13],['#cfac77',.83]])for(let i=0;i<14;i++){
        const p=rope(a+(center-a)*i/14,d),q=rope(a+(center-a)*(i+1)/14,d);
        stroke(p,q,col,w);
      }
      if(cut>=0){
        const [u,v]=rope(center,d);
        for(let i=-1;i<=1;i++)line(u,v,u+i*3,v+6,flax,.85);
      }
    }
    fabric(-95,60,62,0);fabric(38,61,76,2);fabric(-41,81,79,1);
    c.restore();
  }
  function over(){
    c.save();c.translate(proj(x,y),sightY(y));c.lineCap='round';
    if(caught?.embed){
      const z=-59+Math.sin(time*13)*(softMotion?0:1.3);
      for(const d of [-1,1]){
        const a=[d*107,-126],b=[center-d*23,z+7*d];
        stroke(a,b,'#351e20',2.56);stroke(a,b,flax,1.06);
      }
      for(let j=0;j<3;j++){
        const a=[center-28,z-5+j*4],b=[center+27,z+j*2];
        stroke(a,b,ink,2.75);stroke(a,b,j===1?'#c5a26d':'#7b5b3e',1.51);
      }
    }
    for(const p of tags){
      c.save();c.translate(p.x,p.y);c.rotate(p.age*p.spin);
      c.globalAlpha=cap((1.42-p.age)*4);
      line(-4,0,4,0,ink,3.7);line(-4,0,4,0,flax,2);c.restore();
    }
    c.restore();
  }
  return {capture:()=>({time,load,velocity,caught,cut,center,tags}),
    restore(snapshot){({time,load,velocity,caught,cut,center,tags}=snapshot)},
    x,y,reset,catchAt,release,snap,tick,draw,over};
})();
