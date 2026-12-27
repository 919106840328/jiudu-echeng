// Three borrowed techniques. The live key edge is tagged at enqueue time.
// The host still resolves priorities, damage, interruption, sound and knockback.
const alleyBorrow=(()=>{
 const books=[
  {name:'燕穿堂',code:'空格起跳 → 向前＋K',foe:'青衣飞踢',kind:'fly',wind:5,contact:10,end:24,range:76,depth:25,hit:23,color:'#85e4ca'},
  {name:'回风扫堂腿',code:'地面 S＋K',foe:'回马横扫',kind:'sweepkick',wind:8,contact:11,end:30,range:100,depth:28,hit:18,color:'#ffbe68'},
  {name:'鹤影穿身掌',code:'地面 S＋J',foe:'穿巷掠影',kind:'drive',wind:7,contact:11,end:31,range:60,depth:25,hit:19,color:'#b7eaff'}
 ];
 const usable=i=>journey93.dojo?journey93.dojo.borrow:alleyReels.stage(i)>=2;
 function tag(k,p,m){
   if(!m||m.k!==k||!m.dir||m.qi||m.pair||m.pursuit||m.t!==clock||p.stand||p.toss>0||p.chase?.until>live||
       grappleState.input||adventureGrip.grip||down.KeyL||p.qiHold||hasWind(p)||p.a?.kind==='grab')return;
   const v=m.dir;
   if((p.z>0||moves.some(cmd=>cmd.k==='Space'&&!cmd.qi))&&k==='KeyK'&&!v.y&&v.x&&!p.a&&!p.airCount&&!p.airUsed&&!p.yanTarget&&usable(0))m.borrow=0;
   else if(!p.z&&v.y>0&&!v.x&&(k==='KeyK'||k==='KeyJ')){
     const i=k==='KeyK'?1:2;
     if(usable(i)&&!(i===2&&(p.tideUntil>live||targetA(true))))m.borrow=i;
   }
 }
 const baseAct=adventureGrip.act;
 adventureGrip.act=function(p,m){
   // Directional skills never consume an auto-repeat, a rush, a wall follow, or a counter.
   if(m.borrow==null||m.pair||m.qi||m.pursuit||p.toss>0||p.chase?.until>live||p.qiHold||hasWind(p)||
     grappleState.input||adventureGrip.grip||p.stand||m.borrow===2&&(p.tideUntil>live||targetA(true)))return baseAct(p,m);
   if(clock-m.t>.295)return true;
   const i=m.borrow,b=books[i];
   if(!!p.z!==(i===0)||i===0&&(p.airUsed||p.airCount||p.yanTarget))return baseAct(p,m);
   if(p.a&&(!p.a.normal||!p.a.connected||p.a.t<p.a.wind+.08))return false;
   if(p.borrowUntil>live)return baseAct(p,m);
   if(i===0)p.dir=m.dir.x||p.dir;
   p.a={borrow:i,kind:b.kind,style:alley09.form,rank:2,leg:i!==2,normal:false,
     dir:p.dir,fromAir:i===0,t:0,rate:1,wind:b.wind/60,dur:b.end/60,hit:new Set(),falls:new Set(),
     reach:b.range,width:b.depth,base:b.hit,x0:p.x,contacts:0};
   p.combo=0;p.vx=0;p.borrowUntil=live+.69;
   if(i===0){p.airUsed=true;p.airCount=1;p.vz=clamp(p.vz*.3,20,114);p.z=Math.max(2,p.z)}
   if(i===1)dust(p.x,p.y,-p.dir,b.color,5);
   cue23(i===2?'cloth':'swing',.32,[1.24,.79,1.39][i]);return true;
 };
 const original=combat;
 const sat=v=>clamp(v,0,1);
 function move(p,a,b,u,old){
   const d=a.dir,i=a.borrow;
   if(i===1)return;
   const walk=t=>{
     const v=sat((t-(i===0?2:4))/(i===0?14:13));
     return v*v*(3-2*v)*(i===0?125:182);
   };
   let dx=walk(u)-walk(old);
   if(i===0){
     if(p.z>62&&u<13)p.vz=Math.min(p.vz,-117);
     else if(p.z>0&&u<13)p.vz=Math.max(-17,p.vz);
     if(a.contacts)dx*=.21;
   }else if(a.target){
     // Commit an exit on contact. At the tip of the palm the remaining
     // stride still clears a full stance. Close to a wall brake on this side.
     const q=sat((u-a.touch)/(a.turn-a.touch));
     dx=(mix(a.contactX,a.turnX,q*(2-q))-p.x)*d;
   }
   p.x=clamp(p.x+dx*d,27,scene.width-27);
   if(!a.swept&&u>=b.wind){
     a.swept=true;
     cue23('swing',.22,i===0?1.13:1.55);
     if(i===2)dust(p.x,p.y,-d,b.color,5);
   }
 }
 combat=function(p,a,dt){
   if(a.borrow==null)return original(p,a,dt);
   const i=a.borrow,b=books[i],old=a.t*60,u=(a.t+=dt)*60+1e-6,d=a.dir;
   move(p,a,b,u,old);
   if(u>=b.wind&&u<b.wind+b.contact){
     for(const f of foes){
       const gap=(f.x-p.x)*d;
       if(f.dying||f.gone||f.held||f.embed||f.flight||f.hp<=0||f.knock>0||a.hit.has(f.id)||
          abs(f.y-p.y)>b.depth||abs(f.z-p.z)>[85,17,51][i]||gap>b.range)continue;
       if(i===1?(gap< -b.range||(gap<0?u<12:u>=15)):gap<(i===2&&(f.x-a.x0)*d>=-2?-29:-14))continue;
       const way=i===1&&gap<0?-d:d,before=f.hp;
       a.hit.add(f.id);
       const power=i===0?255:i===1?184:32;
       hurtF(f,b.hit,a,power,i===0?145:i===1?114:0,i!==2,way);
       if(f.hp>=before)continue;
       if(!a.contacts++){
         cue23(i===2?'elbow':i===1?'wood':'kick',.31,[1.25,.78,.85][i]);
         if(i===2){
           a.target=f;
           // Leave a full stance on either side. A wall stops the crossing.
           const next=f.x+(f.boss?68:71)*d;
           a.turnX=next<28||next>scene.width-28?f.x-47*d:next;
           a.contactX=p.x;a.touch=u;
           a.turn=Math.min(28,u+Math.max(6,Math.ceil(abs(a.turnX-p.x)/12.6)));
         }
       }
     }
   }
   if(i===2&&a.target&&u>=a.turn-1&&(p.x-a.target.x)*d>20)p.dir=-d;
   if(u>=b.end||i===0&&!p.z&&u>=b.wind+b.contact)p.a=null;
 };
 // All figures pivot on the same foot as the host sheet, including the low sweep.
 function draw(f){
   const a=f.a;
   if(f!==player||a?.borrow==null||f.stun>0)return false;
   const i=a.borrow,u=a.t*60,b=books[i],t=sat((u-b.wind+4)/(b.contact+9)),s=Math.sin(Math.PI*t),d=a.dir;
   c.save();c.scale(d,1);c.translate(0,-f.z);
   function hero(n,x=0,y=0,flip=1,angle=0){
     c.save();c.translate(x,y);c.rotate(angle);
     stamp(n>=16?'tech':'hero',n%16,n>=16?.392:.417,flip,7);
     c.restore();
   }
   function ink(x,y,w,h,ang,col){
     c.save();c.translate(x,y);c.rotate(ang);c.fillStyle=col;
     c.beginPath();c.moveTo(-w,1);c.quadraticCurveTo(-w*.1,-h*1.12,w*.42,-h*.5);
     c.lineTo(w,-h*.2);c.quadraticCurveTo(w*.4,-h*.14,-w,1);c.fill();c.restore();
   }
   if(i!==1&&u>=5&&u<21&&!softMotion){
     const trail=abs(f.x-a.x0);
     c.save();c.globalAlpha=.16*s;hero(i===0?11:7,-trail*.42,-3);
     c.globalAlpha=.09*s;hero(i===0?11:7,-trail*.72,-4);c.restore();
   }
   if(i===0){
     hero(u<3?12:u<5?8:u<16?11:u<20?12:15,-4,1,1,s*.09);
     if(s>0){ink(16,-42,56*s,11,-.19,'#107169bf');ink(25,-45,48*s,8,-.25,'#efffd9')}
   }else if(i===1){
     const back=u>12&&u<23;
     if(s>.05){c.save();c.globalAlpha=s*.52;ellipse(0,-3,99*s,19,'#422a1b',false,3);c.restore()}
     hero(u<4?15:u<7?8:u<22?23:15,back?-5:3,2,back?-1:1,back?-.06:.06);
     if(s>.05){
        c.save();c.scale(back?-1:1,1);
        for(let j=0;j<3;j++)ink(26-j*6,-4+j*4,74*s,20-j*4,-.01+j*.031,['#672411bd','#f39a3c','#ffeeb7'][j]);
        c.restore();
     }
   }else{
     if(u<(a.turn||19)){
       for(let j=0;j<3;j++)ink(-34,-28-j*11,(75-j*11)*s,14-j*2,-.08+j*.034,['#0d4763bc','#4eb3c8','#ffffda'][j]);
     }
     if(u<7)hero(u<4?4:6,-4,4,1,-.09);
     else if(u<(a.turn||18)){c.save();c.translate(-1,1);c.rotate(.06);stamp('motion',14,.41,1,7);c.restore()}
     else hero(u<(a.turn||18)+5?4:0,1,0,f.dir*d);
     if(u>=7&&u<18){ink(39,-53,34*s,11,-.02,'#256880c4');ink(44,-57,32*s,7,.01,'#f1ffff')}
   }
   c.restore();return true;
 }
 return {books,tag,draw};
})();
