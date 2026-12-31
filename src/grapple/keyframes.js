// A2.2. Each key is a separate intact drawing. Atlas coordinates are inclusive
// left/top, exclusive right/bottom, followed by the registration point.
// Hero keys register to the street. Opponent keys register to the ground
// (bent), mask (curled), or centre of mass (carry and recoil).
const shen22=[
  [41,22,345,356,181,350,.333], [411,44,684,356,514,350,.321],
  [756,22,1038,356,898,352,.342], [1142,7,1373,357,1295,353,.333],
  [45,399,306,712,174,706,.322], [416,390,666,716,543,710,.325],
  [751,363,1012,717,896,711,.332], [1112,382,1424,719,1244,711,.331],
  [64,792,282,1073,166,1067,.323], [401,752,648,1074,521,1068,.342],
  [737,755,1038,1073,855,1067,.351], [1100,750,1432,1075,1244,1069,.348]
];
const bridge22=[
  [55,42,487,463,251,456,.247], [566,11,956,464,746,457,.247],
  [1081,29,1493,465,1287,458,.241], [61,563,433,999,252,992,.237],
  [547,490,880,1001,749,994,.24], [1025,565,1519,1001,1254,993,.236]
];
const receive22=[
  [[34,60,337,359,196,355],[363,26,651,337,423,97],
   [651,59,1085,311,874,175],[1097,35,1438,363,1259,177]],
  [[29,393,330,715,199,709],[358,368,618,665,431,433],
   [623,386,1085,662,862,505],[1096,363,1437,711,1265,502]],
  [[42,759,341,1070,193,1063],[365,714,623,1025,418,795],
   [625,736,1085,988,856,851],[1097,711,1431,1074,1266,859]]
];
const foeScale22=[[.30,.288,.265,.29],[.306,.30,.282,.305],[.307,.30,.277,.303]];
function key22(name,key,x,y,s,angle=0,actor10=null) {
  const [l,t,r,b,ox,oy]=key;
  c.save();
  c.translate(x,y);
  if(angle)c.rotate(angle);
  const robe=outfit10.render(actor10,name,0,key);
  if(robe)c.drawImage(robe,(l-ox)*s,(t-oy)*s,(r-l)*s,(b-t)*s);
  else c.drawImage(images[name],l,t,r-l,b-t,(l-ox)*s,(t-oy)*s,(r-l)*s,(b-t)*s);
  c.restore();
}
function hero22(i,x=0,y=0) {
  const frame=shen22[i];
  key22('shenyan',frame,x,y,frame[6]);
}
function link22(i,x=0) {
  const frame=bridge22[i];
  key22('bridge',frame,x,0,frame[6]);
}
function foe22(f,i,x,y,angle=0) {
  const row=rowA2(f);
  key22('receivers',receive22[row][i],x,y,foeScale22[row][i],angle,f);
}
// No whole-figure crossfades. A key is held until the next change of
// silhouette. Only the airborne character follows a continuous arc.
function knee22(g,t) {
  const n=Math.round(t), f=g.f;
  const [x,y,angle]=curve21([
    [0,76,0,0],[2,77,0,-.04],[4,80,0,-.15],[5,79,-1,-.14],
    [6,45,-78,-.07],[7,38,-82,0],[8,28,-90,.04],[10,30,-93,.09],
    [12,43,-85,.13],[13,47,-78,.15],[14,77,-3,-.08],[16,74,0,-.06],[18,76,0,0]
  ],n);
  foe22(f,n>=6&&n<14?1:0,x,y,angle);
  const striking=n>=5&&n<14;
  if(n<2||n>=16) hero22(0);
  else if(n<5||n>=14) link22(0);
  else if(n===5||n===13) link22(1);
  else if(n>=8&&n<11) hero22(3,9);
  else hero22(2);
  if(striking && n<12) {
    c.save();c.globalAlpha=.78*clamp((12-t)/5,0,1);
    const q=easeA2((t-4)/4);
    ribbon(4,-42,45,1.22-q*1.72,1.01,4,.9,'#ffb757d4',-1);
    ribbon(4,-42,47,1.19-q*1.72,.87,1.5,.9,'#fff3b2',-1);
    c.restore();
  }
}
// During the lift both actors are painted from one root. The masked fighter
// first clears the right edge of the hero's head, then travels above it.
// There is never a y-sort flip halfway through the carry.
const hoist22=[
  [0,76,0,0],[2,78,0,-.06],[3,80,-1,-.12],
  [4,39,-82,.04],[5,37,-91,.14],
  [6,54,-111,.20],[7,33,-113,.16],[8,14,-114,.12],
  [9,1,-121,.06],[10,0,-125,.01],[11,7,-127,.02],[12,17,-133,.11]
];
function carry22(f,t) {
  const [x,y,a]=f.flight.cast?streetTurn.hoist(f.flight,t):curve21(hoist22,t);
  foe22(f,t<3.5?0:t<5.5?1:2,x,y,a);
}
function turn22(p) {
  const t=Math.round(action21.toss.end+1-p.toss*60);
  const carried=foes.find(f=>f.flight&&!f.flight.free);
  if(carried&&(carried.flight.sweep||p.gripCast)&&streetCarry.windup(p,t,carried))return;
  if(carried) carry22(carried,carried.flight.t*60);
  const cast=p.boxCast||p.gripCast;
  if(cast&&streetTurn.pose(cast,t,!!p.gripCast))return;
  if(t<2) hero22(0);
  else if(t<=3) link22(0);
  else if(t<=5) link22(2);
  else if(t<=7) link22(3);
  else if(t===8) hero22(5);
  else if(t<=9) hero22(6);
  else if(t<=12) link22(4);
  else if(t<=15) hero22(7,4);
  else if(t<=19) link22(5);
  else if(t<=21) link22(0);
  else if(t<=23) hero22(0);
  else stamp('hero',0,.402,1,6);
  if(t>=10 && t<=18 && !softMotion) {
    c.save();c.globalAlpha=clamp((18-t)/5,0,1);
    const end=-2.78+phaseA2(t,9,16)*2.65;
    ribbon(5,-70,81,end,1.22,5,.96,'#edab53b0');
    ribbon(5,-70,84,end,1.05,1.7,.96,'#fff4c9d6');
    c.restore();
  }
}
function finish22(a) {
  const n=Math.round(a.t*60);
  const high=a.finish.crater.back;
  if(n<2) stamp('hero',0,.402,1,6);
  else if(n<=6) hero22(8,-5);
  else if(n<=9) hero22(9,-2);
  else if(n<=11) hero22(10);
  else if(n<=15) hero22(11,2);
  else if(n<=18) hero22(10);
  else if(n<=21) hero22(9);
  else stamp('hero',0,.402,1,6);
  if(n>=9 && n<=16) {
    c.save();c.globalAlpha=clamp((16-n)/4,0,1);
    const end=.90-1.11*phaseA2(n,8,11);
    ribbon(2,high?-98:-93,58,end,1.09,7,.99,'#eda23cab',-1);
    ribbon(3,high?-98:-93,60,end,.94,2,.99,'#ffe9b7',-1);
    c.restore();
  }
}
