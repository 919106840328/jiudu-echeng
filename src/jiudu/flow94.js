// Single dispatch point. Controls stop at the first positive owner, and
// negative means "buffer this edge". null passes through to the host.
const flow94=(()=>{
 const A=alley09,J=journey93;
 let testing=false,last=null;
 const log=[],edge=[];
 const school=(i=A.form)=>i===0?typeof iron94!=='undefined'&&iron94:i===1?typeof yan94!=='undefined'&&yan94:typeof tide94!=='undefined'&&tide94;
 const arts=[typeof ironC==='undefined'?null:ironC,typeof yanC==='undefined'?null:yanC,typeof tideC==='undefined'?null:tideC];
 const owners={uproot:0,ramgate:0,windmill:1,cloudkick:1,echocharge:2,skimwave:2};
 const originalAttack=attack;
 attack=function(k){
   const tech=arts[owners[k]];
   if(tech){tech.start(player,k);return}
   return originalAttack(k);
 };
 const basics=()=>typeof strings94!=='undefined'&&strings94;
 const enabled=()=>native94.combat()||!!((J.active||testing)&&(A.page==='fight'||A.page==='paused')&&!J.tape&&!A.drill);
 function ask(k,...args){
   const branch=school(),b=basics();
   for(const tech of arts){
     if(!tech?.[k]||!enabled()&&k!=='combat'&&k!=='pose')continue;
     const r=tech[k](...args);if(r!=null)return r;
   }
   if(!enabled())return;
   const v=branch?.[k]?.(...args);
   if(v!=null)return v;
   return b?.[k]?.(...args);
 }
 const both=(k,...args)=>{
   if(!enabled())return;
   for(const tech of arts)tech?.[k]?.(...args);
   school()?.[k]?.(...args);basics()?.[k]?.(...args);
 };
 function reset(){
   log.length=edge.length=0;last=null;
   for(let i=0;i<3;i++)school(i)?.reset?.();
   basics()?.reset?.();for(const t of arts)t?.reset?.();
 }
 function mark(name){
   if(!enabled()||!name)return;
   if(last&&last.name===name&&live-last.at<.08)return;
   last={name,at:live};log.push(last);if(log.length>24)log.shift();
 }
 const hostAct=adventureGrip.act,hostHit=onMasterHit,hostCombat=combat,hostFighter=fighter;
 adventureGrip.act=function(p,m){
   const v=ask('act',p,m);
   if(v!=null)return v;
   return hostAct(p,m);
 };
 onMasterHit=function(a,f,n){
   hostHit(a,f,n);if(n>0)both('hit',a,f,n);
 };
 combat=function(p,a,dt){if(!ask('combat',p,a,dt))return hostCombat(p,a,dt)};
 fighter=function(f){
   let own=false;
   if(enabled()){c.save();own=ask('pose',f);c.restore()}
   if(!own)return hostFighter(f);
 };
 function key94(k,on){
   if(!enabled())return;
   if(on&&['KeyJ','KeyK','Space','KeyL'].includes(k)){
     const prefix=['W','S','A','D'].find(s=>down['Key'+s]);
     edge.push({k:(prefix?prefix+'+':'')+(k==='Space'?'跳':k.slice(-1)),at:live});if(edge.length>6)edge.shift();
   }
   return ask('key',k,on);
 }
 function fx(front){
   if(!enabled())return;
   for(const v of [basics(),school(),...arts])if(v?.fx){c.save();v.fx(front);c.restore()}
 }
 return {school,enabled,test(on=true){testing=!!on;reset()},reset,pre(dt){both('pre',dt)},post(dt){both('post',dt)},mark,log,edge,key:key94,fx,
   hint(){return ask('hint')},latest(){return last}};
})();
