// Painted articulated player. All pivots are in the atlas' own pixel space.
// Each boot, sash, fist, sleeve, forearm and ponytail rotates about a named hinge.
// The canvas scale converts to world units just once, below the caller's camera transform.
const silk10=(()=>{
  const pi=Math.PI, ink='#261721';
  const lerp=(a,b,t)=>a+(b-a)*t;
  function path(points){
    c.beginPath();c.moveTo(points[0],points[1]);
    for(let j=2;j<points.length;j+=2)c.lineTo(points[j],points[j+1]);
    c.closePath();
  }
  function fill(col,p,ed,w=1.8){path(p);c.fillStyle=col;c.fill();if(ed){c.strokeStyle=ed;c.lineWidth=w;c.stroke()}}
  function line2(col,w,...pts){
    c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(pts[0],pts[1]);
    for(let j=2;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1]);c.stroke();
  }
  function piece(p,s='hero',i=0){
    c.save();path(p);c.clip();stamp(s,i,1,1,7);c.restore();
  }
  function rot(x,y,r){c.translate(x,y);c.rotate(r);c.translate(-x,-y)}
  function place(ax,ay,bx,by,ox,oy,ux,uy,render){
    const d=Math.atan2(by-ay,bx-ax),e=Math.atan2(uy-oy,ux-ox);
    c.save();c.translate(ax,ay);c.rotate(d);
    c.scale(Math.hypot(bx-ax,by-ay)/Math.hypot(ux-ox,uy-oy),1);
    c.rotate(-e);c.translate(-ox,-oy);render();c.restore();
  }
  const rearLeg=[-84,-127,-31,-106,-7,-88,-1,-82,-1,-51,-25,-46,-54,-52,-75,-62],
        frontLeg=[4,-101,17,-101,37,-99,76,-92,80,-57,47,-52,26,-49,11,-52,4,-61];
  function leg(rear,hx,hy,kx,ky,ax,ay,foot){
    const u=rear?-54:43,v=rear?-40:36;
    // The sole pivots at its heel. It does not rotate around the character centre.
    c.save();c.translate(ax,ay);c.rotate(foot);
    c.beginPath();c.ellipse(0,2,11,10,0,0,pi*2);c.fillStyle='#2c2432';c.fill();
    c.translate(-u,17);
    piece(rear?[-85,-23,-56,-23,-39,-18,-34,4,-85,4]:[29,-21,48,-23,63,-24,92,-19,94,5,24,5]);
    c.restore();
    c.save();c.translate(kx,ky);
    const h=Math.max(10,Math.hypot(ax-kx,ay-ky));
    c.rotate(Math.atan2(ay-ky,ax-kx)-pi*.5);
    const band=c.createLinearGradient(-13,0,14,0);
    for(const [q,col] of [[0,'#5a4340'],[.2,'#aa8b76'],[.53,'#f4ebd8'],[.82,'#dcc7af'],[1,'#9f7866']])band.addColorStop(q,col);
    fill(band,[-15,-5,14,-5,9,h,0,h+2,-9,h+1],ink,2.4);
    for(let i=1;i<=4;i++){
      const y=h*i*.195,w=13-i*.8,m=i%2?2.9:-2.3;
      line2('#664b42',1.55,-w,y-m,2,y+2,w,y+m);
      line2('#fbefdc',1,-.4*w,y-m*.2-1,2,y+.56,w*.67,y+m*.6-1);
    }
    c.rotate(-.03);
    c.beginPath();c.ellipse(0,0,16,10,0,0,pi*2);c.fillStyle='#201a22';c.fill();
    c.beginPath();c.ellipse(0,-2,15,10,0,0,pi*2);c.fillStyle='#443541';c.fill();c.restore();
    place(hx,hy,kx,ky,rear?-19:26,-88,v,-55,()=>{
      piece(rear?rearLeg:frontLeg);
    });
    // Gathers below the tunic hide the upper-leg joint on a high chamber.
    c.save();c.translate(hx,hy);c.rotate(Math.atan2(ky-hy,kx-hx)-1.57);
    fill('#312938',[-18,-12,13,-9,20,8,15,24,-6,29,-19,16]);
    fill('#483b4a',[-15,1,7,8,14,19,6,15,-12,16]);
    line2('#271b27',2,-16,7,1,17,12,15);c.restore();
  }
  function legs(v){
    const [x,d]=v,rx=x-19,ry=-90+d,lx=x+24,ly=-90+d;
    const back=v[8],front=v[9],lift=v[10],ex=v[11],ey=v[12],ank=v[13];
    const rX=-54+back,rY=-17-v[14],fX=43+front,fY=-17-lift;
    const rk=lerp(rx,rX,.5)-4-d*.31;
    leg(false,lx,ly,ex||lerp(lx,fX,.53)+3+d*.87,ey||lerp(ly,fY,.47)-d*.31,fX,fY,ank);
    fill('#261d2a',[rx-12,ry-15,lx+17,ly-15,lx+8,ly+12,x,-74+d,rx-10,ry+9]);
    leg(true,rx,ry,rk,lerp(ry,rY,.47)-d*.28,rX,rY,v[14]*.026);
  }
  function waist(x,y,twist,sway){
    c.save();c.translate(x,y);rot(5,-128,twist);
    // Fold the long green sash around its knot independently of the short red skirt.
    piece([-28,-126,-13,-125,-9,-129,-5,-109,-12,-77,-67,-82,-61,-101]);
    piece([-8,-138,26,-134,54,-105,71,-94,42,-82,18,-77,11,-89,4,-111]);
    c.save();rot(6,-125,sway);piece([1,-132,14,-135,15,-104,20,-76,12,-68,-5,-75,-2,-107]);c.restore();
    piece([-9,-139,31,-140,31,-124,12,-114,-13,-124]);
    fill('#284633',[-24,-136,-12,-137,-11,-127,-24,-127],'#251e1c',1.5);
    line2('#8b9e5c',2,-24,-133,-13,-133);
    c.restore();
  }
  function body(v){
    const [x,d,r]=v;
    c.save();c.translate(x,d);rot(4,-131,r);
    fill('#722323',[-25,-185,12,-201,27,-186,31,-166,22,-130,-19,-130,-35,-162],ink);
    piece([-25,-186,-12,-205,19,-205,33,-177,29,-150,27,-134,-8,-130,-10,-147,-28,-153]);
    // The neckline stays attached to the shoulder on both arms' extension.
    piece([-17,-216,17,-207,22,-184,13,-170,6,-163,-8,-178,-19,-186]);
    c.save();rot(2,-203,v[15]-r*.45);
    c.save();rot(-20,-236,v[16]);piece([-105,-241,-40,-224,-21,-244,-14,-233,-41,-204,-75,-172,-106,-175]);c.restore();
    piece([-47,-286,60,-293,61,-214,28,-194,10,-196,-2,-204,-11,-199,-18,-208,-28,-218,-28,-240,-53,-225]);
    c.restore();c.restore();
    waist(x,d,r*.31,v[17]);
  }
  function wrist(x,y,angle,open){
    c.save();c.translate(x,y);c.rotate(angle);
    if(!open){
      c.translate(-122,171);
      piece([111,-185,140,-190,141,-151,111,-158,108,-170],'hero',5);
    }else{
      c.translate(-120,157);
      piece([106,-163,116,-202,149,-205,147,-159,127,-148,105,-148],'motion',14);
    }
    c.restore();
  }
  function arm(sx,sy,hx,hy,ex,ey,palm,far,heavy,elbow){
    let vx=hx-ex,vy=hy-ey,ang=Math.atan2(vy,vx),wx=hx-8*Math.cos(ang),wy=hy-8*Math.sin(ang);
    if(far)c.save();
    const r=Math.atan2(ey-sy,ex-sx),l=Math.max(16,Math.hypot(ex-sx,ey-sy));
    c.save();c.translate(sx,sy);c.rotate(r);
    const hem=l*.74;
    const g=c.createLinearGradient(0,-18,0,17);
    for(const [s,color] of [[0,'#6b1e1a'],[.14,'#c76542'],[.34,'#a43c27'],[.69,'#872826'],[1,'#481523']])g.addColorStop(s,color);
    const edge=far?'#321a20':'#29161a';
    c.beginPath();c.moveTo(-10,9);
    c.bezierCurveTo(-22,-15,-2,-23,12,-18);c.lineTo(hem+3,-14);
    c.quadraticCurveTo(hem+11,-1,hem+3,15);
    c.lineTo(12,18);c.quadraticCurveTo(1,18,-10,9);
    c.fillStyle=g;c.fill();c.strokeStyle=edge;c.lineWidth=2.6;c.stroke();
    fill('#641927',[2,-7,12,1,hem,-4,20,2,9,8]);
    fill('#dd7146',[-7,-11,0,-16,11,-16,1,-13],null);
    line2('#e58e48',1.2,-3,0,2,4,5,4,6,1,4,-1,1,1);
    line2('#632020',1.8,5,14,14,10,22,11);
    const cuff=c.createLinearGradient(0,-15,0,17);
    cuff.addColorStop(0,'#c17222');cuff.addColorStop(.3,'#ffdf86');cuff.addColorStop(1,'#98511c');
    fill(cuff,[hem-6,-15,hem+1,-16,hem+4,-10,hem+4,8,hem+1,16,hem-6,17,hem-3,1],edge,1.7);
    fill('#b56133',[hem+3,-11,l-1,-10,l+9,-5,l+8,7,l,12,hem+2,11],edge,1.7);
    fill('#f2ab6c',[hem+4,-9,l,-7,l+4,2,hem+5,0]);
    c.restore();
    // Linen wraps use the original colour, taper and thread hatching at the wrist.
    place(ex,ey,wx,wy,79,-170,112,-171,()=>{
      piece([77,-184,112,-184,115,-161,97,-158,80,-151,77,-154],'hero',5);
    });
    c.save();c.translate(ex,ey);c.rotate(ang);
    c.fillStyle='#d9c4aa';c.beginPath();c.ellipse(1,0,6.8,11,0,0,pi*2);c.fill();
    line2('#6a4736',1.55,-1,-11,-5,-8,-6,2,-3,8,3,11);
    line2('#fff5d6',2,-3,-5,0,-8,5,-9);
    if(elbow)line2('#fff1be',1.45,-5,5,-6,-3,-3,-9);
    c.restore();
    wrist(hx,hy,palm?clamp(ang,-.48,.36):ang,palm);
    if(far)c.restore();
  }
  // The isolated elbow path is also used for the short, folded guard.
  function solve(sx,sy,hx,hy,bend,sweep){
    const x=hx-sx,y=hy-sy,d=Math.max(.001,Math.hypot(x,y));
    const span=Math.max(d*.5,47);
    const reach=clamp(Math.sqrt(Math.max(0,span*span-d*d*.25)),0,43);
    let ex=sx+x*.49-bend*reach*y/d,ey=sy+y*.49+bend*reach*x/d;
    if(sweep){ex+=sweep;ey-=Math.abs(sweep)*.69}
    return [ex,ey];
  }
  function draw(v,a){
    const [x,d,r,turn,nx,ny,fx,fy]=v;
    const leftX=x-26+Math.sin(r)*43+turn,leftY=-168+d-r*20;
    const rightX=x+22+Math.sin(r)*43-turn*.11,rightY=-171+d+r*18;
    const palm=a.style===2;
    const near=solve(leftX,leftY,nx,ny,1,v[18]),far=solve(rightX,rightY,fx,fy,1,v[19]);
    if(v[18]>12){
      const q=clamp((v[18]-12)/24,0,1);
      near[0]=lerp(near[0],nx+23,q);near[1]=lerp(near[1],ny+20,q);
    }
    // Guarded forearm stays across the belt instead of turning inside the ribs.
    if(nx-leftX<39&&ny-leftY>=-4){const q=clamp((39-(nx-leftX))*.05,0,1);
      near[0]=lerp(near[0],leftX-21,q);near[1]=lerp(near[1],leftY+30,q);}
    if(fx-rightX<35){const q=clamp((35-(fx-rightX))*.05,0,1);
      far[0]=lerp(far[0],rightX+19,q);far[1]=lerp(far[1],rightY+28,q);}
    c.save();c.lineJoin='round';c.lineCap='round';c.scale(.417,.417);
    legs(v);
    arm(rightX,rightY,fx,fy,far[0],far[1],palm,true,false,false);
    body(v);
    arm(leftX,leftY,nx,ny,near[0],near[1],palm,false,a.heavyA,v[18]>12);
    c.restore();
  }
  return {draw};
})();
