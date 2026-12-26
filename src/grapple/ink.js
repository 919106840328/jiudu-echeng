// Cut-paper figures use the game's own atlases. Positions are local to the hips,
// shoulder or planted foot. Contact and windup come from the combat clock.
const rowA2=f=>({paper:0,stick:1,shade:2})[f.kind];
const sizeA2=f=>actorHeight[f.kind]/[249,266,273][rowA2(f)];
const phaseA2=(t,start,end)=>clamp((t-start)/(end-start),0,1);
function pathA2(points) {
  c.beginPath();c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  c.closePath();
}
function limbA2(x,y,u,v,r,color,light) {
  c.lineCap='round';
  line(x,y,u,v,'#1c151b',r+3);
  line(x,y,u,v,color,r);
  line(x,y-r*0.26,u,v-r*0.26,light,Math.max(1,r*0.23));
}
function edgeA2(h,r) {
  const p=[];
  for(let i=0;i<26;i++) {
    const a=TAU*i/26, v=r*(1+0.13*Math.sin(h.seed+i*1.77)+0.105*Math.cos(h.seed+i*5.1));
    p.push(Math.cos(a)*v,Math.sin(a)*v*0.83);
  }
  return p;
}
function chipA2(x,y,r,angle,wood,n) {
  const lit=wood?'#edb573':'#c3aea0';
  const base=wood?['#895032','#603324','#b77543']:['#655959','#897d73','#51484d'];
  c.save();c.translate(x,y);c.rotate(angle);
  const w=r*(wood?2.45:1.2);
  poly([-w,0,-w*0.6,-r,w,-r*0.5,w*0.68,r,-w*0.6,r*0.52],'#2e2326');
  poly([-w*0.92,0,-w*0.58,-r*0.91,w*0.9,-r*0.45,w*0.46,r*0.67,-w*0.49,r*0.3],base[n%3]);
  poly([-w*0.92,0,-w*0.58,-r*0.91,w*0.9,-r*0.45,w*0.08,-r*0.18,-w*0.56,-r*0.4],lit);
  c.restore();
}
function craterOriginA2(h) {
  const s=depth(h.y);
  c.translate(proj(h.x,h.y),sightY(h.y)-(h.z+49)*s);
  c.scale(h.dir*s,s);
}
function wallMarkA2(h) {
  c.save();craterOriginA2(h);
  c.globalAlpha=h.fade==null?1:clamp(h.fade/1.6,0,1);
  const r=h.broken?53:43;
  for(let i=0;i<15;i++) {
    const a=i*TAU/15+0.12*Math.sin(h.seed+i*0.9), j=Math.sin(h.seed+i*83.3);
    const far=r+23+j*16;
    c.save();c.rotate(a);
    line(r-13,0,r+8,j*9,'#231c23',4);
    line(r+8,j*9,far+6,-3,'#211d26',2);
    line(r+7,j*9+1,far,-1,'#ffdfaaab',0.9);
    if(i%2===0)line(far-8,3,far+5,j*18,'#2a1a1e',1.8);
    c.restore();
  }
  poly(edgeA2(h,r+9),h.wood?'#bb7c49':'#af9073');
  poly(edgeA2(h,r+5),h.wood?'#59372c':'#54464a');
  poly(edgeA2(h,r),'#281f26');
  poly(edgeA2(h,r-7),'#14141e');
  for(let i=0;i<14;i++) {
    const a=TAU*i/14+0.12*Math.sin(h.seed+i*0.77),l=r+6*Math.cos(h.seed+i*9);
    chipA2(Math.cos(a)*l,Math.sin(a)*l*0.83,4.7+2.6*Math.cos(i*7),a+1.57,h.wood,i);
  }
  if(h.burst>0) {
    const t=h.burst/(h.broken?0.24:0.15);
    c.globalAlpha*=t;
    pool(0,0,112,'#ffbc67');
    for(let i=0;i<12;i++){
      c.rotate(TAU/12);
      const n=(i%2?108:75)*(1.08-t*0.22);
      poly([27,-3,n,0,33,4],i%2?'#ffde98':'#fff7dd');
    }
  }
  c.restore();
}
const oldSceneryA2=background;
background=function(){
  oldSceneryA2();
  for(const h of grappleState.scars) wallMarkA2(h);
};
function embeddedA2(f) {
  const h=f.crater;
  c.save();craterOriginA2(h);
  pinnedBody21(f,h);
  for(let i=0;i<8;i++){
    const a=-1.24+i*0.374;
    chipA2(Math.cos(a)*32-6,Math.sin(a)*33,7+2*Math.sin(i),a+1.45,h.wood,i);
  }
  c.restore();
  if (!grappleState.review && !f.dying && h.age>=0.24) {
    const x=proj(f.x,f.y),y=sightY(f.y)-(h.z+49)*depth(f.y)-72;
    tagA(x,y,targetA(true)===f?'J  破墙重击':'靠近按 J',gold,110,f.pinned/5);
    rect(x-22,y+17,44,4,'#291e20');rect(x-22,y+17,44*f.hp/f.max,4,'#f88764');
  }
}
function debrisA2() {
  if(!grappleState.review) sparks21();
  for(const [i,b] of grappleState.debris.entries()){
    c.save();c.globalAlpha=clamp(b.life*3,0,1);
    chipA2(proj(b.x,b.y),sightY(b.y)-b.z,b.size,b.angle,b.wood,i);c.restore();
  }
}
