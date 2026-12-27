// Footwork shared by the squad's committed attacks. The ordinary hit still
// resolves on its original frame and through hurtP. No extra damage volumes.
const alleyFeet=(()=>{
 const eligible=f=>f!==player&&!f.boss&&f.rank!=='elite'&&!f.dying&&!f.held&&!f.flight&&!f.embed;
 const liveAction=f=>eligible(f)&&f.a?.feet09&&!f.a.read&&!f.a.did;
 const cap=v=>clamp(v,0,1);
 function plant(f,p){
   if(!eligible(f))return;
   const shade=f.kind==='shade',stick=f.kind==='stick';
   const gap=(p.x-f.x)*f.dir;
   const reach=shade?78:stick?112:76;
   const run=shade?clamp(gap-43,0,105):0;
   f.a.feet09={from:f.x,to:clamp(f.x+f.dir*run,30,scene.width-30),dir:f.dir,row:f.y,reach,shade,stick};
   if(shade)cue23('cloth',.23,1.04);
   if(stick)cue23('wood',.19,1.38);
 }
 function advance(f,a){
   const b=a.feet09;
   if(!b||a.did||a.read)return;
   f.dir=b.dir;f.y=b.row;
   if(!b.shade)return;
   const q=cap(1-(a.wind-a.t)/.178);
   f.x=mix(b.from,b.to,q*q*(3-2*q));
   if(q>0&&!b.sounded){
     b.sounded=true;cue23('step',.23,1.13);
     if(!softMotion)dust(f.x,b.row,-b.dir,'#c4ead6',4);
   }
 }
 function wouldHit(f,p){
   const a=f.a,b=a?.feet09;
   if(!b||!liveAction(f)||f.stun>0||f.z>0||!f.hp||p.z>=59)return false;
   const time=a.wind-a.t,dx=(p.x-b.to)*b.dir;
   return time>0&&time<=windWindow+1e-8&&abs(p.y-b.row)<26&&dx>=-16&&dx<b.reach;
 }
 // The ochre leg of the stroke fills in the final nine frames. No overhead prompts.
 function ground(f){
   if(!liveAction(f))return;
   const {dir:d,from,to,row,reach,shade,stick}=f.a.feet09;
   const a=f.a,u=cap(a.t/a.wind),v=cap(1-(a.wind-a.t)/windWindow);
   const start=proj(from,row),tip=proj(clamp(to+d*reach,21,scene.width-21),row);
   const len=abs(tip-start),gold=v>0?'#ffe9a1':shade?'#76c9b8':'#e7aa65';
   c.save();c.translate(start,sightY(row));c.scale(d,1);
   c.globalAlpha=.35+u*.58;
   const x=len-2,w=shade?7:stick?6:5;
   streetHud.poly([-15,0,-1,-w,x-9,-w*.45,x,0,x-9,w*.75,18,w+1],shade?'#123e3cb8':'#492320b8');
   line(-7,.5,(x-8)*u,0,gold,1.9);
   if(v>0)line(x-8,-4,x,0,gold,1.5);
   if(shade||stick){
     for(const side of [-1,1]){
       const z=24*side;
       line(x-21,z,x-1,z*.79,gold,1.1);line(x-1,z*.79,x-1,z*.45,gold,1);
     }
   }
   c.restore();
 }
 function pose(f){
   const a=f.a,b=a?.feet09;
   if(!b||!eligible(f)||f.stun>0||f.z||f.reacting||f.knock>0)return false;
   const t=a.t-a.wind,i=b.shade?2:b.stick?1:0;
   const u=cap(a.t/a.wind),load=Math.sin(Math.PI*u),go=cap((t+.1)/.105);
   const rest=1-cap((t-.09)/.18),cast=go*rest;
   const base=actorHeight[f.kind]/[254,271,273][i];
   const before=actorHeight[f.kind]/[249,266,273][i];
   c.save();c.scale(b.dir,1);
   // Original wind-up, running and contact drawings, registered at the trailing heel.
   if(b.shade&&t>-.175&&t<.08&&!softMotion&&!a.read){
     const path=Math.min(86,abs(f.x-b.from));
     for(let j=2;j>0;j--){
       c.save();c.translate(-path*(.36*j),0);c.globalAlpha=.16/j;
       stamp('masks',9,base,1,7);c.restore();
     }
     if(path>12){
       for(let j=0;j<3;j++){
         const y=-52+j*9;
         streetHud.poly([-path-25+j*15,y+10,-12,y,-32,y+6],j===1?'#e4f6cbb0':'#6dcab68a');
       }
     }
   }
   if(!softMotion){
     c.translate(-6*load+3*cast,2*load);
     c.rotate((b.stick?-.105:-.067)*load+cast*.045);
   }
   if(a.read||t>.22)stamp('duel',i*4,before,1,7);
   else if(t>=-.011)stamp('masks',i*4+2,base,1,7);
   else if(t<-.18)stamp('duel',i*4,before,1,7);
   else stamp('masks',i*4+1,base,1,7);
   if(!a.read&&t<0&&t>=-windWindow){
      const x=b.stick?38:23,y=b.shade?-54:-64;
      pool(x,y,17,'#ffb545');streetHud.diamondH(x,y,6,'#fff3bb');
   }
   c.restore();return true;
 }
 return {plant,advance,wouldHit,ground,pose};
})();
