'use strict';
// Each registration is [left,top,right,bottom,pivotX,pivotY,scale].
// The elite is grounded at the heel line. In a clinch the registration
// moves to the brow, then to the mass centre when the throw goes free.
const iron3=[
  [20,1,307,359,166,350,.383],[372,1,659,359,515,347,.378],
  [740,38,1051,358,895,346,.396],[1121,34,1413,357,1236,347,.366],
  [13,362,338,718,177,708,.406],[343,415,715,717,493,707,.397],
  [721,409,1028,718,869,709,.402],[1039,403,1448,716,1198,707,.403],
  [0,723,332,1085,175,1070,.39],[333,784,730,1085,481,1068,.40],
  [716,723,1016,1085,872,1070,.384],[1034,728,1448,1085,1189,1070,.39]
];
const fallen3=[
  [8,17,383,435,205,421,.273],[417,0,782,402,478,162,.262],
  [738,45,1326,385,1013,209,.271],[1321,14,1774,438,1542,192,.27],
  [2,458,391,864,75,846,.266],[408,441,782,868,479,846,.255],
  [785,505,1196,859,875,838,.273],[1205,651,1773,870,1504,848,.272]
];
const wings3=[
  [12,104,371,384,206,363,.346],[422,37,826,380,638,360,.35],
  [843,62,1361,330,1080,304,.34],[1309,66,1753,384,1510,364,.35],
  [5,418,387,861,198,849,.35],[433,404,831,841,645,823,.353],
  [862,420,1302,798,1081,780,.35],[1317,570,1764,866,1543,846,.356]
];
const sourceKey3=key22;
function sheet3(name,atlas,n,x=0,y=0,roll=0,anchor){
  const k=atlas[n],s=k[6];
  c.save();c.translate(x,y);
  if(roll)c.rotate(roll);
  c.scale(s,s);c.translate(-(anchor??k[4]),-k[5]);
  // The neighbouring figure's sleeve, boot or fingertips can cross a square.
  if(name==='react'&&(n===1||n===2)){
    pathA2(n===1?[417,0,782,0,782,250,702,348,702,403,417,403]:
      [788,42,1326,42,1326,390,738,390,738,267,788,249]);c.clip();
  }
  if(name==='trainer'&&(n===9||n===10)){
    pathA2(n===9?[333,784,695,784,695,894,730,894,730,1086,333,1086]:
      [716,723,1016,723,1016,1086,743,1086,743,900,716,900]);c.clip();
  }
  if(name==='boss'&&(n===2||n===3)){
    pathA2(n===2?[843,62,1361,62,1361,198,1318,252,1318,333,843,333]:
      [1373,66,1753,66,1753,384,1309,384,1309,267,1346,249,1361,199]);c.clip();
  }
  const [l,t,r,b]=k;c.drawImage(images[name],l,t,r-l,b-t,l,t,r-l,b-t);c.restore();
}
const oldReceive3=foe22;
foe22=function(f,i,x,y,angle=0){
  if(f.rank!=='elite')return oldReceive3(f,i,x,y,angle);
  sheet3('react',fallen3,i,x,y,angle);
};
key22=function(name,k,x,y,s,angle){
  if(lab.grip?.f.rank==='elite'&&(name==='hurt23'||name==='drag23')){
    const walking=name==='drag23';
    const variant=(walking?drag23:hurt23).indexOf(k)%4;
    const i=walking?[4,0,5,0][variant]:[0,4,5,6][variant];
    const anchor=i===0?86:undefined;
    sheet3('react',fallen3,i,x,y,0,anchor);return;
  }
  sourceKey3(name,k,x,y,s,angle);
};
function ironPose3(f){
  const a=f.a;
  if(f.dying||f.z>2||f.knock>0){
    c.scale(f.recoil||-f.dir,1);
    if(f.z>2)sheet3('react',fallen3,3,0,-f.z-49,-.18);
    else sheet3('react',fallen3,7);
    return;
  }
  if(f.reacting){
    const why=f.reacting.kind,t=f.reacting.t/f.reacting.life;
    c.scale(f.reacting.d,1);
    if(why==='gut')sheet3('react',fallen3,0);
    else sheet3('react',fallen3,3,3,-60,-.27*Math.sin(t*Math.PI));
    return;
  }
  c.scale(f.dir,1);
  if(!a){
    const low=openHoldsH(f);
    const rest=f.recover3-live;
    let key=low?3:f.walking&&Math.sin(f.walk)>0?1:0;
    if(rest>0&&!low)key=rest>.29?({anvil:5,wheel:11,ram:7}[f.coolPose3]??2):2;
    sheet3('trainer',iron3,key,0,low?1.3*Math.sin(live*8):Math.sin(ambient*4));
    return;
  }
  const edge=a.t-a.wind,u=clamp((edge+.085)/.17,0,1);
  let frame=0;
  if(a.id==='anvil')frame=a.t<.15?2:edge<-.043?4:5;
  if(a.id==='ram')frame=a.t<.15?2:edge<-.045?6:7;
  if(a.id==='wheel'){
    if(a.beat)frame=edge<-.35?9:edge<-.06?10:11;
    else frame=a.t<.14?2:edge<-.05?8:9;
  }
  sheet3('trainer',iron3,frame);
  if(edge<-.025){
    const pos={2:[33,-53],4:[-54,-112],6:[44,-58],8:[-59,-70],10:[-51,-98],9:[89,-18]}[frame];
    if(pos){c.save();c.globalAlpha=.35+.6*clamp(a.t/a.wind,0,1);
      pool(...pos,edge<-.15?10:19,'#ffb34d');diamondH(...pos,edge<-.15?4:9,'#ffedab');c.restore()}
  }
  if(!softMotion&&edge>=-.085){
    c.save();c.globalAlpha=Math.sin(u*Math.PI);
    if(a.id==='ram'){
      poly([11,-49,110,-69,47,-70],'#ffbc5dbe');line(52,-65,110,-68,'#ffecb3',3);
    }else{
      const smash=a.id==='anvil',arc=smash?-1.35+u*2.35:-1.6+u*3.1;
      const ratio=smash?.92:a.beat?.45:.26;
      const h=smash?-73:a.beat?-82:-22;
      ribbon(2,h,105,arc,1.77,12,ratio,'#ff9b37cf');
      ribbon(2,h,109,arc,1.41,3,ratio,'#ffefa9');
    }
    c.restore();
  }
}
function wingPose3(f){
  const a=f.a,d=f.dir,rest=f.recover3-live;
  const id=a?.id||f.coolPose3;
  const edge=a?a.t-a.wind:0;
  c.scale(d,1);
  if(!a){
    if(id==='rain'||rest<.15)return sheet3('boss',wings3,0);
    return sheet3('boss',wings3,id==='dive'?7:3);
  }
  let frame;
  if(id==='skim'){
    frame=edge<-.19?0:edge<-.012?1:edge<.293?2:3;
    if(frame===2&&!softMotion){
      for(let j=2;j>0;j--){
        c.save();c.globalAlpha=.12/j;sheet3('boss',wings3,2,-j*24,-16);c.restore();
      }
      ribbon(-13,-52,92,0,2.1,8,.35,'#cfffffd5');
    }
  }else if(id==='dive')frame=a.t<.24?4:edge<-.32?5:edge<-.025?6:7;
  else frame=edge<-.62?4:edge<-.08?5:3;
  sheet3('boss',wings3,frame,0,-f.z-(frame===2?16:0));
}
const otherPose3=fighterPose;
fighterPose=function(f,info){
  if(f.rank==='elite'&&!f.flight&&!f.exit21){
    c.save();ironPose3(f);c.restore();return;
  }
  if(f.boss&&!f.dying&&(f.a?.form3||(!f.a&&f.coolPose3&&f.recover3>live))){
    c.save();wingPose3(f);c.restore();return;
  }
  otherPose3(f,info);
};
// The ground trace and collision read the same locked origin, end and lane.
// Draw under every actor, before depth sorting, so a lane never hides feet.
function telegraph3(f){
  const a=f.a,m=a.move,d=a.dir;
  const q=clamp((a.t-(a.beat?m.wind+m.active:0))/(a.wind-(a.beat?m.wind+m.active:0)),0,1);
  const close=a.wind-a.t<=.16,detail=close?'#fff5b9':f.boss?'#93fffc':'#ffb871';
  const base=f.boss?'#0c4a60a6':'#6d21158c';
  c.save();
  if(a.id==='dive'||a.id==='rain'){
    for(const mark of a.marks||[a.mark]){
      const u=proj(mark,a.lane),v=sightY(a.lane);
      ellipse(u,v,m.reach,m.lane,base);
      ellipse(u,v,m.reach,m.lane,'#ffe7a4',false,1.55);
      ellipse(u,v,m.reach*(1-q),m.lane*(1-q),detail,false,2);
      diamondH(u,v,7,detail);
      if(a.id==='rain'){
        const z=16+150*(1-portionH(q,.56,1));
        line(u,v-z,u,v-5,'#ffdb956f',1.25);
        plumeH(u,v-z,.84,Math.PI*.52,.97);
      }
    }
  }else{
    const sweep=a.id==='skim';
    const left=a.beat?-m.reach:sweep?-12:-14;
    const right=(sweep?abs(a.to-a.from):0)+m.reach+(a.beat?7:0);
    const origin=sweep?a.from:a.to;
    const l=proj(clamp(origin+d*left,15,scene.width-15),a.row);
    const r=proj(clamp(origin+d*right,15,scene.width-15),a.row);
    c.translate(l,sightY(a.row));c.scale(d,1);
    const w=abs(r-l),h=m.lane;
    poly([0,-h,w-9,-h,w,0,w-9,h,0,h],base);
    for(const side of [-1,1]){
      line(0,side*h,w-9,side*h,detail,1);
      line(w-9,side*h,w,0,detail,1.35);
    }
    line(0,0,w*q,0,detail,2);
    for(let i=1;i<=3;i++){
      const n=(w-14)*i/4;
      line(n,-5,n+6,0,detail,1.5);line(n,5,n+6,0,detail,1.5);
    }
  }
  c.restore();
}
