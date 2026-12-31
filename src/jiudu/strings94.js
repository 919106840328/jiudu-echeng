// Count started ground attacks, never raw key events. A grab, aerial, charge,
// dodge, stolen technique, turn or a real interruption ends the string.
const strings94=(()=>{
 const routes=[
   ['JJJ','叩山拳','两拳定身，踏进半步重拳击退'],
   ['JJK','挑云腿','挑起正面的敌人，接 J 追空'],
   ['JKJ','撞钟肘','踢腹近身，短肘破架，留在擒拿距离'],
   ['KKK','奔雷三脚','三步连踢，最后一脚远远蹬出'],
   ['KJK','回身卷','出拳借势回身，扫开前后夹击']
 ];
 const palette=['#ffc276','#9beacf','#83dbff'];
 let word='',when=-1,face=1,plume=[],last=null;
 function reset(){streetsC.reset();word='';when=-1;face=1;plume=[];last=null}
 const normal=a=>a?.normal&&['jab','jab2','hammer','kick','backheel','launch'].includes(a.kind)&&
    !a.landStep&&!a.counter&&!a.approach&&!a.yan&&a.borrow==null&&!a.rush&&!a.relay&&!a.indirect;
 function clear(){word='';when=-1}
 function act(p,m){
   if(m.qi||m.pair||m.pursuit||m.borrow!=null||p.z>0||p.toss>0||m.k!=='KeyJ'&&m.k!=='KeyK')return;
   // The underlying two-punch counter must agree with the route, including
   // after hitstun and turns. Never alter another action's input window.
   if(!word||face!==(m.dir?.x||p.dir))p.combo=0;
   if(m.k!=='KeyK'||!normal(p.a)||!p.a.hit.size||clock-m.t>.295)return;
   if(word==='K'&&p.a.leg)p.a.dur=Math.min(p.a.dur,p.a.wind+.142);
 }
 function pre(){
   streetsC.pre();
   const p=player;
   if(p.z>0||p.stun>0||p.toss>0||p.hp<=0||adventureGrip.grip||p.a&&!normal(p.a)||live-when>.70)clear();
   plume=plume.filter(v=>live-v.at<.28);
 }
 function first(p,a){
   if(!normal(a)||p.z>0||p.stand||p.chase?.until>live){clear();return}
   if(a.dir!==face||live-when>.70)clear();
   face=a.dir;when=live;
   const key=a.leg?'K':'J';
   word+=key;
   // An unsupported sequence returns to the host without converting a
   // registered light into an early launcher.
   if(!routes.some(([s])=>s.startsWith(word)))word=key;
   if(word.length===1)streetsC.begin(p,a);
  if(a.flurry||a.slide)a.fist10=null;
   if(word.length===2){
     if(word==='KK'){
       a.link94='KK';a.wind=.078;a.dur=.228;a.reach=92;a.width=34;a.base=12;
       cue23('swing',.18,1.31);
     }else if(word==='JK'){
       a.link94='JK';a.wind=.078;a.dur=.242;a.base=10;a.reach=87;
     }else if(word==='KJ'){
       a.link94='KJ';a.wind=.071;a.reach=Math.max(83,a.reach);
     }
   }
   if(word.length!==3)return;
   const id=routes.findIndex(([s])=>s===word);
   clear();p.combo=0;
   if(id<0)return;
   a.path94=id;
  if(id>=2)a.fist10=null;
   if(id<2){
     // Preserve the host launcher and flight target so the three schools
     // share the same juggle, wall and counter rules.
     a.reach=Math.max(a.reach,95);a.width=Math.max(a.width,31);
     if(!id){a.heavyA=true;a.base+=2}
     return;
   }
   const [kind,w,d,r,wide,b,travel]=[
      ['hammer',.096,.338,85,32,20,27],
      ['kick',.125,.405,108,38,23,32],
      ['backheel',.117,.414,123,42,18,2]
   ][id-2];
   Object.assign(a,{kind,wind:w,dur:d,reach:r,width:wide,base:b+(id===2&&a.style===0?2:0),
     leg:id!==2,heavyA:false,drive94:travel,x94:p.x});
   cue23('swing',.32,id===2?.82:1.04);
 }
 function advance(p,a,distance,before,after){
   const u=t=>1-(1-clamp(t/a.wind,0,1))**2;
   let dx=distance*(u(after)-u(before));
   if(dx<=0)return;
   for(const f of foes){
     if(f.dying||f.held||f.flight||f.embed||abs(f.y-p.y)>a.width)continue;
     const gap=(f.x-p.x)*a.dir;
     if(gap>0)dx=Math.min(dx,Math.max(0,gap-32));
   }
   p.x=clamp(p.x+dx*a.dir,27,scene.width-27);
 }
 function combat(p,a,dt){
   if(a!==last){
     last=a;if(!a.t)first(p,a);
   }
   if(a.flurry||a.slide)return streetsC.combat(p,a,dt,advance);
   if(a.link94)advance(p,a,a.link94==='KK'?21:a.link94==='KJ'?7:13,a.t,a.t+dt);
   if(a.path94==null||a.path94<2)return;
   const id=a.path94,elbow=id===2,both=id===4;
   advance(p,a,a.drive94,a.t,a.t+dt);
   const t=a.t+=dt;
   if(t-dt<a.wind&&t>=a.wind){
     dust(p.x-15*a.dir,p.y,a.dir,palette[a.style],6);
     plume.push({x:p.x,y:p.y,d:a.dir,id,at:live});
   }
   if(t>=a.wind&&t<a.wind+(both?.172:.11)){
     for(const f of foes){
       const dx=f.x-p.x,d=both?(sign(dx)||a.dir):a.dir;
       if(f.dying||f.hp<=0||f.held||f.embed||f.flight||a.hit.has(f.id)||
          dx*d< -12||abs(dx)>a.reach||abs(f.y-p.y)>a.width||abs(f.z-p.z)>66||
          (both&&dx*a.dir<0&&t<a.wind+.044))continue;
       a.hit.add(f.id);
       const hp=f.hp;
       hurtF(f,a.base,a,elbow?40:both?302:485,elbow?0:both?122:187,!elbow,d);
       if(hp>f.hp&&elbow&&f.hp&&!f.boss&&!f.flight&&!f.embed){
         f.stun=Math.max(.42,f.stun);f.cd=Math.max(f.cd,.54);
         if(f.rank==='elite'&&!streetBattle.open(f)&&!f.a)streetBattle.exposeH(f,'撞钟破势');
       }
     }
   }
   if(a.t>=a.dur){forms10.end(p,a);p.a=null;reward(a)}
   return true;
 }
 function hit(a,f){
   if(!a||a.sealed94)return;
   if(a.flurry||a.slide)return streetsC.hit(a,f);
   const path=a.path94;
   if(path==null){
     if(a.rush)flow94.mark(a.rush==='flying'?'飞身侧踹':'冲肩破阵');
     else if(a.counter&&!a.tideCounter)flow94.mark('借风还击');
     else if(a.wallBreak)flow94.mark('破墙追击');
     else if(a.borrow!=null)flow94.mark(alleyBorrow.books[a.borrow].name);
     else return;
   }else{
     flow94.mark(routes[path][1]);
     const d=sign(f.x-player.x)||a.dir;
     if(path<2&&!a.fist10)plume.push({x:player.x,y:player.y,d,id:path,at:live});
     if(path!==1&&(!a.fist10||path>1)){
       freeze=Math.max(freeze,softMotion?.034:path===2?.082:.065);
       if(!softMotion)kickCam(d,path===2?4:3,.09);
       cue23(path===2?'elbow':path===0?'slam':'kick',.42,path===3?.77:1);
     }
   }
   a.sealed94=true;
 }
 function pose(f){
   if(streetsC.pose(f))return true;
  if(f===player&&f.a?.fist10&&(f.a.path94==null||f.a.path94<=1))return false;
   const a=f.a;
   if(f!==player||f.stun>0||!a||f.z>0||(!a.link94&&!(a.path94>=2)))return;
   const u=a.t/a.wind,t=a.t/a.dur,k=u<.47?0:u<.87?1:u<1.6?2:t<.74?3:4;
   // Lead, gather, contact, extension and planted recovery.
   const frames=a.link94==='KJ'?[4,8,4,0,2]:a.link94==='JK'?[4,8,9,8,0]:
      a.link94==='KK'?[8,10,11,11,8]:a.path94===2?[0,4,5,7,6]:
      a.path94===3?[4,8,9,9,8]:[8,10,11,11,8];
   const sweep=a.path94===4,reverse=sweep&&k===3;
   const x=proj(f.x,f.y),d=depth(f.y),lift=a.path94===3?Math.sin(Math.PI*t)*10:0;
   c.save();c.translate(x,sightY(f.y)-lift);c.scale(d*a.dir,d);
   if(a.path94===2)c.translate([0,2,8,6,1][k],0);
   if(sweep&&k===3)c.translate(-3,-3);
   stamp('boxing',frames[k],.421,reverse?-1:1,7);c.restore();
   return true;
 }
 function fx(front){
   streetsC.fx(front);
   if(!front)return;
   for(const e of plume){
     const u=clamp((live-e.at)/.27,0,1),w=depth(e.y);
     c.save();c.translate(proj(e.x,e.y),sightY(e.y));c.scale(w*e.d,w);
     c.globalAlpha=(1-u)**1.4*(softMotion?.43:.94);
     const hue=palette[alley09.form];
     for(let j=0;j<3;j++){
       c.strokeStyle=j===1?'#fff5cd':hue;c.lineWidth=(j===0?5:1.45)*(1-u)+.7;
       c.beginPath();
       if(e.id===4)c.ellipse(0,-46,98+20*u+j*5,15+j*2,.03,.12,Math.PI*1.83);
       else if(e.id===1)c.arc(12,-63,60+u*24+j*4,-1.23,.86);
       else{
          const y=e.id===3?-49:-65;
          c.moveTo(-2+j*13,y+j*8+9);c.quadraticCurveTo(59,y+j*6,110+22*u-j*10,y-19+j*9);
       }
       c.stroke();
     }
     c.restore();
   }
 }
 function hint(){if(!word||!when||live-when>.55)return;
   return {JJ:'J 重拳　·　K 挑空接追击',JK:'接 J　撞钟肘',KK:'接 K　奔雷三脚',KJ:'接 K　回身卷'}[word];
 }
 return {reset,pre,act,combat,hit,pose,fx,hint,routes,word:()=>word};
})();
