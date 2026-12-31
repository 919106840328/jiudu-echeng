// 君子湖 · 解壶。所有关节与弧线使用 hero 第一格的原画坐标，朝向在脚底统一翻转。
const drinkPose = (() => {
  const ink = '#251417', sepia = '#632d20', gold = '#ffe093';
  const mix = (a, b, t) => a + (b - a) * t;
  function ease(a, b, x) {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function point([x, y], a, u, v) {
    return [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)];
  }
  function between(a, b, t) {
    return [mix(a[0], b[0], t), mix(a[1], b[1], t)];
  }

  function brush(c) {
    function shape([x,y,...parts], fill, stroke, width = 2.25) {
      c.beginPath();
      c.moveTo(x, y);
      for (const part of parts) {
        if (part.length === 2) c.lineTo(...part);
        else if (part.length === 4) c.quadraticCurveTo(...part);
        else c.bezierCurveTo(...part);
      }
      if (fill) { c.closePath(); c.fillStyle = fill; c.fill(); }
      if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
    }
    function cut(edge) {
      c.save();
      shape(edge);
      c.clip();
      c.drawImage(images.hero, 51,10,193,291, 51,10,193,291);
      c.restore();
    }
    function shade(x, y, u, v, ...colors) {
      const g = c.createLinearGradient(x, y, u, v);
      colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
      return g;
    }
    function dot(x, y, a, b, col) {
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(x, y, a, b, 0, 0, Math.PI * 2);
      c.fill();
    }
    function pivot(x,y,rot) {
      c.translate(x, y);
      c.rotate(rot);
      c.translate(-x, -y);
    }
    return {c, shape, cut, shade, dot, pivot};
  }


  // 支撑脚不移，提膝一式先换重心，再屈膝独立。
  function leg({c,cut,shape,shade,pivot}, side, hips, seat, extra, kneeLift, braking, folded) {
    const left=side<0;
    const up=left?0:kneeLift, ax=left?97:195;
    // The supporting sole stays planted. The other heel folds back under the thigh.
    // 先落重脚再收游脚。收步时鞋底在空中完成横移，触地后不再拖行。
    const plant=left===folded;
    const step=plant?ease(.48,1,braking):braking;
    const travel=ease(.19,1,step);
    const x=ax-25*up+travel*(folded?(left?16:-21):side*17);
    const y=272-60*up-step*(plant?10:(left?23:29));
    const bend=side*(.053*seat+.077*extra)+.595*up+step*(left?.25:-.13);
    c.save(); c.translate(x-ax,y-272);
    c.save(); pivot(ax,272,.42*up+step*(plant?(left?.19:-.23):(left?.55:-.25)));
    cut(left?[60,267,[141,267],[141,301],[60,301]]:[163,266,[241,266],[241,301],[163,301]]);
    c.restore();
    pivot(ax,272,bend);
    // 绑腿始于裤脚里面，旋膝时不露出原站姿的矩形边。
    cut(left?[85,232,[115,232],[124,240],[114,261],[104,276],[78,272]]:
      [166,232,[205,232],[216,273],[184,278]]);
    c.restore();
    const knee=point([x,y],bend,left?10:-8,-43);
    const joint=[hips[0]+side*10,hips[1]+26];
    const u=knee[0]-joint[0], v=knee[1]-joint[1], l=Math.hypot(u,v);
    c.save(); c.translate(...joint); c.rotate(Math.atan2(v,u)); c.scale(1,-side);
    shape([-9,-16,[1,-25,l*.5,-25,l-7,-24],[l+8,-25,l+15,-14,l+15,-6],
      [l+25,3,l+15,13],[l+11,23,l+2,22],[l-9,26,l-19,20],
      [l-28,22,l-30,18],[3,14,-10,10],[-17,8,-17,-8,-9,-16]],
      shade(0,-24,1,23,'#161321','#3a3341','#423949','#2a2534','#14131f'),ink,2.55);
    shape([l-30,16,[l-17,16,l-2,12,l+3,-2],[l+1,10,l-7,14],[l+8,11,l+13,3],
      [l+11,15,l,19,l-12,20]],'#191622');
    shape([l-12,-18,[l-3,-24,l+12,-14,l+9,-3],[l+3,-11,l-6,-14,l-11,-9]],'#61505285');
    shape([l-40,5,[l-15,9,l-9,-5],[l-16,9,l-29,11]],'#28222d');
    shape([l-16,-21,[l-1,-11,l+11,-19],[l+6,-12,l-4,-12],[l+2,-7,l+13,-10],
      [l+5,-3,l-10,-8,l-16,-21]],'#604f56a6');
    shape([l+8,-10,[l+12,4,l-3,7],[l+3,1,l-9,-3],[l+4,-1,l+8,-10]],'#342939a9');
    shape([l-39,10,[l-27,16,l-12,14],[l-24,20,l-34,17]],'#17151f');
    shape([l-17,15,[l-6,14,l-3,10]],null,'#524759',1.9);
    shape([l+2,-16,[l+5,-10,l+10,-8]],null,'#86716485',1.4);
    c.restore();
  }

  function lower(b,r) {
    const {c,cut,shape,shade,pivot}=b;
    const {hips,angle,seat,extra,loose,d}=r;
    c.save();
    c.translate(...hips); c.rotate(angle*.16); c.translate(-157,-159);
    shape([125,181,[132,155],[173,150],[185,181],[175,199],[141,198]],
      shade(157,164,157,202,'#1d1720','#3e3542','#191623'),ink);
    c.restore();
    for(const side of [1,-1]){
      leg(b,side,hips,seat,extra,r.kneeLift,r.braking,r.folded);
    }
    c.save();
    c.translate(...hips); c.rotate(angle*.22); c.translate(-157,-159);
    shape([124,161,[138,153],[173,148],[183,167],[177,182],[134,189]],'#661e1d',ink);
    shape([126,174,[151,159,173,168],[177,182],[148,198],[128,184]],'#27191e');
    c.save();
    pivot(171,163,-.31*seat-.14*extra+loose*.68);
    shape([157,155,[177,157],[201,197],[177,208],[166,182]],'#832525',ink);
    cut([163,166,[193,166],[207,196],[178,208],[171,193]]);
    c.restore();
    c.save();
    pivot(133,166,.32*seat+.17*extra+loose*.69);
    shape([122,162,[149,165],[136,216],[94,202],[110,186]],shade(111,172,129,212,'#40171a','#892422','#b03927','#4e1415'),ink);
    shape([96,201,[101,197],[131,208],[146,165],[150,164],[137,216]],'#d98e30',ink,1.4);
    shape([127,209,[134,211],[140,193]],null,'#ffe58d',1.6);
    shape([103,199,[111,191,115,178],[121,170],[133,167],[120,178,117,191]],'#481b1a');
    shape([110,193,[119,185,120,177],[127,174],[120,190,121,196]],'#99322a');
    shape([123,172,[139,170,147,163]],null,'#d4502c',2.4);
    shape([109,193,[113,184,116,182],[107,194,105,195]],'#ba5e33');
    shape([122,183,[127,181,131,175],[123,187,125,196]],'#671d1f');
    shape([127,201,[130,198],[131,194],[135,197],[134,200],[131,199],[132,204]],'#d4832d');
    c.restore();
    pivot(158,165,loose+.16*seat);
    cut([153,164,[164,163],[167,207],[166,215],[160,222],[150,218],[149,213],[151,205]]);
    c.restore();
  }

  function body({cut,shape,shade}, swallow) {
    shape([122,114,[132,98],[149,94],[174,108],[178,152],[172,166],[119,167]],
      shade(121,138,174,127,'#511319','#a93027','#4e181b'), ink);
    shape([131,100,[139,84],[156,78],[161,97],[166,105],[158,123],[144,115]],
      shade(137,97,160,91,'#aa5129','#ed9560','#ffcb8b'), ink);
    shape([140,83,[160,85],[158,94,160,99+swallow],[157,104],[151,96,146,95]],
      shade(150,88,153,103,'#60231b','#a94229','#ce6c40'));
    shape([155,98,[159+swallow,103,157,108]],null,'#ffc38b',1.6);
    cut([126,105,[129,88],[140,94],[144,101],[153,104],[161,96],[171,98],
         [186,108],[181,130],[179,150],[176,155],[176,167],[142,169],[132,168],
         [139,161,142,152,138,143],[132,140],[125,128]]);
    shape([121,143,[125,147,130,148],[123,141],[138,146],[142,153],[122,156]],'#431820');
    shape([126,147,[135,149,138,152]],null,'#af432b',1.5);
    shape([118,155,[131,153],[145,154],[143,168],[118,168]],
      shade(132,154,132,168,'#2b241a','#838b46','#293820','#69763c','#1b201c'), ink, 1.6);
    cut([139,155,[148,151],[164,152],[175,155],[176,167],[150,171],[136,168]]);
  }


  // 发带分两绺，起身时梢端迟滞，身子后弓时从后手上方掠过。
  function streamers({c,shape,shade}, knot, {loose,flare,extra,pitch}) {
    c.save(); c.translate(...knot);

    const arc=flare*34+extra*12;
    for(let i=0;i<2;i++){
      const x=-67+12*i-flare*(20-8*i)-extra*8;
      const y=24+25*i-arc*(1.04+.12*i)-loose*(33-13*i)+pitch*5;
      const a=-20-6*i, b=19+i*10-arc*.23+loose*(17-8*i);
      const u=x*.68+7*i, v=y-19-i*7+loose*9-8*flare;
      const g=shade(x,y,0,0,'#8b1f23','#cc422a','#982120','#551318');
      shape([3,-5,[a,b-9,u,v-6,x,y+3],[x+7,y+1],[x+12,y+4],
        [u+3,v+10,a,b+6,3,5]],g,'#651e21',1.8);
      shape([1,-4,[a,b-6,u,v-4,x+4,y-1],[u,v+3,a,b-2,0,0]],'#ef733c60');
      shape([2,4,[a,b+3,u+6,v+9,x+12,y+1]],null,'#65191dda',1.7);
    }
    c.restore();
  }

  function face({c,cut,shape,shade,dot}, blush, blink) {
    shape([111,65,[118,61,124,54],[122,62,116,64]],'#4a1b19');
    shape([122,54,[123,60,128,70],[126,63,129,54]],'#281620');
    shape([121,64,[126,81,123,83],[129,81,132,93],[135,88,137,94],[143,80],[130,67]],'#25181a');
    cut([88,10,[209,10],[209,96],[165,96],[155,95],[145,89],[141,83],[137,89],
         [127,86],[120,80],[118,66],[121,62],[123,57],[120,57],[114,63],[109,60],[88,54]]);
    eyelids({c,shape,shade},blink);
    if (blush > .01) {
      c.save(); c.globalAlpha *= blush;
      const g = c.createRadialGradient(158,80,0,158,80,10);
      g.addColorStop(0,'#d53724ce'); g.addColorStop(1,'#f4451800');
      dot(158,80,11,7,g);
      for (let i=0;i<3;i++) shape([155+i*3,79,[154+i*3,82]],null,'#b33727ae',1.15);
      dot(160,79,1.6,.88,'#ffdeaed4');
      c.restore();
    }
  }

  function sleeve({c,shape,shade}, from, to, rear) {
    const [x,y] = from, dx=to[0]-x, dy=to[1]-y, len=Math.hypot(dx,dy);
    c.save();
    c.translate(x,y);
    c.rotate(Math.atan2(-dx,dy));
    const l = len - 8;
    if (rear) c.scale(-.89,1);
    shape([-10,l+6,[-14,l],[-11,l-13],[10,l-13],[13,l+6],[9,l+16,0,l+17],[-12,l+17,-10,l+6]],
      shade(-10,l,13,l,'#7f3727','#f69a64','#d06e43','#5f251c'),ink);
    shape([-17,l,[-15,l-7,-17,l-10],[-14,l-15,-15,4,-14,-2],
      [-11,-20,12,-17,15,-4],[18,5,12,l-15,16,l-11],[14,l-8],[18,l+3],[1,l-5,-17,l]],
      shade(-16,0,15,1,'#651c1d','#a1342d','#b53929','#752021','#391417'), ink);
    shape([-12,1,[-9,-10,4,-14,12,-4],[3,-8,-1,-7,-12,1]],'#ea9253');
    shape([-7,-5,[-2,-7,2,-6]],null,gold,1.45);
    shape([-12,0,[-13,5,-11,9],[-11,3,-7,0]],'#de715650');
    shape([5,-5,[15,1,9,11],[10,2,5,-5]],'#63131d');
    shape([3,4,[5,8],[6,13]],null,'#d2463280',1.25);
    shape([-12,l-11,[-9,l-18,-1,l-14],[1,l-11],[-3,l-13,-12,l-11]],'#d75c37bb');
    shape([-13,l-4,[-5,l-10,5,l-8],[-5,l-11,-9,l-18],[-3,l-15,3,l-17,9,l-11],[7,l-21,12,l-26],[15,l-6]],'#44151bbc');
    shape([-16,l-8,[-5,l-12,10,l-11,16,l-5],[18,l+3],[1,l-4,-17,l+1]],
      shade(-16,0,17,0,'#763419','#e69930','#f9c657','#914120','#43170e'),ink,1.7);
    shape([-9,l-7,[1,l-9,9,l-6]],null,'#ffe79b',2);
    shape([-5,l-9,[-1,l-5],[4,l-9],[0,l-3]],'#ffdc64');
    c.restore();
  }

  function forearm({c,shape,shade}, elbow, wrist, rear) {
    const x=wrist[0]-elbow[0], y=wrist[1]-elbow[1], l=Math.hypot(x,y);
    c.save();
    c.translate(...elbow);
    // When the rear fist points towards the viewer, the wrap becomes a narrow cuff.
    // Fade the winding before its projected length reaches zero.
    if(rear)c.globalAlpha*=ease(2,11,l);
    c.rotate(Math.atan2(y,x));
    if (rear) c.scale(1,.91);
    shape([-5,0,[-7,-8,-3,-12,6,-12],[l*.6,-11,l-2,-8],[l+3,-7],[l+3,7],
      [l*.64,9,4,11],[-3,12,-6,9,-5,0]],shade(1,-12,1,12,'#aa8465','#fff7dd','#fffef1','#c6b39c','#746058'),ink,2.1);
    for(let i=0;i<4;i++){
      const t=i/4, a=t*l, h=10.9-t*3, k=i===2?5:-5;
      shape([a+3,-h,[a+k,0,a+1,h]],null,'#644b40',1.65);
      shape([a+4,-h+1,[a+2+k,-2,a+2,3]],null,'#fffef8',2.2);
      shape([a,5,[a+2,7,a+7,4],[a+2,h]],'#866b5f9e');
    }
    c.restore();
  }

  function eyelids({c,shape,shade},v){
    if(v<=0)return;
    c.save();
    c.globalAlpha*=ease(0,.32,v);
    const y=70+2.15*v,h=67.6+7.77*v,corner=71.5+1.14*v;
    const skin=shade(158,67,158,76,'#803522','#d97e51','#f9ab76');
    shape([155,69.8,[159.2,67,166.7,68.7,170.1,70.9],[170.1,corner],
      [167.1,h+4.3*v,159,h+4.2*v,155,y]],skin);
    const closed=ease(.53,.965,v);
    if(closed){
      c.save();c.globalAlpha*=closed;
      shape([155.9,72.2,[162.3,73.1,169.5,72.5],[168.8,75.9,164.7,77.3,162.3,77.1],
        [157.5,77.2,156,74.7,155.9,72.2]],shade(161,72,161,77.1,'#ec975f','#f5a86d','#f3a06b'));
      c.restore();
    }
    // The dark edge follows the top eyelid instead of fading a second eye in.
    shape([154.9,y-.8,[158.4,h-1.1,164.1,h-.48,170.15,corner],
      [167.3,h+.9,160.1,h+2.05,154.9,y-.8]],'#33191a');
    shape([172.8,72,[173.6,70.9,176.1,70.6,177.9,71.4],
      [177.3,72.3+3.1*v],[173.1,72.6+3.8*v]],shade(173,73,178,73,'#efa063','#7b3926','#3d201b'));
    shape([173.4,72.4+.7*v,[175.4,72.2+2.3*v,177.8,71.8+1.2*v]],null,'#321817',1.12);
    c.restore();
  }

  // Fingers stay on the same side of the gourd from waist to lips. Only the
  // heel of the hand follows the wrist, which is free to flex a few degrees.
  function wrapHand({c,shape,shade,dot},r){
    const {fist,near,tilt}=r;
    const rot=mix(-.185,tilt*.53+.05,r.hold);
    const bend=Math.atan2(fist[1]-near[1],fist[0]-near[0])-rot;
    const x=-10*Math.cos(bend),y=-10*Math.sin(bend);
    const ink='#34171a',edge='#83381e';
    c.save();c.translate(...fist);c.rotate(rot);
    const skin=shade(0,-11,1,11,'#ffdd9f','#ffb375','#d9713b','#88351e');
    shape([x-1,y-6.5,[x+2,y-7,-7,-11,-3,-11],[.5,-14,5,-13.5,8,-10],
      [12,-9,12,-4],[13,-1,10,3],[9,8,4,10],[0,12,-5,10,x,y+6.9],
      [x-3,y+5,x-3,y-4,x-1,y-6.5]],skin,ink,2.1);
    shape([x,y-4.5,[-7,-9,-3,-10,1,-9],[-3,-6,-5,-2,-4,2],
      [-7,1,x+2,y,x,y-4.5]],'#ffd799');
    shape([-8,-6,[-5,-11,-3,-9,0,-11],[4,-14,7,-11,6,-8],
      [5,-5,2,-9,-2,-6]],shade(-4,-11,-2,-5,'#fff3cb','#ffbc78','#cd6736'),edge,1.4);
    // 探向系绳时先松食指，搭上壶腰后四指合拢，回拳时依次放开。
    const opening=Math.sin(Math.PI*r.hold);
    c.save();
    c.translate(2,0);c.rotate(-.22*opening);c.scale(1+.4*opening,1+.13*opening);c.translate(-2,0);
    shape([1,-7,[8,-11,12,-8,11,-4],[14,-2,11,1],[12,4,9,5],[9,9,5,9],
      [3,9,1,7,2,5],[0,5,0,2,1,1],[0,0,0,-2,1,-3],[0,-5,1,-7]],
      shade(4,-8,4,9,'#ffe2a2','#f9aa63','#be552f'),ink,1.65);
    for(const [v,u] of [[-3,11],[1,11],[5,9]]){
      shape([1,v,[u*.48,v-1,u-1,v-1,u,v]],null,edge,1.3);
      shape([2,v+.85,[5,v,7,v+.54]],null,'#ffde96',1);
    }
    c.restore();
    shape([x+1,y+3,[x+5,6,-1,5,2,2],[1,6,3,8,6,9],[1,11,x+1,y+6]],'#ae432d82');
    dot(-6,-3,1.55,1.9,'#fff0ba');
    c.restore();
  }
  function freeHand({c,shape,shade,dot},r){
    const [x,y]=r.palm,o=r.fingers;
    c.save();c.translate(x,y);c.rotate(r.handAngle);
    const skin=shade(-3,-11,3,10,'#ffe1aa','#ffb974','#df783e','#8e3a23');
    shape([-10,-5,[-6,-10,1,-12,7,-8],[10,-7,11,3,7,7],[4,10,0,11,-4,9],[-9,8,-11,4]],skin,ink,1.82);
    for(let i=3;i>=0;i--){
      const y=-6.2+i*3.89;
      const fan=ease(i*.095,.66+i*.095,o);
      const fx=10.6-i*.6+[10.8,11,8.4,5][i]*fan;
      const fy=y+(i-1.6)*fan*1.68+(1-fan)*2.3;
      shape([3,y-1.6,[6,y-3,fx-4,fy-2.2,fx-1.2,fy-1.5],
        [fx+1.5,fy-.4,fx,fy+1.64,fx-1,fy+1.9],[fx-4,fy+2.35,5,y+2.2,2,y+2.45]],
        shade(4,y-2,5,y+3,'#ffd897','#ef955b','#a95230'),'#62281d',1.16);
      if(fan>.1)shape([fx-5,fy-1,[fx-4,fy+.02]],null,'#a95b358c',.8);
    }
    shape([-9,-4,[-6,-11,-2,-13,3,-11],[6,-10,6,-8,3,-7],
      [-1,-7,-3,-4,-6,-3]],shade(-3,-12,-3,-4,'#ffecbd','#fdb16d','#ce6937'),'#6d2d1f',1.42);
    shape([-6,4,[-1,7,3,4],[1,10,-4,8]],'#a042296b');
    dot(-4,-7,2,1.17,'#ffe1a4');c.restore();
  }

  function bottle({c,shape,dot,shade},[x,y],a,size,swing) {
    c.save();c.translate(x,y);c.rotate(a);c.scale(size,size);
    c.imageSmoothingEnabled=true;
    // 近景与腰间共用原画。另铺一层薄赭石和浓墨，照顾实机十几像素的轮廓。
    const wall=[-2.8,1,[-3,5,-7.8,6.5,-7.25,12],[-7,16,-3.4,16.8,-4.9,20],
      [-7.2,24,-13.2,26,-12.1,35],[-11.5,43,-6,45,1,44.3],
      [9,43.9,12.7,36.3,9.5,28.5],[8,24,2.3,22.8,1.65,19],
      [1,16,5,14.1,4.1,9.2],[3.6,6.5,1,4,2,1]];
    shape(wall,'#a16a40',ink,2.4);
    c.save();c.clip();c.scale(.029,.031);c.rotate(-.208);c.translate(-647,-119);
    const top=119;
    c.drawImage(images.jiangHu,0,top,1024,1536-top,0,top,1024,1536-top);
    c.restore();
    shape(wall,shade(-8,38,9,24,'#50271cbf','#a7643cad','#cf8344a6','#efcc9c8c','#85502cbd'),ink,1.65);
    shape([-10.9,33,[-7,31,-5,34,-3.5,32],[-.4,35,1,34],[4,31.6,6,29],[10,32],
      [9,40,2,43,-4,41.6],[-10,40,-10.9,33]],'#5c322459');
    shape([-7.8,37,[.4,36,4.9,35]],null,'#dcb179',1.1);
    shape([-2.7,37,[3,37,5,35.6],[3.4,37.6,-.8,38]],'#4a271b');
    shape([.2,36.7,[.4,32.3],[3.4,35.5]],'#3d241b');
    shape([7.3,27,[9.4,30.5,8,33.1]],null,'#eed4aa',1.4);
    shape([-5.4,16.9,[.2,20.4,3.3,19.4],[3.3,22],[-2,22,-6.8,19.5]],'#992f22','#4c1c18',1);
    c.save();c.translate(-3,19);c.rotate(-a-.5+.68*swing);
    shape([1,-1,[6,6,1,16,6,26],[.6,19,-1,10,-1,1]],'#8b2b20','#631715',1);
    shape([.7,0,[3,7,7,8,10,8],[6,9,2,10,1,2]],'#af402b','#661b15',.8);
    dot(.2,1.5,2.6,2.5,'#5b1a10');dot(.6,1,1.65,1.4,'#cb6543');
    c.restore();
    shape([-3.2,0,[-2.5,-1,2.3,-1,3.4,.3],[3.2,2],[-3.2,2]],'#9a3524',ink,1.3);
    shape([-3.1,0,[0,-.35,3.2,.2]],null,'#2c1e17',1.2);
    c.restore();
  }

  // 系绳松紧与负重同步。收壶时先套回束腰，再将拳收至肋下。
  function tie({c,shape,dot},r){
    const [x,y]=r.hook,[u,v]=point(r.mouth,r.tilt,-1,5*r.size);
    const free=r.release;
    c.save();c.translate(x,y);
    const tx=mix(u-x,-9,free), ty=mix(v-y,8,free);
    shape([-1,0,[-13,2,tx-5,ty+6,tx,ty],[tx+3,ty-2,-1,-1]],null,'#45191a',3.65);
    shape([-1,0,[-12,4,tx-4,ty+4,tx,ty]],null,'#e55e28',1.64);
    dot(0,0,3.9,3.4,ink);dot(0,-.5,2.8,2.3,'#e7ab3d');dot(.5,-1,1,.8,'#fff1ad');
    c.restore();
  }

  function reach3(shoulder,palm,pole,upper,lower){
    const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
    const delta=palm.map((v,i)=>v-shoulder[i]),d=Math.hypot(...delta);
    if(d>=upper+lower||d<=Math.abs(upper-lower))throw Error('Unreachable hand '+d);
    const n=delta.map(x=>x/d);
    const q=dot(n,pole),v=pole.map((x,i)=>x-q*n[i]);
    const a=(d*d+upper*upper-lower*lower)/(2*d);
    const b=Math.sqrt(upper*upper-a*a)/Math.hypot(...v);
    const elbow=shoulder.map((x,i)=>x+a*n[i]+b*v[i]);
    const wrist=elbow.map((x,i)=>x+(palm[i]-x)*(1-9/lower));
    return {elbow,wrist,bend:Math.acos((upper*upper+lower*lower-d*d)/(2*upper*lower))};
  }

  // 以脚底为原点解关节。酒意变化只在收势时带入站架，吞咽那一帧不切姿势。
  function rig(s){
    const p=Math.max(0,s.p), t=s.time||0, underway=s.p>=0;
    const form=underway?(s.form??(s.second?2:0)):0,half=form===1,deep=form===2;
    const origin=s.base??(s.second?.5:0);
    const d=underway?mix(origin,s.drunk,ease(.577,.985,p)):(s.poise??s.drunk);
    const reduced=typeof softMotion!=='undefined'&&softMotion;
    const motion=reduced?.26:1;
    const pulse=(a,b,c,e)=>ease(a,b,p)*(1-ease(c,e,p));
    const settle=ease(.015,.50,d), heavy=ease(.5,1,d);
    const breath=Math.sin(3.75*t-.55)*motion, sway=Math.sin(2.55*t)*motion;
    const lag=Math.sin(2.55*t-.66)*motion, drift=Math.sin(2.55*t-1.1)*motion;
    // 急跑收步的前脚和持壶手有不同的行程。只在运动中按下饮酒时接这段。
    const stride=underway?(s.stride||0):0;
    const braking=stride?(1-ease(0,.185,p)):0, folded=stride===9||stride===2;
    const bow=pulse(.004,.147,.171,.37);
    const reach=pulse(.113,.428,.672,.905);
    const turn=pulse(.145,.493,.61,.912);
    const pour=pulse(.256,.545,.634,.887);
    const gulp=pulse(.515,.576,.584,.697);
    const coil=pulse(.02,.265,.712,.998);
    const lean=pulse(.196,.538,.636,.923);
    const rest=1-coil;
    const seat=rest*(.045+.09*settle+.20*heavy)+coil*(deep?.98:half?.57:.2);
    const extra=deep?turn:0;
    const balance=half?pulse(.003,.355,.64,.987):0;
    const kneeLift=half?pulse(.174,.465,.657,.928):0;
    const plant=half?pulse(.884,.928,.94,.999):0;
    const hips=[
      157 + rest*(settle*(-3+2*sway)+heavy*(9*sway+2)) - bow*(deep?6:3)
        +turn*(deep?5:3)-balance*44+plant*3+braking*11,
      159+1.35*breath+rest*(settle*3+heavy*(8+3.4*lag))+bow*5+coil*(deep?19:3)
        -balance*9-3*kneeLift+plant*3.1+braking*(folded?-7:1)
    ];
    const angle=.007*breath+rest*(settle*(-.078+.077*lag)+heavy*(.156*lag+.028))
      +bow*(deep?.143:.095)+turn*(deep?-.597:half?.019:-.245)-(half?.167*pour:0)+.30*braking;
    const torso=(x,y)=>point(hips,angle,x-157,y-159);
    const neck=torso(147,89-1.94*gulp-2.1*reach);
    const idleTilt=settle*(-.055+.071*drift)+heavy*(.123*drift+.076);
    const pitch=angle+.013*breath+rest*idleTilt+.118*bow-.166*braking-
      pour*(deep?.64:half?.568:.553)+.14*pulse(.741,.872,.88,1);
    const lip=point(neck,pitch,24,-2);

    // 腰扣、指根、壶口分开走。先探指、握紧才起壶，落壶后由绳扣接重再回拳。
    const hold=pulse(.007,.13,.91,1);
    const release=pulse(.09,.161,.863,.946);
    const rise=ease(.137,half?.418:deep?.424:.411,p);
    const down=ease(.695,.91,p);
    const lifted=rise-down, arc=4*lifted*(1-lifted);
    const hook=torso(130,166);
    const start=point(hook,angle,-1-1.55*release,1.2-3.2*release);
    const pivot=lifted===1?lip:between(start,lip,lifted);
    const sweep=half?24:deep?27:18;
    const mouth=[pivot[0]+arc*(sweep-down*6),pivot[1]+arc*(half?5:deep?-6:-2)+5*arc*down];
    const wristRoll=pulse(.835,.904,.918,.996);
    const tilt=(1-lifted)*(.41+angle*.73+.065*settle*lag+.23*wristRoll+.2*braking)
      -1.53*pulse(.112,.438,.672,.896)-(deep?1.29:half?.734:.925)*pulse(.272,.565,.62,.862);
    const size=.908+.294*lifted;
    const neckGrip=point(mouth,tilt,-5.95*size,15.7*size);
    const guard=torso(130-2*settle-3*heavy+braking*(folded?5:-18),154+2*settle+2*heavy*breath);
    const fist=between(guard,neckGrip,hold);
    const shoulder=[...torso(117+25*reach,117-10*reach),14];
    const grip=[...fist,31-3*reach+7*arc];
    const arm=reach3(shoulder,grip,[-.61+1.71*reach,1,-.12+.39*reach],45,46);
    const far=[...torso(174-4*reach,118),-17];
    const ready=[45-7*settle+4*heavy+6*braking,14+8*settle+heavy*(6+9*drift)-5*braking,6];
    const motionHand=pulse(.029,deep?.498:half?.452:.395,.64,.986);
    const tx=deep?68:half?48:3, ty=deep?28:half?-15:37;
    const ox=mix(ready[0],tx,motionHand),oy=mix(ready[1],ty,motionHand);
    const palm=[far[0]+ox,far[1]+oy+bow*6,mix(6,deep?-4:5,motionHand)];
    const out=ease(6,45,ox);
    const other=reach3(far,palm,[1-out*.9,.14+1.21*out,-1.04],41,42);
    const fingers=mix(.07*settle+.27*heavy,deep?1:half?.96:0,motionHand);
    const handAngle=mix(-.25+settle*.19+heavy*(.29+.29*lag),deep?.28:half?-1.15:.015,motionHand);
    const flare=(deep?1:half?.66:.39)*lean+rest*heavy*.12;
    const loose=motion*(.078*Math.sin(3.72*t-1.02)+.23*bow-.206*lean+.28*pulse(.655,.858,.86,1)+.09*heavy*drift);
    const blink=ease(.951,.998,Math.cos(t*2.12-.53));
    const eyes=Math.max(blink*(1-lean),pulse(.355,.511,.664,.832)*(half?.82:1),heavy*.22*rest);
    return {lip,mouth,tilt,size,hips,angle,neck,pitch,near:arm.elbow,rear:other.elbow,
      shoulder,far,right:other.wrist,left:arm.wrist,fist,reach,lifted,loose,eyes,blush:d*.95,gulp,seat,
      extra,d,flare,motion,grip,palm,arm,other,fingers,handAngle,form,kneeLift,
      hold,release,hook,braking,folded};
  }

  // Positions for wine glints and the hem of the ink sweep, in ground coordinates.
  const screen=([x,y])=>[-42+(x-51)*80/193,-118+(y-10)*121/291];
  function anchor(state){
    const r=rig(state);
    return {mouth:screen(r.lip),neck:screen(r.mouth),tail:screen(point(r.mouth,r.tilt,0,43*r.size)),tip:screen(r.palm)};
  }
  function draw(c,f,state){
    if(!(state.p>=0||state.idle&&(state.guardIdle||state.poise>0||state.drunk>0))||
       (f.kind&&f.kind!=='hero')||f.a||f.gone||f.cargo||f.stand||f.toss>0||f.qiHold||f.dying||f.hp<=0||
       f.stun>0||f.knock>0||(state.p<0&&(f.walking||f.z>1))||typeof images==='undefined'||!images.hero)return false;
    const b=brush(c),r=rig(state);
    const {shoulder,near,left,far,rear,right,hips,angle,neck,pitch,mouth,tilt,size}=r;
    c.save();c.translate(0,-(f.z||0));c.scale(f.dir===-1?-1:1,1);
    c.translate(-42,-118);c.scale(80/193,121/291);c.translate(-51,-10);
    c.lineJoin='round';c.lineCap='round';
    sleeve(b,far,rear,true);
    lower(b,r);
    c.save();c.translate(...hips);c.rotate(angle);c.translate(-157,-159);
    body(b,r.gulp*3);c.restore();
    streamers(b,point(neck,pitch,-23,-34),r);
    c.save();c.translate(...neck);c.rotate(pitch);c.translate(-147,-89);
    face(b,r.blush,r.eyes);c.restore();
    forearm(b,rear,right,true);freeHand(b,r);
    tie(b,r);
    sleeve(b,shoulder,near,false);
    forearm(b,near,left,false);
    bottle(b,mouth,tilt,size,r.loose-.64*r.reach-.67*r.flare);
    wrapHand(b,r);c.restore();
    return true;
  }
  return {draw,anchor};
})();
