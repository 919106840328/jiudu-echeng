// The first press changes the entry step only. A double contact is still
// one input and one qi payment. The other four routes share their endings.
const streetsC=(()=>{
 let trails=[];
 function begin(p,a){
   if(a.kind==='jab'&&moveKeys[0][equippedIndex(0)]==='hundred'){
     Object.assign(a,{flurry:true,wind:.129,dur:.283,width:30,reach:82,base:6,late:new Set()});
     cue23('swing',.22,1.42);
   }else if(a.kind==='kick'&&moveKeys[1][equippedIndex(1)]==='lowSlide'){
     Object.assign(a,{slide:true,wind:.12,dur:.347,width:28,reach:82,base:13});
     cue23('cloth',.34,.73);cue23('step',.23,.67);
   }
 }
 function hit(a,f){
   if(!a.flurry&&!a.slide)return;
   if(!a.inkC){
     a.inkC=true;if(!a.lateBeat)flow94.mark(a.slide?'贴地铲':'百步连环拳');
     cue23(a.slide?'kick':'jab',a.slide?.41:.29,a.slide?.71:a.lateBeat?.95:1.41);
     freeze=Math.max(softMotion?.018:a.slide?.055:a.lateBeat?.037:.021,Math.min(freeze,.048));
   }
 }
 function combat(p,a,dt,advance){
   if(!a.flurry&&!a.slide)return;
   const before=a.t,t=a.t+=dt,d=a.dir;
   if(a.slide)advance(p,a,91,before*.66,t*.66);
   else advance(p,a,27,before,t);
   const beats=a.slide?[.089]:[.042,.129];
   for(let i=0;i<beats.length;i++){
     const start=beats[i];
     if(t>=start&&before<start){
       trails.push({x:p.x,y:p.y,d,slide:a.slide,i,at:live});
       if(a.slide)dust(p.x-3*d,p.y,d,'#e4ad62',8);
       else if(i)cue23('swing',.23,1.16);
     }
     if(t<start||before>start+(a.slide?.118:.05))continue;
     // Keep the host cancellation window tied to the first successful blow.
     if(i&&!a.finishC)a.finishC={...a,hit:a.late,inkC:false,lateBeat:true,paid:true,indirect:true};
     const h=i?a.finishC:a;
     for(const f of foes){
       const gap=(f.x-p.x)*d;
       if(f.dying||f.hp<=0||f.flight||f.embed||f.held||h.hit.has(f.id)||
         gap< -12||gap>a.reach||abs(f.y-p.y)>a.width||f.z>(a.slide?17:58))continue;
       h.hit.add(f.id);
       const hp=f.hp;
       hurtF(f,Math.round((a.slide?13:i?7:5)*(1+.05*tune(a.slide?1:0))),h,a.slide?84:i?47:14,0,false,d);
       if(hp>f.hp){
         if(!h.inkC)hit(h,f);
         if(!f.boss&&f.rank!=='elite'&&!f.dying&&a.slide)f.stun=Math.max(f.stun,.43);
       }
     }
   }
   if(a.t>=a.dur){p.a=null;reward(a)}
   return true;
 }
 function low(p,enemy){
   const a=p?.a,b=enemy?.a;
   if(!a?.slide||a.t<.042||a.t>.219||!b||b.hook09&&b.beat||b.shin09)return false;
   return !!(b.feet09?.shade||b.id==='ram'||b.crane09==='skim'||(!b.form3&&!b.long&&b.kind==='jab'));
 }
 function pose(p){
   const a=p.a;
   if(p!==player||!a||!a.flurry&&!a.slide||p.stun>0||p.z>0)return;
   const n=a.t*60,d=depth(p.y);
   c.save();c.translate(proj(p.x,p.y),sightY(p.y));c.scale(d*a.dir,d);
   if(a.slide){
     if(n<3||n>=15)stamp('hero',n<2||n>18?0:15,.406,1,7);
     else{
       c.translate(5,1);c.rotate(-.048);
       stamp('tech',7,.407,1,7);
     }
   }else{
     const j=n<2?0:n<5?1:n<7?2:n<11?3:n<14?4:5;
     if(!softMotion&&(j===1||j===3)){c.save();c.globalAlpha=.2;c.translate(-13,4);stamp('boxing',1,.42,1,7);c.restore()}
     c.translate([0,5,0,9,3,0][j],0);stamp('boxing',[0,1,2,5,6,0][j],.42,1,7);
   }
   c.restore();return true;
 }
 function fx(front){
   if(!front)return;
   for(const e of trails){
     const u=clamp((live-e.at)/.21,0,1),y=e.slide?-8:e.i?-57:-69,w=depth(e.y);
     c.save();c.translate(proj(e.x,e.y),sightY(e.y));c.scale(w*e.d,w);
     c.globalAlpha*=(1-u)*(softMotion?.36:.92);
     const palette=['#d27730','#299b85','#498ebd'];
     for(let k=0;k<4;k++){
       const off=e.slide?-43:9, x=off+18*u+4*k,m=y+k*3;
       c.beginPath();c.moveTo(x,m+4);
       c.quadraticCurveTo(x+31,m-(e.slide?6:14),x+(e.slide?124:69),m-k*4);
       c.quadraticCurveTo(x+39,m+4,x,m+4);
       c.fillStyle=k===0?'#142728':k===1?palette[alley09.form]:k===2?'#f4bd61':'#fff4d9';c.fill();
     }
     c.restore();
   }
 }
 return {begin,combat,pose,hit,low,fx,pre(){trails=trails.filter(e=>live-e.at<.21)},reset(){trails=[]}};
})();
