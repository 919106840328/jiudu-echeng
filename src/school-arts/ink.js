// The same painted street, paper-gold and vermilion as the adventure HUD.
const schoolArtInk=(()=>{
 const script='"KaiTi","STKaiti","FangSong","Songti SC","SimSun",serif';

 const paper='#fff1ce';
 const random=i=>{const n=Math.sin(176.42*i+23.55)*65487.47;return n-Math.floor(n)};
 function text(x,y,s,size=15,color=paper,align='left',face=script,bold=true){
   c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';
   c.font=(bold?'bold ':'')+size+'px '+face;c.fillText(s,x,y);
 }
 function brush(x,y,w,h,base){
   c.save();c.translate(x,y);c.fillStyle=base;
   c.beginPath();c.moveTo(0,h*.07);c.lineTo(w*.81,-1);
   for(let i=0;i<16;i++)c.lineTo(w-2-random(i+9)*33,i*h/15);
   c.lineTo(w*.2,h+1);c.lineTo(0,h*.96);c.fill();
   for(let n=0;n<12;n++){const yy=random(n+5)*h,dx=random(n+67)*28;
     line(w-53,yy,w-9+dx,yy-random(n+7)*4,base,.35+random(n+1)*1.6)}
   c.restore();
 }
 function spark(m){
   const t=clamp((live-m.t)/.22,0,1),v=depth(m.y);
   c.save();c.translate(proj(m.x,m.y),sightY(m.y)-m.z*v);c.scale(m.d*v,v);
   c.globalAlpha=1-t;
   for(let j=0;j<(softMotion?5:12);j++){
     const a=random(j+m.seed)*Math.PI*2,r=(11+random(j+41)*31)*(.55+1.4*t);
     c.save();c.rotate(a);
     c.beginPath();c.moveTo(t*r*.55,0);c.lineTo(r*.54,-(1-t)*(j%3===0?3.6:1.55));c.lineTo(r,0);c.lineTo(r*.37,1);c.closePath();
     c.fillStyle=['#a72f1c','#ffebb1','#fffceb','#281d17'][j%4];c.fill();
     if(!softMotion)ellipse(r+5,1,1.9,1.3,'#c74425');c.restore();
   }
   c.restore()
 }
 function layer(state,front){
   const f=state.focus,q=f?live-f.stamp:9;
   if(!front&&q<.54&&!softMotion){
     const u=Math.min(1,(q+.02)/.085,(.54-q)/.36);
     c.save();c.globalAlpha=.44*u;
     const v=c.createRadialGradient(proj(player.x,player.y),sightY(player.y)-90,20,480,265,580);
     v.addColorStop(0,'#14202566');v.addColorStop(1,'#05121a');rect(-10,-10,980,560,v);
     c.restore();
   }
   const a=state.art;
   if(a){
     c.save();a?.paint?.(front);c.restore();
     if(player.a){c.save();a?.draw?.(player,player.a,front);c.restore()}
   }
   if(front)for(const m of state.splash)spark(m);
 }
 function flourish(state){
   const f=state.focus,q=f?live-f.stamp:2;
   if(!f||q>=.88)return;
   const a=schoolArtBook[f.form],u=clamp(Math.min((q+.016)/.105,(.88-q)/.27),0,1);
   c.save();c.globalAlpha=Math.sqrt(u);
   c.translate(0,100);if(!softMotion)c.translate(-138*(1-u)**2,0);
   brush(0,0,318,60,'#0b1a1bee');
   brush(0,58,286,2.4,a.gold);
   if(!softMotion){
     c.save();
     c.beginPath();c.moveTo(0,-5);c.lineTo(156,-5);c.lineTo(91,58);c.lineTo(0,58);c.clip();
     c.drawImage(images.cineFaces,[2,0,1][f.form]*512+2,1,507,508,-9,[-34,-16,-38][f.form],146,146);
     c.restore();
   }
   const sx=softMotion?26:136;
   text(sx,16,'绝  学    /    '+a.name,11.5,a.gold);
   text(sx,41,a.super,25.5,paper);
   c.restore()
 }
 return {layer,flourish};
})();
