// Layer original A2.3 foley with short procedural pressure, air, gravel and surf.
// Each new buffer is built once. All use the existing 9-voice limiter, compressor and mute bus.
function schoolArtBank(){
 if(!ac||mix23.buffers.shore08)return;
 let seed=23876451;
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1);
 function render(id,len,fn){
   const rate=32000,b=ac.createBuffer(1,Math.ceil(len*rate),rate),data=b.getChannelData(0);
   let a=0,m=0,h=0;
   for(let i=0;i<data.length;i++){
     const t=i/rate,v=noise();
     a+=.042*(v-a);m+=.21*(v-m);h+=.61*(v-h);
     const z=fn(t,t/len,a,m-a,h-m);
     data[i]=Math.tanh(z)*Math.min(1,t*900,(len-t)*135);
   }
   mix23.buffers[id]=b;
 }
 const arc=Math.PI*2;
 render('body08',.33,(t,u,a,m,h)=>
   (Math.sin(arc*(43*t+2.5*(1-Math.exp(-45*t))))*.85+a*1.35)*Math.exp(-16*t)+
   (m*2.7+.3*Math.sin(arc*198*t))*Math.exp(-67*t)+h*.8*Math.exp(-137*t));
 render('rock08',.59,(t,u,a,m,h)=>{
   const chips=Math.pow(Math.max(0,Math.sin(t*239+2.6*Math.sin(t*99))),10);
   return (a*3.1+Math.sin(arc*(36*t+.8*(1-Math.exp(-51*t))))*.55)*Math.exp(-6.9*t)+
    (m*.95+h*.51)*(.18+chips)*Math.exp(-5*t);
 });
 render('shore08',.82,(t,u,a,m,h)=>{
   const front=(1-Math.exp(-32*t))*Math.exp(-4.2*t);
   const surf=(.66+.20*Math.sin(t*45)+.11*Math.sin(t*117));
   return (a*3.8+(m*1.35+h*.51)*surf)*front+Math.sin(arc*(61*t+1.6*(1-Math.exp(-32*t))))*.42*front;
 });
 render('wing08',.37,(t,u,a,m,h)=>{
   const gust=Math.exp(-100*(u-.26)**2)+.55*Math.exp(-115*(u-.57)**2);
   return (m*1.21+h*.56+a*1.4+Math.sin(arc*(852*t-986*t*t))*.09)*gust;
 });
 render('in08',.34,(t,u,a,m,h)=>{
   const env=Math.sin(Math.PI*u)**1.5;
   return (a*1.45+m*.55*u+.28*Math.sin(arc*(48*t+224*t*t)))*env;
 });
}
function schoolArtSound(id,force=1){
 if(!ac||!sound||!mix23.master)return;
 schoolArtBank();
 const amp=clamp(force,.12,1.3),form=schoolArts.form();
 const add=(name,g,r=1,dt=0)=>cue23(name,g*amp,r,dt);
 switch(id){
 case 'charge':add('in08',.55,[1.15,1.41,.84][form]);add('cloth',.38,1.15);add('step',.31,.8);break;
 case 'wind':add('swing',.4,form===1?1.32:1.04);add('wing08',.185,1.58);break;
 case 'air':add('wing08',.64,.95);add('cloth',.32,1.18,.026);break;
 case 'tap':add('elbow',.62,1.23);add('body08',.31,1.38);break;
 case 'heavy':add(form===1?'kick':'elbow',.72,[.83,.96,1.03][form]);add('body08',.67,[.81,1.06,.92][form]);add('slam',.24,.92,.029);break;
 case 'crack':add('knee',.62,1.14);add('body08',.39,1.31);add(form?'cloth':'chips',.27,1.42,.022);break;
 case 'stone':add('slam',.74,.81);add('rock08',.69);add('chips',.44,.85,.047);break;
 case 'water':add('shore08',.69,amp>.6?1:1.35);add('throw',.22,.71);break;
 case 'drop':add('slam',.49,1.09);add('body08',.48,.96);if(form===2)add('shore08',.41,1.72,.015);break;
 }
}
