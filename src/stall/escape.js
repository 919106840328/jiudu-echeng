// The taxi driver's cap, face, canvas overalls and boots come from the same
// neighbour as the seated figure. All poses are measured in that cel's pixels.
const escape71=(()=>{
  // Each leg cycles through support, push-off, folded heel and high knee.
  // The stride advances by distance so the planted boot stays on the stones.
  // knee x/y, ankle x/y, shoe angle, elbow x/y and wrist x/y from shoulder.
  const strides=[
    [ 47,42, 49,104,-.14,-43, 27,-49, 73],
    [ 27,53, -7,101, .14,-38, 35,-11, 72],
    [  7,62,-55, 85, .68,-16, 44, 27, 58],
    [-26,57,-95, 55,1.08, 16, 48, 61, 26],
    [-41,51,-107, 18,1.38, 37, 37, 73,  1],
    [  4,63,-55, 21,1.56, 42, 32, 63,-13],
    [ 47,39,  6, 90, .90, 17, 47, 59, 21],
    [ 65,14, 65, 87,-.13,-25, 39, 10, 66]
  ];
  const sample=(a,b,t)=>a.map((p,i)=>mix(p,b[i],t));
  function pose(step){
    const u=step%8,i=Math.floor(u);
    return sample(strides[i],strides[(i+1)%8],u-i);
  }
  function tick(v,t){
    const door=easeA2((t-.155)/.245),run=Math.max(0,t-.395);
    // A low stumble on the first step, then a dash past the rear wheel.
    const distance=run*204+92*Math.max(0,run-.18)+19*easeA2((run-.22)/.35);
    const step=distance/13.65,beat=Math.floor(step/4);
    const x=v.x-v.d*(distance-15+door*15),y=v.y+door*22-84*easeA2((distance-117)/242);
    if(run>0&&(!v.escape71?.run||beat!==v.escape71.beat)){
      // Plant the splash once in the street, under the advancing boot.
      if(distance<345)taxiArt71.splash(v,x-13*v.d,y,beat===0?1.18:.82);
      cue23('step',.31*Math.max(.2,1-run*.6),beat%2?1.19:1.04);
      if(beat<=2)cue23('cloth',.16,1.15);
    }
    v.escape71={x,y,door,run,distance,step,beat,look:run>.335&&run<.526};
  }
  function poly(a,fill,edge='#221e24',width=3){
    c.beginPath();c.moveTo(a[0],a[1]);
    for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
    c.closePath();
    if(fill){c.fillStyle=fill;c.fill()}
    if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
  }
  function cel(outline,x,y,w,h){
    c.save();poly(outline,null,null);c.clip();
    c.drawImage(images.walkers,x,y+720,w,h,x,y,w,h);c.restore();
  }
  // Align a sleeve or trouser panel to two anatomical landmarks.
  function joint(x,y,endX,endY,sx,sy,ex,ey){
    c.translate(x,y);
    c.rotate(Math.atan2(endY-y,endX-x)-Math.atan2(ey-sy,ex-sx));
    c.translate(-sx,-sy);
  }
  function boot(x,y,angle){
    c.save();c.translate(x,y);c.rotate(angle+.51);c.translate(-249,-302);
    cel([234,312,258,293,290,285,320,306,321,353,245,353],232,284,85,69);
    c.restore();
  }
  function leg(points,back){
    const [kx,ky,ax,ay,angle]=points;
    c.save();c.translate(back?-8:7,0);
    // Keep a full cuff behind the boot throughout the bent-knee pass.
    c.lineCap='round';c.lineJoin='round';
    for(const [w,col] of [[43,'#221e24'],[37,back?'#27333b':'#35434a']]){
      line(0,0,kx,ky,col,w+5);line(kx,ky,ax,ay,col,w);
    }
    c.save();joint(kx,ky,ax,ay,218,245,247,299);
    cel([193,240,229,226,257,253,269,282,260,295,231,314,214,309,207,283,187,269],
      186,225,84,90);
    line(216,246,247,297,'#a08052a8',1.85);
    c.restore();
    c.save();joint(0,0,kx,ky,192,192,221,247);
    cel([160,204,173,202,176,224,202,226,201,187,215,181,226,187,245,220,249,245,217,265,192,250,169,221],
      155,171,96,96);
    poly([203,256,228,237,221,247,232,245,213,257],'#12182788',null);
    line(201,249,216,259,'#94826c',1.5);c.restore();
    boot(ax,ay,angle);
    c.restore();
  }
  function hand(x,y,angle,spread){
    c.save();c.translate(x,y);c.rotate(angle);
    if(spread){
      poly([-4,-9,6,-14,11,-22,15,-21,14,-10,28,-15,32,-13,31,-10,20,-5,
        35,-5,37,-1,35,2,21,3,33,6,33,11,29,12,16,10,23,15,20,19,4,13,-4,9],
        '#e99d66','#402529',2.45);
      line(7,-7,14,-4,'#ffdea5',3);
      line(5,5,16,7,'#b36342',1.7);
    }else{
      c.translate(-276,-152);
      cel([267,136,287,125,307,136,308,175,273,175,266,163],266,124,44,52);
    }
    c.restore();
  }
  function arm(x,y,elbowX,elbowY,hx,hy,spread){
    const ex=x+elbowX,ey=y+elbowY,wx=x+hx,wy=y+hy;
    const a=Math.atan2(wy-ey,wx-ex);
    c.save();joint(x,y,ex,ey,171,109,139,152);
    cel([116,143,133,104,161,87,177,89,187,109,181,125,164,141,167,157,150,164,120,150],
      114,85,76,81);
    line(142,123,150,115,'#fff0c8',2.6);
    c.restore();
    c.save();c.translate(ex,ey);c.rotate(a);
    const length=Math.hypot(wy-ey,wx-ex);
    poly([-5,-12,9,-14,length,-9,length+7,2,length,9,13,12,-2,13,-8,6],
      '#eb9b64','#37212a',2.8);
    poly([-6,2,8,7,length,5,length,9,10,11,-4,10],'#b76145',null);
    line(7,-9,length-5,-6,'#ffdc9a',3);c.restore();
    hand(wx,wy,a,spread);
  }
  function head(look,lean,stress){
    c.save();c.translate(199,81);c.rotate(-lean*.74-.14+stress*.12);
    if(look)c.scale(-1,1);
    c.translate(-199,-81);
    cel([146,0,252,0,252,83,214,84,203,91,187,81,161,77,144,46],144,0,110,93);
    // Wide eye and breathless mouth replace the street walker's smile.
    poly([208,44,219,38,227,41,219,41],'#261b24',null);
    ellipse(220,51,5.6,6.6,'#fff2cd');
    ellipse(222,51,2.7,4.6,'#221924');
    line(215,48,222,45,'#271a1e',2.2);
    poly([216,63,230,64,227,75,218,73,215,69],'#591e26','#49242a',1.6);
    line(219,65,228,66,'#fff2c7',2);
    line(219,71,224,72,'#e1745b',2);
    poly([204,48,205,61,201,63,199,60],'#d4ebed','#4b4d55',1);
    c.restore();
  }
  function draw(v){
    const a=v.escape71;
    if(!a||!a.door)return;
    const {x,y,door,run,step,look}=a;
    const fade=1-easeA2((run-1.29)/.19);
    const near=pose(step),far=pose(step+4);
    const stagger=Math.exp(-((run-.096)**2)/.0048);
    const beat=step%4;
    const height=147-7*Math.cos((beat-.5)*Math.PI*.5)-stagger*8;
    const lean=.44+stagger*.28+.058*Math.sin(step*1.57)+(1-door)*.3;
    c.save();c.globalAlpha*=fade*easeA2(door*3.1);c.translate(proj(x,y),sightY(y));c.scale(-v.d*depth(y),depth(y));
    shadow(0,0,24*door,5*door,.39);
    c.translate(0,-8*(1-door));
    const scale=.236+.046*door;
    c.scale(scale,scale);c.lineJoin='round';c.lineCap='round';
    c.translate(0,-mix(101,height,door));
    leg(sample([-24,31,-44,67,.63],far,door),true);
    const lunge=1-easeA2((run-.07)/.21);
    c.save();c.rotate(lean);
    const guard=easeA2((run-.275)/.084)*(1-easeA2((run-.49)/.1));
    const reach=sample(sample(far.slice(5),[42,20,82,1],lunge),[42,-24,8,-66],guard);
    arm(16,-87,...reach,lunge>.12||guard>.35);
    c.restore();
    leg(sample([48,5,39,61,-.07],near,door),false);
    c.save();c.rotate(lean);c.translate(-193,-193);
    poly([158,114,193,101,216,156,214,199,169,202,159,182,162,165,155,157],
      '#2e4046','#1b1924',3);
    cel([158,96,179,73,207,83,224,98,227,118,226,145,221,166,223,187,190,185,173,187,
      158,183,161,169,155,158,168,143,167,123,150,115],148,72,82,129);
    head(look,lean,stagger);
    c.save();c.translate(184,175);c.rotate(.36+Math.sin(step*.78)*.19);c.translate(-184,-175);
    cel([174,175,191,170,200,180,201,222,177,225,180,197],173,168,30,58);c.restore();
    const swing=sample(sample(near.slice(5),[-49,12,-82,43],lunge),[-40,22,-70,59],guard);
    arm(175,109,...swing,lunge>.2||guard>.35);
    c.restore();
    if(!softMotion&&(stagger>.15||look)){
      for(let i=0;i<3;i++){
        const X=-2-i*24,Y=-132+i*17;
        line(X,Y,X-10-i*3,Y-11+i*3,'#fff6d7',4-i*.64);
      }
    }
    c.restore();
  }
  return {draw,tick};
})();
