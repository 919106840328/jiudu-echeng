// A2.3. Intact drawings, no joint overlays. Each rectangle is followed by
// the horizontal registration point, ground line, scale and (hero) grip X.
// Enemy drawings are registered at the point where fingers meet headgear.
const hold23=[
  [36,19,334,354,178,348,.335,301],[385,24,696,354,533,348,.335,662],
  [741,26,1057,354,889,347,.335,1020],[1086,36,1424,354,1228,347,.339,1396],
  [42,384,338,711,178,704,.335,305],[396,382,702,711,537,705,.335,669],
  [742,394,1056,711,880,705,.335,1021],[1090,416,1433,711,1221,705,.335,1402],
  [16,745,352,1074,184,1066,.334,315],[411,740,700,1074,548,1068,.334,669],
  [737,748,1067,1074,897,1066,.334,1036],[1131,740,1424,1074,1254,1067,.334,1395]
];
const elbow23=[
  [40,12,468,493,242,486,.231,422],[527,8,997,493,755,486,.231,945],
  [1050,27,1505,492,1263,484,.235,1454],[13,538,526,979,209,972,.239,481],
  [498,551,1014,980,693,972,.237,965],[1000,585,1529,981,1174,973,.232,1480]
];
const hurt23=[
  [36,39,353,366,94,360,.285],[383,46,676,366,442,360,.286],
  [735,12,1027,368,781,362,.275],[1092,67,1422,369,1154,363,.292],
  [35,378,346,713,86,707,.288],[384,386,663,715,445,709,.29],
  [720,370,1010,714,777,710,.283],[1085,416,1443,718,1144,711,.29],
  [48,731,342,1076,92,1069,.287],[390,731,688,1076,433,1069,.287],
  [706,717,1054,1077,770,1070,.278],[1090,767,1441,1076,1151,1069,.295]
];
const drag23=[
  [35,45,354,359,101,352,.301],[396,32,689,362,480,355,.299],
  [737,40,1069,361,809,354,.30],[1123,57,1419,363,1184,356,.303],
  [32,397,354,707,100,700,.30],[384,388,687,708,481,701,.297],
  [721,389,1079,709,803,702,.297],[1122,398,1421,709,1181,702,.302],
  [37,752,354,1064,87,1057,.30],[379,732,674,1068,452,1061,.296],
  [717,749,1065,1068,773,1061,.299],[1123,751,1420,1069,1171,1062,.302]
];
// Keep neighbouring shoes and fingertips out of the three overlapping crops.
function paintHold23(frame,x) {
  const special=frame>=12, k=special?elbow23[frame-12]:hold23[frame];
  const crop=frame>=15;
  if(crop){
    c.save();c.translate(x,0);c.scale(k[6],k[6]);c.translate(-k[4],-k[5]);
    const l=frame===17?1015:k[0],r=frame===15?497:frame===16?1001:k[2];
    pathA2([l,k[1],k[2],k[1],k[2],892,r,906,r,k[3],k[0],k[3],k[0],917,l,896]);
    c.clip();c.translate(k[4],k[5]);c.scale(1/k[6],1/k[6]);c.translate(-x,0);
  }
  key22(special?'elbow23':'hold23',k,x,0,k[6]);
  if(crop)c.restore();
}
// The feet advance according to distance travelled, never render-frame time.
// An idle captive can try to pry a hand away, but cannot move the player.
function stride23(g,dx,dy) {
  const dist=Math.hypot(dx,dy*1.3);
  g.moving=dist>.01 && !g.beat;
  if(g.moving){
    const foot=Math.floor((g.travel+24)/36);
    g.travel+=dist;
    if(Math.floor((g.travel+24)/36)!==foot)
      cue23('step',.23,foot%2?.94:1.04);
    g.rest=0;
  } else if(!g.beat) {
    g.rest++;
    if(g.rest>13 && (g.rest+rowA2(g.f)*5)%48===15) cue23('cloth',.10,.81);
  }
  else g.rest=0;
}
function clinchPose23(g) {
  const n=Math.round(stepTime21(g)), row=rowA2(g.f);
  let frame=0, variant=0, struggle=false, offset=0, pull=0;
  if(g.beat && g.count===1) {
    // Retract / drive the short fist / compress / retract. The enemy folds
    // on contact and stays folded for two drawings after the fist retracts.
    frame=n<1?0:n<3?1:n===3?2:n<7?3:n<=9?2:0;
    variant=n>=4&&n<=9?1:0;
    offset=curve21([[0,0],[2,-4],[4,4],[6,6],[9,2],[13,0]],n)[0];
    pull=curve21([[0,0],[3,-3],[4,-9],[6,-4],[10,-1],[13,0]],n)[0];
  } else if(g.beat && g.count===3) {
    frame=[0,4,12,5,13,14,15,16,17,17,7,6,4,0][n]??0;
    variant=n<=1?0:n<=5?2:n===6?0:n<=11?3:n<=13?1:0;
    offset=curve21([[0,0],[4,-4],[6,5],[9,8],[12,3],[16,0]],n)[0];
    pull=curve21([[0,0],[4,1],[6,-12],[9,-14],[11,-6],[14,0]],n)[0];
  } else if(g.moving) {
    const step=g.travel/18;
    frame=8+(Math.floor(step)%4);
    // Opponent resists on one heel, then catches up just after the step.
    variant=(Math.floor(step+.68)+3)%4;
    struggle=true;
    offset=2.1*Math.sin(TAU*step/2);
    pull=Math.cos(TAU*step/2)*2;
  } else if(g.rest>13) {
    const beat=(g.rest+row*5)%48;
    if(beat<27){
      variant=beat<8?0:beat<15?1:beat<22?2:3;
      struggle=true;
      pull=1.6*Math.sin(beat*Math.PI/14);
    }
  }
  const k=frame>=12?elbow23[frame-12]:hold23[frame];
  const palm=(k[7]-k[4])*k[6]+offset;
  const target=(struggle?drag23:hurt23)[row*4+variant];
  const gather=(1-easeA2(g.age/.095))*clamp((g.fromX-player.x)*player.dir-68,-12,7);
  return {frame,offset,target,headX:palm+pull+gather,struggle,n};
}
function clinch23(g) {
  if(g.pivot)return streetCarry.pair(g);
  if(g.beat>0 && g.count===2) return knee22(g,stepTime21(g));
  const {frame,offset,target,headX,struggle,n}=clinchPose23(g);
  key22(struggle?'drag23':'hurt23',target,headX,0,target[6],0,g.f);
  paintHold23(frame,offset);
  if(g.beat && g.count===3 && n>=5 && n<=9 && !softMotion){
    c.save();c.globalAlpha=.72*clamp((10-n)/4,0,1);
    ribbon(4,-74,49,-.58+1.62*phaseA2(n,4,8),.99,4,.93,'#ffdc97d9');
    c.restore();
  }
}
function shouldersA2(f,info) {
  c.save();c.scale(f.dir,1);
  if(f.a?.finish) finish22(f.a);
  else if(f.a?.kind==='grab') stamp(f.a.t<0.042?'boxing':'hero',f.a.t<0.042?4:13,0.408,1,7);
  else if(grappleState.grip) clinch23(grappleState.grip);
  else if(f.toss>0) turn22(f);
  else c.scale(f.dir,1);
  c.restore();
}
