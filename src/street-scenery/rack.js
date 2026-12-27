// The cloth strips follow a loaded rope. Its two tails recoil independently
// when cut, so their hems fall after the knot, not in the same frame.
const streetRack=(()=>{
  const x=665,y=335;
  let time, load, velocity, caught, cut, center, tags;
  const ink='#251e20', flax='#ffdb92',dark='#432b21';
  const palettes=[
    ['#535974','#f8e8bc','#ced5d1','#95acb2','#455a71'],
    ['#171e32','#779eb8','#385779','#223657','#eedba7'],
    ['#371c27','#e38d4d','#b4432e','#6d2131','#ffe4ad']
  ];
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
  function poly(points,color,border=ink,w=1){
    c.beginPath();
    for(const [u,v] of points)c.lineTo(u,v);
    c.closePath();c.fillStyle=color;c.fill();
    if(border){c.strokeStyle=border;c.lineWidth=w;c.stroke()}
  }
  function stroke(a,b,col,w){line(...a,...b,col,w)}
  function bamboo(a,b,r){
    stroke(a,b,ink,r+2.2);stroke(a,b,'#6b381c',r);
    stroke([a[0]-1.2,a[1]],[b[0]-1.2,b[1]],'#b67537',r*.63);
    stroke([a[0]-2,a[1]],[b[0]-2,b[1]],'#f6c276',r*.18);
  }
  function post(d,lean){
    const u=d*107;
    shadow(u,0,31,5,.58);
    bamboo([u-14,0],[u,-42],5);bamboo([u+14,0],[u,-42],5);
    c.save();c.translate(u,0);c.rotate(lean*d);
    bamboo([0,-1],[0,-148],9);
    ellipse(0,-148,5,2,flax);ellipse(0,-148,3.3,1,dark);
    for(const h of [9,45,88,124,140]){
      line(-5,-h,5,-h+.7,ink,2.2);line(-5,-h-.8,5,-h+.1,'#ffd48b',1.3);
    }
    for(const v of [-131,-41]){
      for(let n=0;n<5;n++){
        line(-6,v+n*2,6,v+n*2-2,dark,3.2);
        line(-6,v+n*2,6,v+n*2-2,flax,1.15);
      }
      line(-5,v-2,4,v+7,dark,2);
    }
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
  function fabric(u,w,h,index){
    const shade=palettes[index];
    const n=12,rows=8,part=u<0?-1:1;
    const fall=hem(index,1);
    const points=[];
    for(let j=0;j<=rows;j++){
      const t=j/rows,row=[];
      for(let i=0;i<=n;i++){
        const a=u+w*i/n;
        const top=rope(a,cut<0?undefined:part),flutter=softMotion?0:Math.sin(time*3.2+index+.4*i-t*2);
        const wave=Math.sin(i*1.77+t*.5);
        const recoil=load*.44*Math.tanh((a-center)/12)*Math.sin(t*Math.PI)*(1-fall);
        const dx=t*(flutter*4+wave*1.44+4)+recoil;
        const base=top[1]+t*(h-Math.min(h*.37,load*.57)+wave*2+flutter*4);
        const tx=u+w*i/n+part*7+(t-.5)*9;
        row.push([top[0]*(1-fall)+tx*fall+dx,Math.min(0,base)*(1-fall)+fall*(-12+10*t+wave*3)]);
      }
      points.push(row);
    }
    for(let i=0;i<n;i++){
      const path=points.map(r=>r[i]).concat(points.map(r=>r[i+1]).reverse());
      const c1=[1,2,3,2,1,2,3,2,2,1,2,3][i];
      poly(path,shade[c1],shade[c1],.78);
      stroke(points[0][i],points[0][i+1],shade[0],2);
      stroke(points[rows][i],points[rows][i+1],shade[0],1.65);
      for(const j of [1,6,7])stroke(points[j][i],points[j][i+1],shade[4],j===7?1.85:.68);

    }
    // Resist-dyed little plum blossoms follow the weave, including when it buckles.
    if(index===1&&fall<.8)for(let j=2;j<6;j++)for(let i=1+j%2;i<n;i+=2){
      const [a,b]=points[j][i],r=(1-fall)*(j===3?1.3:.92);
      for(let k=0;k<5;k++)ellipse(a+Math.cos(k*1.257)*r*1.73,b+Math.sin(k*1.257)*r*1.73,r*.73,r*.81,'#c4d9cfbb');
      ellipse(a,b,r*.46,r*.46,'#ffde94');
    }
    for(let i=1;i<n;i+=3){
      const a=points[5][i],r=(1-fall)*2;
      if(r>0)poly([[a[0]-r,a[1]],[a[0],a[1]-r*1.4],[a[0]+r,a[1]],[a[0],a[1]+r*1.4]],shade[4],null);
    }
    for(const i of [0,n])for(let j=0;j<rows;j++)stroke(points[j][i],points[j+1][i],shade[0],1.15);
    if(cut<0)for(const i of [1,n-1]){
      const [a,b]=points[0][i];
      line(a+1,b-4,a-1,b+6,ink,4.3);line(a+.5,b-4,a-1.5,b+5,flax,2.55);
      line(a-1,b,a+1,b,'#7a4120',1.3);
    }
  }
  function draw(){
    c.save();c.translate(proj(x,y),sightY(y));c.lineCap='round';c.lineJoin='round';
    shadow(4,0,130,9,cut<0?.35:.59);
    const lean=-load*.00093;
    post(-1,lean);post(1,lean);
    for(const d of [-1,1]){
      const a=d*107;
      for(const [col,w] of [[dark,3.7],[flax,1.9]])for(let i=0;i<14;i++){
        const p=rope(a+(center-a)*i/14,d),q=rope(a+(center-a)*(i+1)/14,d);
        stroke(p,q,col,w);
      }
      if(cut>=0){
        const [u,v]=rope(center,d);
        for(let i=-1;i<=1;i++)line(u,v,u+i*3,v+6,flax,.85);
      }
    }
    fabric(-94,51,67,0);fabric(44,44,71,2);fabric(-38,76,98,1);
    c.restore();
  }
  function over(){
    c.save();c.translate(proj(x,y),sightY(y));c.lineCap='round';
    if(caught?.embed){
      const z=-59+Math.sin(time*13)*(softMotion?0:1.3);
      for(const d of [-1,1]){
        const a=[d*107,-126],b=[center-d*23,z+7*d];
        stroke(a,b,'#351e20',3.3);stroke(a,b,flax,1.57);
      }
      for(let j=0;j<3;j++){
        const a=[center-28,z-5+j*4],b=[center+27,z+j*2];
        stroke(a,b,ink,4);stroke(a,b,j===1?'#adbecc':'#43668b',2.45);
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
