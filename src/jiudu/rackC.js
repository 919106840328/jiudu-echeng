// The rack belongs to the practice session. Make changes to move IDs only,
// resolve indices when spawning each new fighter, keep all six street slots intact.
const rackC=(()=>{
 const J=journey93,A=alley09;
 const {panel,rule,select,mid,sub,end,title}=journeyView,{wash,han,seal}=alleyView;
 const ink='#192e2a',red='#a43021',paper='#fff1cc',gold='#ffd893',rust='#744124';
 const titles=['破城','凌空','听潮'];
 const sets=[
   ['hundred','lowSlide','ramgate','craneKick','slam','beam'],
   ['hundred','kick','forge','windmill','cloudkick','blink'],
   ['hammer','lowSlide','uproot','spin','twin','echocharge']
 ];
 const list=s=>moveKeys[s].filter(k=>k!=='grab'&&k!=='dodge');
 const kit=()=>J.dojo.kits[J.dojo.form];
 const apply=()=>{db.slots=kit().map((id,s)=>moveKeys[s].indexOf(id));db.originalArts=[false,false,false,false,false,false]};
 function setup(lab){
   lab.kits=[['jab','kick','gate','craneKick','rider','beam'],['jab','kick','forge','craneKick','rider','beam'],['jab','kick','drive','craneKick','rider','beam']];
   lab.slot=0;lab.auto=false;lab.equip=false;lab.savedRows=lab.kits.map(a=>a.slice());
 }
 function name(id){const f=J.dojo.form;return id==='craneKick'?schoolArtBook[f].super:id===schoolArtBook[f].base?schoolArtBook[f].skill:J.name(id)}
 function tape(s,delta){
   const lab=J.dojo,ids=list(s),v=kit();v[s]=ids[(ids.indexOf(v[s])+delta+ids.length)%ids.length];
 }
 function key(k){
   const l=J.dojo;
   if(k==='KeyK'||l.equip&&k==='Escape'){l.equip=!l.equip;l.demo=null;l.auto=false}
   else if(!l.equip)return false;
   else if(k==='KeyE'||k==='Space'||k==='KeyV'||k==='KeyM'){l.auto=l.equip=false;return false}
   else if(k==='KeyR'){l.kits[l.form]=sets[l.form].slice();l.demo=null}
   else if(k==='KeyQ'){l.kits[l.form]=J.book.slots.slice();l.demo=null}
   else if(k==='KeyF')l.slowDemo=!l.slowDemo;
   else if(k==='KeyJ')l.demo=null;
   else if(/^Digit[123]$/.test(k)){l.form=+k.at(-1)-1;l.demo=null}
   else if(k==='KeyW'||k==='KeyS'){l.slot=(l.slot+(k==='KeyW'?5:1))%6;l.demo=null}
   else if(k==='KeyA'||k==='KeyD'){tape(l.slot,k==='KeyA'?-1:1);l.demo=null}
   else return true;
   cue23('cloth',.23,.99+.10*l.form);return true;
 }
 function prepare(){
   const l=J.dojo,s=l.slot,id=kit()[s];
   A.form=l.form;A.choice=1;A.half=false;A.begin(0);A.intro=0;
   Object.assign(player,{x:451,y:396,qi:200,dir:1});cam=72;
   foes=foes.slice(0,2);
   const dist=s===5&&qiCost[id]?154:s===4?86:s===1?78:54;
   foes.forEach((f,i)=>Object.assign(f,{x:player.x+(i?(s===3?-70:dist+84):dist),y:396,dir:i&&s===3?1:-1,cd:99,hp:2000,max:2000}));
   l.demo={id,s,t:0,carry:0};
 }
 function perform(d){
   if(d.t===18){
     if(d.s<2)act(d.s?'KeyK':'KeyJ');
     else if(d.s<4)act(d.s===3?'KeyK':'KeyJ',true);
     else if(d.s===4)act('Space');
     else if(d.id==='parry')startQiKey();
     else attack(d.id);
   }
   if(d.s===4&&d.t===34)startQiKey();
   if(d.s===5&&d.id==='parry'&&d.t===29)hurtP(4,foes[0].x);
   if(d.id==='hundred'&&d.t===37)act('KeyJ');
   tick(1/60);
   flow94.post(1/60);d.t++;
 }
 function windowC(x,y,w,h,dt){
   const l=J.dojo,oldSound=sound;
   c.save();l.auto=true;sound=false;A.page='fight';
   try{
     if(!l.demo||l.demo.t>=140)prepare();
     const d=l.demo;d.carry+=Math.min(.075,dt)*(l.slowDemo?20:55);
     while(d.carry>=1){perform(d);d.carry--}
     c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x+w/2,y+h*.8);
     const mx=proj((player.x+foes[0].x)*.5,396);
     const z=d.s===4?.75:.88;c.scale(z,z);c.translate(-clamp(mx,311,640),-396);
     background();rect(0,0,960,540,'#061d2140');
     flow94.fx(false);
     for(const f of [...foes,player]){shadow(proj(f.x,f.y),sightY(f.y),32,8,.35);fighter(f)}
     for(const sh of shots)projectile(sh);
     for(const f of effects)drawFx(f);
     flow94.fx(true);
   }finally{A.page='practice94';l.auto=false;sound=oldSound;c.restore()}
   c.strokeStyle='#705237';c.lineWidth=2;c.strokeRect(x,y,w,h);
 }
 function draw(dt){
   const l=J.dojo,s=l.slot,v=kit(),id=v[s],m=J.meta.get(id),newArt=scrollsC.find(r=>r[1]===id);
   background();rect(0,0,960,540,'#061e20bd');panel(30,18,900,504);
   seal(78,66,'满境',17);han(105,65,'百家演武',34,ink);
   for(let i=0;i<3;i++)select(295+i*123,43,114,42,l.form===i,(i+1)+'　'+talentNames[i],19);
   end(886,65,'R　套用「'+titles[l.form]+'」',17,red);rule(69,100,820);
   sub(79,125,'六式配装',18,red);end(374,125,'W S 选位　A D 换招',14,rust);
   v.forEach((k,i)=>{
     const on=i===s,y=165+i*44;
     if(on)wash(66,y-20,318,40,ink);
     sub(83,y,J.inputs[i],16,on?gold:rust);
     sub(158,y,name(k),18,on?paper:ink);
     const ids=list(i);end(367,y,(ids.indexOf(k)+1)+' / '+ids.length,14,on?gold:rust);
   });
   mid(222,425,'Q　照搬冒险配装　·　仅供试招',16,rust);
   windowC(404,116,482,211,dt);
   wash(409,120,125,29,'#142d2be9');mid(472,135,(l.slowDemo?'慢放':'演武')+'　'+J.inputs[s],15,paper);
   han(409,355,name(id),24,red);end(881,355,newArt?'新卷　·　'+newArt[6]:'《'+bookNames[s][m.j]+'》',15,rust);
   const t=m.desc;sub(409,388,t.slice(0,28),16,ink);
   if(t.length>28)sub(409,410,t.slice(28,56),16,ink);
   else sub(409,419,J.known(id)?'冒险已学　·　可在武学页装备':'试练可用　·　不计入冒险所得',15,rust);
   wash(71,454,816,43,ink);
   mid(480,475,'J 重演　 F 慢放　 K 选场　 E 用这套入场　 V 返回原处',18,paper);
 }
 return {key,setup,draw,apply,kit,name};
})();
