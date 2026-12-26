// 周记摊头。物件的落脚点、碎片的纵深和抛起的高度分开计算。
// The sign, vessels and joinery are painted once on transparent paper.
// No simulation random numbers, game time or combat state are consumed here.
const board71={x:681,y:320,w:75};
const table71={x:376,y:382,w:57};
const stallArt71 = (() => {
  const PI = Math.PI, full = 2 * PI;
  const {x:boardX,y:boardY}=board71;
  const ink = '#261d1a', edge = '#ffce83', blue = '#284963';
  const sheets = new Map();
  let g = null, seed = 71;
  const rand = (a = 0, b = 1) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return a + (b - a) * (seed / 4294967296);
  };
  const quiet = () => typeof softMotion !== 'undefined' && softMotion;
  const cap = a => Math.min(1, Math.max(0, a));

  function layer(ctx, x, y, angle, draw) {
    const prev = g;
    g = ctx;
    g.save();
    g.translate(x, y);
    if (angle) g.rotate(angle);
    draw();
    g.restore();
    g = prev;
  }
  function paper(key, x, y, w, h, draw) {
    if (!sheets.has(key)) {
      const doc = document.createElement('canvas'), before = seed;
      doc.width = w * 3; doc.height = h * 3;
      const ctx = doc.getContext('2d');
      ctx.scale(3, 3);
      ctx.lineJoin = ctx.lineCap = 'round';
      seed = 735;
      layer(ctx, -x, -y, 0, draw);
      seed = before;
      sheets.set(key, doc);
    }
    g.drawImage(sheets.get(key), x, y, w, h);
  }
  function grad(x, y, u, v, ...colors) {
    const p = g.createLinearGradient(x, y, u, v);
    colors.forEach((s, i) => p.addColorStop(i / (colors.length - 1), s));
    return p;
  }
  function trace(points) {
    g.beginPath(); g.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) g.lineTo(points[i], points[i+1]);
  }
  function path(points, color, pen, w = 1) {
    trace(points);
    if (color) { g.closePath(); g.fillStyle = color; g.fill(); }
    if (pen) { g.lineWidth = w; g.strokeStyle = pen; g.stroke(); }
  }
  function line(col, w, ...points) { path(points, null, col, w); }
  function oval(x, y, w, h, col, pen, weight = 1) {
    g.beginPath(); g.ellipse(x, y, w, h, 0, 0, full);
    if (col) { g.fillStyle = col; g.fill(); }
    if (pen) { g.lineWidth = weight; g.strokeStyle = pen; g.stroke(); }
  }
  function shadow(x, y, w, h, alpha) {
    g.save(); g.translate(x,y); g.scale(w,h);
    const col = g.createRadialGradient(0,0,.06,0,0,1);
    col.addColorStop(0, '#160f0d'); col.addColorStop(.55, '#201717b4'); col.addColorStop(1,'#20171700');
    g.globalAlpha *= alpha;
    g.fillStyle = col; g.fillRect(-1,-1,2,2); g.restore();
  }
  function nail(x,y,r=1.5) {
    oval(x,y+.55,r+.7,r+.6,'#281a15');
    oval(x,y,r,r,grad(x-r,y-r,x,y+r,'#fff2b9','#996132','#4c352a'));
  }

  // Amber light from the street's upper left. Bevels, split grain and nail holes
  // are fixed across states, so the wood does not change when the paper tears.
  function wood(x,y,w,h,lit=1) {
    const upright = h>w;
    const col = lit ? ['#d79249','#aa6030','#784128','#8f502a'] : ['#805036','#583226','#452821','#673823'];
    const shape = [x,y+.55,x+w-.6,y,x+w,y+h-.6,x+.5,y+h];
    path(shape,grad(x,y,x+(upright?w:0),y+(upright?0:h), ...col),ink,1.3);
    g.save(); trace(shape); g.clip();
    for(let i=0;i<w*h/19+4;i++){
      const u=rand(x,x+w), v=rand(y,y+h), l=rand(.08,.58), k=rand(-.85,.85);
      const s=i%3===0?'#ffd58a59':'#33161768';
      if(upright) line(s,rand(.25,.8),u,v,u+k,v+h*l*.6,u,v+h*l);
      else line(s,rand(.25,.8),u,v,u+w*l*.5,v+k,u+w*l,v);
    }
    g.restore();
    line(lit?edge:'#c18850',.87,x+.65,y+h-2,x+.6,y+.9,x+w-2,y+.65);
    line('#331b18b8',.85,x+1,y+h-1,x+w-1,y+h-1,x+w-1,y+1);
  }
  function glyph(text,x,y,size,col,angle=0){
    layer(g,x,y,angle,()=>{
      g.font = 'bold '+size+'px "STKaiti","KaiTi","Kaiti SC","FangSong",serif';
      g.textAlign='center'; g.textBaseline='middle'; g.fillStyle=col;
      g.fillText(text,0,0);
    });
  }
  function poster(){
    const border=[-47,-34,-36,-33,-20,-34,24,-35,30,-34,46,-35,45,-17,46,-3,45,25,
      41,31,33,30,31,27,30,31,8,32,4,30,-8,32,-24,31,-33,32,-45,29,-46,7,-44,5,-46,1];
    layer(g,1.6,2.1,0,()=>path(border,'#2a1716b5'));
    path(border,grad(-30,-32,19,36,'#ffe6ad','#e8c281','#d3a16b'),'#47281d',.85);
    g.save(); trace(border); g.clip();
    // An old, two-colour lithograph of the river at daybreak.
    oval(19,-2,18,18,'#c14929de');
    for (let i=0;i<9;i++) line('#ffe0a283',rand(.32,1.2),rand(2,28),i*2-3,rand(27,41),i*2-4);
    path([-46,20,-39,14,-29,16,-17,10,-10,12,0,9,17,15,26,14,38,11,47,13,47,24,-46,24],'#7b766165');
    path([-48,21,-26,19,-3,22,10,18,25,19,45,14,45,36,-47,36],'#3d4f48c7');
    for (let i=0;i<32;i++){
      const x=rand(-46,40),y=rand(19,31);
      line('#efd19a86',rand(.24,.87),x,y,x+rand(1,12),y-.3);
    }
    path([3,22,21,22,25,20,22,24,7,24],ink);
    path([11,21,15,8,15,21],'#fee0a8',ink,.4);
    line(ink,.72,15,7,15,22);
    // Brush lettering on rough paper; the red printer's square is part of the print.
    glyph('过',-21,-6,43,'#2c251e',-.128);
    glyph('早',16,-6,42,'#221f1b',.09);
    line('#963621',.9,-42,-28,-4,-29);
    line('#963621',.5,-42,-26,-19,-27);
    path([31,14,41,13,42,24,31,25],'#a33722');
    glyph('周',36.4,19.7,9,'#ffdc95',-.07);
    for(let i=0;i<380;i++){
      g.fillStyle=i%5?'#63341d24':'#ffebbb84';
      g.fillRect(rand(-46,46),rand(-35,31),rand(.13,1.4),rand(.2,.98));
    }
    line('#fce6bb69',1.1,-45,3,1,2,45,1.8);
    line('#8453304f',.7,-45,3.8,1,3,45,2.6);
    line('#f9e5bd6e',.9,-2,-34,-1,-2,0,31);
    g.restore();
    path([36,30,45,22,45,27,41,32],'#ffe9b0','#986445',.7);
    nail(-41,-29,1); nail(41,-30,1);
  }
  function crack(pts,w) {
    layer(g,.9,1,0,()=>path(pts,null,'#ffdda2',w+.7));
    path(pts,null,'#291915',w);
  }
  function fractured(stage) {
    const rays = [
      [-7,-50,-21,-69,-26,-67,-27,-76,-39,-82,-38,-89,-48,-103],
      [6,-57,15,-81,22,-78,23,-93,37,-99,37,-104],
      [11,-40,26,-27,33,-30,35,-17,43,-9],
      [-14,-41,-30,-28,-31,-22,-39,-25,-47,-10],
      [-14,-52,-30,-53,-38,-47,-46,-52,-52,-46,-67,-45],
      [1,-54,27,-54,36,-65,45,-61,48,-68,63,-72],
      [-3,-48,-2,-27,3,-24,1,-18,4,-12]
    ];
    for (const pts of rays) crack(pts,stage===1?1.65:2.1);
    crack([-27,-76,-24,-85,-26,-90],.65);
    crack([36,-65,38,-77,43,-80],.74);
    crack([-31,-22,-20,-19,-19,-11],.75);
    if(stage===1) {
      path([-17,-54,-8,-65,4,-61,9,-67,17,-55,14,-43,7,-45,2,-34,-8,-42,-14,-42],
        '#422319ce','#321c16',1.55);
      line('#ffd393',1.5,-14,-42,-8,-42,2,-34);
      path([-15,-59,-18,-77,-10,-65,-12,-70,-3,-57],'#f9cc8a','#48261a',1);
      return;
    }
    const hole=[-38,-56,-35,-67,-36,-78,-31,-72,-31,-86,-25,-81,-22,-70,-19,-85,
      -13,-82,-10,-89,-7,-68,-5,-98,2,-92,9,-93,12,-73,17,-87,21,-86,25,-63,
      29,-76,34,-69,36,-54,33,-46,38,-31,30,-40,28,-21,24,-25,23,-37,19,-17,
      9,-21,7,-36,3,-17,-5,-15,-8,-25,-10,-14,-19,-22,-21,-42,-27,-18,-32,-27,-33,-46,-39,-40];
    path(hole,'#311914','#291512',6);
    layer(g,-1,1.8,0,()=>path(hole,'#f0ba72','#d18c4c',3.6));
    // Only punch the cached timber layer. The painted frontage shows through.
    g.save(); trace(hole); g.clip(); g.clearRect(-48,-105,96,100); g.restore();
    path(hole,'#2717115d','#281612',1.1);
    path([-42,-56,-27,-54,-17,-59,-26,-48,-38,-49],'#e2b478','#3e231b',.86);
    path([22,-77,23,-60,20,-65,14,-55,17,-73],'#f0c384','#693520',.82);
    path([26,-37,28,-20,33,-17,32,-27,39,-19,34,-35],'#ffddb0','#502b1e',.75);
    line('#b65232',1.5,32,-32,33,-27,34,-28);
  }
  function paintBoard(stage,offset) {
    for(const s of [-1,1]){
      wood(s*63-10,-7,20,8,0);
      wood(s*63-5,-111,11,109,1);
      line('#412119',3,s*63-6,-95,s*63+6,-95);
      nail(s*63,-9);
    }
    for(let i=0;i<7;i++) wood(-57+i*16.35,-102+rand(-1,1),16.7,90+rand(-1,1),i%3);
    wood(-70,-107,140,9);
    wood(-69,-18,138,9,0);
    wood(-75,-113,150,7);
    path([-75,-113,-69,-116,68,-116,75,-113], '#efb366', ink,.85);
    line('#ffe6a2',1.1,-72,-113,-39,-113,-21,-113.6);
    path([-68,-105,65,-105,67,-89,-62,-94],'#2417156e');
    for(const s of [-1,1]){
      for(const y of [-102.5,-14]) nail(s*62,y,1.8);
      for(let i=0;i<4;i++) line(i%2?'#c98c49':'#ebbf77',1.4,62*s-5,-29+2*i,62*s+6,-30+2*i);
      path([s*63-5,-7,s*63+6,-7,s*63+6,-3,s*63-5,-3],'#44342d');
    }
    layer(g,-6,-56,-.049,poster);
    layer(g,46,-64,.044,()=>{
      path([-9,-30,9,-29,8,28,4,24,-9,28], '#541b13', '#402219',1);
      path([-9,-29,7,-30,6,23,2,21,-9,25],grad(-8,-29,6,24,'#c34220','#862516'));
      for (let i=0;i<3;i++) glyph('热干面'[i],-1,-17+15*i,14.4,'#ffe4a9');
      nail(-1,-27,.98);
    });
    if(stage){
      g.save();g.beginPath();g.rect(-69,-107,138,98);g.clip();
      g.translate(offset,0);fractured(stage);g.restore();
    }
  }

  function bowl(fullBowl) {
    const porcelain=grad(-14,-8,14,-2,'#d3d8c7','#fff7d7','#d0d7cb','#6c8185');
    path([-6,-1,-6,1,6,1,6,-1],'#abc1bd',ink,1);
    g.beginPath(); g.moveTo(-16,-12); g.bezierCurveTo(-15,-4,-9,0,0,0);
    g.bezierCurveTo(9,0,15,-4,16,-12); g.closePath();
    g.fillStyle=porcelain; g.fill(); g.lineWidth=1.35; g.strokeStyle=ink; g.stroke();
    g.save(); g.clip();
    oval(0,-11.5,15.4,5,null,blue,1.4);
    oval(0,-11.5,15,6.45,null,blue,.55);
    for (let i=-2;i<=2;i++) {
      const x=i*5.3, y=-3.1-i*i*.88;
      line(blue,.85,x-2,y-1,x,y+.8,x+2,y-1.25);
      oval(x,y-1.1,.7,1,blue);
    }
    g.restore();
    oval(0,-12,16,4.8,'#f9f3d7',ink,1.36);
    oval(0,-12,14,3.8,fullBowl?'#7f3719':'#bac3b2',blue,.92);
    if(!fullBowl) return;
    oval(-1,-13.2,11.8,4.2,'#ca721a');
    for(let i=0;i<27;i++){
      const x=rand(-9,6), y=rand(-14.8,-9.6)-2*(1-Math.abs(x)/10);
      g.beginPath();g.moveTo(x-2,y+.4);
      g.bezierCurveTo(x-.5,y-3.5,x+3,y+2,x+5,y-.6);
      g.strokeStyle=i%4?'#ffe27f':'#813e10'; g.lineWidth=rand(.44,1.14); g.stroke();
    }
    for(let i=0;i<27;i++){
      const x=rand(-10,10),y=rand(-18,-12)+Math.abs(x)*.23;
      line(['#41592d','#92b33f','#efe583','#bd3516'][i%4],rand(.85,1.7),x,y,x+rand(.25,1.66),y+rand(-1,1.5));
    }
  }
  function chopsticks() {
    for(let i=0;i<9;i++){
      const x=-4+i, y=-30+rand(-4,2);
      line('#48251a',2,x,-10,x*1.85,y);
      line('#ffce7a',.74,x-.3,-11,x*1.85-.25,y+.3);
      line('#af4023',1.5,x*1.79,y+3,x*1.85,y);
    }
  }
  function vessel(kind) {
    if(kind==='bowl'||kind==='noodles') return bowl(kind==='noodles');
    if(kind==='pot'){
      path([-7,-16,-6,-1,-3,.3,4,.3,6,-1,7,-16],
        grad(-7,-11,7,-11,'#65241b','#d25724','#9f361f','#501d17'),ink,1.2);
      oval(0,-16,7,1.8,'#512219',edge,.97);
      line('#f1b04e',.8,-5,-3,2,-2.6,5,-3);
      glyph('福',0,-9,8,'#ffe098',-.12);
    } else if(kind==='sauce'){
      oval(0,-2,10,3.1,'#dbddc4',ink,1.2);
      oval(0,-4.2,11,3.2,'#ffeecc',blue,1.3);
      oval(0,-4,9,2.26,'#902417');
      for(let i=0;i<13;i++) oval(rand(-7,6),rand(-5.6,-3),.9,.6,i%2?'#eb5726':'#f8b859');
    }
  }
  function legs(bench) {
    const half=bench?25:44, h=bench?26:43, wide=bench?6:8;
    for(const s of [-1,1]){
      const x=s*half;
      wood(x-wide/2-s*6,-h-4,wide,h-7,0);
      line('#371f1b',6,x,-8,x-s*6,-19);
      line('#a8622b',2,x,-10,x-s*6,-21);
    }
    wood(-half,-h+7,half*2,bench?3:5,0);
    wood(-half,-h*.38,half*2,bench?4:5);
    for(const s of [-1,1]){
      const x=s*half;
      layer(g,x,0,s*.057,()=>{
        wood(-wide/2,-h,wide,h);
        nail(-.3,-h+4,1);
        for(let i=0;i<3;i++)
          line(i===1?'#f6be65':'#6c3424',1,-wide/2,-7+i*1.5,wide/2,-8+i*1.5);
        line('#3a2016',1.2,-wide/2,-1,wide/2,-1.1);
      });
    }
    wood(-half-3,-h-1,half*2+6,bench?6:8,0);
    if(!bench) {
      line('#e0a766',1,-37,-39,35,-39);
      line('#5c3320',3,-38,-24,-29,-37,28,-37,39,-24);
      for(const s of [-1,1]) nail(38*s,-39);
    }
  }
  function slab(bench) {
    const w=bench?35:57,h=bench?27:44,back=bench?10:17;
    const top=[-w,-h-5,-w+6,-h-back,w-7,-h-back,w,-h-5];
    wood(-w,-h-5,w*2,6);
    path(top,grad(-w,-h-back,w,-h,'#ffca75','#c07635','#9b5026','#ca7737'),ink,1.14);
    g.save();trace(top);g.clip();
    if(!bench) {
      for(const y of [-57,-53]) {
        line('#5c311c',.96,-w,y,w,y);
        line('#efae66',.67,-w,y+1,w,y+1);
      }
    }
    for(let i=0;i<w*1.7;i++){
      const x=rand(-w,w),y=rand(-h-back,-h-5);
      line(i%3?'#6429145c':'#ffe39e8d',rand(.3,.78),x,y,x+rand(2,23),y+rand(-.64,.64));
    }
    g.restore();
    line('#ffda8c',1.3,-w+6,-h-back+.7,-w+.7,-h-5,w-.6,-h-5);
    for (const s of [-1,1]){
      if(bench) nail(s*26,-29,1);
      else path([s*55,-49,s*50,-49,s*49,-43,s*54,-43],'#4a3d31','#d38d43',.7);
    }
  }
  function stoolBody(){
    paper('seat',-38,-22,76,46,()=>{
      g.translate(0,18); legs(true); slab(true);
    });
  }
  function feast(){
    paper('dishes',-57,-100,114,65,()=>{
      for(const [name,x,y,w] of [['pot',-39,-56,11],['noodles',-3,-52,20],['sauce',32,-52,13]]){
        layer(g,x,y,0,()=>{
          shadow(3,0,w,3.1,.9);
          if(name==='pot') chopsticks();
          vessel(name);
        });
      }
      for(let i=0;i<2;i++){
        line('#3a221c',1.75,-2,-61+i*2,27,-67+i*2);
        line('#ffcb7b',.83,-2,-61.3+i*2,27,-67.3+i*2);
        line('#a13c20',1.6,21,-66+i*2,27,-67+i*2);
      }
    });
  }

  let time, boardTime, tableTime, tapTime, crumbs, rings, tableDown,served;
  function reset() {
    for(const key of sheets.keys())if(key.startsWith('board1_')||key.startsWith('board2_'))sheets.delete(key);
    time=0; boardTime=tableTime=tapTime=-30;
    seed=711; crumbs=[]; rings=[]; tableDown=false;served=true;
  }
  reset();
  function board(stage=0,contact=boardX){
    const x=proj(boardX,boardY),y=sightY(boardY);
    layer(c,x,y,0,()=>{
      shadow(8,0,101,10,.82);
      for(const d of [-1,1]) shadow(63*d,1,19,4,.92);
      const t=time-boardTime;
      const a=quiet()?0:Math.sin(t*60)*Math.pow(cap(1-t/.38),2);
      const offset=Math.round(contact-boardX);
      layer(g,0,0,a*.032,()=>paper('board'+stage+'_'+offset,-80,-120,160,128,()=>paintBoard(stage,offset)));
    });
  }
  function steam(x,y,opacity) {
    for(let n=0;n<3;n++){
      const t=quiet()?.42:(time*.58+n/3)%1;
      const sx=x+n*5-5, lift=18+t*22;
      g.beginPath(); g.moveTo(sx,y-t*9);
      g.bezierCurveTo(sx-9,y-lift*.53,sx+14,y-lift*.56,sx-4+t*7,y-lift);
      g.lineWidth=1.8+t*1.8;
      g.strokeStyle='rgba(255,249,213,'+(opacity*.43*Math.sin(t*PI))+')'; g.stroke();
    }
  }
  function collapse(t) {
    // The split follows the same seam on both slices of the cached tabletop.
    const q=cap(t/.235),drop=q*q+Math.sin(cap((t-.23)/.16)*PI)*-.053;
    for(const s of [-1,1]) {
      layer(g,s*44,-7,-s*drop*1.28,()=>{
        layer(g,-4,0,0,()=>paper('leg',-2,-37,12,43,()=>wood(0,-36,8,41,0)));
      });
      const pivot=52*s;
      layer(g,pivot+s*drop*5,-50+drop*23,-s*drop*.39,()=>{
        g.translate(-pivot,50);
        const cut=[s*62,-65,-5,-65,6,-56,-3,-54,4,-51,-7,-48,2,-46,-6,-40,7,-38,-4,-32,s*62,-32];
        g.save(); trace(cut); g.clip();
        paper('split',-61,-65,122,35,()=>{ wood(-47,-43,94,8,0); slab(false); });
        g.restore();
        line(edge,1.15,1,-60,6,-56,-3,-54,4,-51,-7,-48,2,-46,-4,-42);
      });
    }
    if(q>.58) {
      line('#321d18',5,-30,-4,-11,-10,24,-5);
      line('#cd894c',1.8,-31,-5,-11,-12,24,-6);
    }
  }
  function table(broken=false,wear=0) {
    const {x:tableX,y:tableY}=table71;
    tableDown=broken;
    layer(c,proj(tableX,tableY),sightY(tableY),0,()=>{
      shadow(5,-5,79,16,.83);
      for(const s of [-1,1]) shadow(s*44,.25,10,3,.86);
      if(broken) collapse(quiet()?1:time-tableTime);
      else {
        const t=time-tapTime, a=quiet()?0:Math.sin(t*57)*cap(1-t/.34);
        layer(g,0,0,a*.023,()=>{
          paper('desk',-60,-66,120,71,()=>{legs(false);slab(false);});
          if(wear)splitGrain('table',wear);
        });
        if(served){
          layer(g,a*3,-54-Math.abs(a)*7,a*.094,()=>{ g.translate(0,54); feast(); });
          steam(-3,-70-Math.abs(a)*6,1);
        }
      }
    });
  }

  function chair(){
    paper('chair',-25,-35,50,70,()=>{
      for(const s of [-1,1]){
        wood(s*15-2,-30,5,60,s>0);
        wood(s*18-2,2,5,31,s<0);
        nail(s*15,-26);
      }
      wood(-20,-32,40,9);wood(-17,-18,34,4,0);
      line('#e1a352',1,-13,-29,11,-29);
      line('#582f1e',3,-17,20,17,20);
      path([-17,-6,16,-6,22,2,-22,2],'#e1a65f',ink,1.3);
      wood(-22,2,44,6);nail(17,5);nail(-17,5);
      line('#922f21',3,-15,-19,-12,-12,-17,-10);
    });
  }
  // Draw over the clean paper, never into its shared cache. The second
  // split runs through the rim and exposes a sliver of fresh wood.
  const grain={chair:[5,-6,13],bench:[11,-19,10],table:[6,-61,17],leg:[11,-4,9]};
  function splitGrain(kind,wear){
    const [x,y,h]=grain[kind];
    layer(g,x,y,0,()=>{
      g.lineJoin='round';
      const deep=wear===2;
      const end=deep?h:h*.68;
      line('#ffe6a4',1.45,3,0,-1,h*.36,4,h*.44,.2,end);
      line(ink,deep?2.45:1.55,1,0,-3,h*.36,2,h*.44,-1.9,end);
      line('#4a2419',1,-2,h*.36,-7,h*.29,-10,h*.51);
      if(deep){
        path([-5,h,-2,h*.68,-2,h-1,4,h*.61,1,h+.5,-1,h-1,-3,h+3],'#ffe19a',ink,.96);
        line('#f8c076',1,3,h*.45,9,h*.31,11,h*.42);
        if(kind==='chair')line(ink,1.72,-1,-25,3,-22,0,-20,4,-18);
        if(kind==='table')line(ink,1.38,1,7,14,9,21,6,36,7);
      }
    });
  }
  function prop(kind,x,y,angle,wear=0){
    layer(c,x,y,angle,()=>{
      if(kind==='chair')chair();
      else if(kind==='bench')stoolBody();
      else if(kind==='table'){
        g.translate(0,30);
        paper('desk',-60,-66,120,71,()=>{legs(false);slab(false)});
      }else paper('club',-31,-9,62,18,()=>{
        wood(-28,-4,52,9);nail(-24,0);
        path([21,-4,30,-7,26,-1,30,3,21,5],'#ffc77a',ink,1);
        line('#872d1c',3,-18,-4,-16,4);
      });
      if(wear)splitGrain(kind,wear);
    });
  }
  // Ballistic fragments keep their own ground contact. Ceramics shatter only
  // on landing. The smaller, denser splinters settle before torn paper does.
  const palette = {
    wood:['#a05b30','#74391d','#bc773a','#e7aa5d'],
    flake:['#f5d18e','#d2af74','#ebc48d','#bc4528'],
    china:['#fff1d0','#e0eee1','#e8e7ce','#6087a1'],
    food:['#efa642','#ce4c22','#ecc251','#95a33c'],
    dust:['#dabc93','#ffd795','#fff3c9','#d09757']
  };
  function launch(kind,x,y,z,vx,vy,vz,size,life) {
    const motion=quiet()?.49:1;
    crumbs.push({kind,x,y,z,vx:vx*motion,vy:vy*motion,vz:vz*motion,size,life,
      age:0,a:rand(-.26,.26),spin:rand(-12,12)*motion,rest:false,tint:rand(0,4)|0});
  }
  function spray(kind,x,y,z,d,n,span,size) {
    for(let i=0;i<(quiet()?Math.ceil(n*.38):n);i++){
      const speed=rand(.45,1)*span, dir=i%2 ? d : -d;
      const vx=dir*speed*rand(.18,.86)+.18*d*speed, vy=rand(-.12,.46)*speed;
      const life=kind==='dust'?rand(.27,.58):kind==='flake'?rand(1.6,2.5):rand(2.2,3.8);
      launch(kind,x+rand(-6,6),y+rand(-3,2),z+rand(0,8),vx,vy,rand(.21,1.18)*speed,rand(.35,1.2)*size,life);
    }
  }
  function wave(x,y,z,scale){
    rings.push({x,y,z,age:0,scale});
    if(rings.length>12) rings.shift();
  }
  function impact(type,x,y,d=1) {
    d=Math.sign(d)||1;
    if(type==='board'||type==='break'){
      boardTime=time;
      const punch=type==='break', force=punch?292:174;
      x=Math.max(boardX-51,Math.min(boardX+51,x));
      spray('wood',x,boardY,50,d,punch?24:10,force,punch?17:9);
      spray('flake',x,boardY,61,d,punch?12:4,force*.77,punch?11:6);
      spray('dust',x,boardY,48,d,punch?16:8,force*.9,9);
      wave(x,boardY,50,punch?1.3:.93);
    } else if(type==='chip'){
      spray('wood',x,y,46,d,4,103,7);
    } else if(type==='shards'){
      spray('wood',x,y,26,d,14,195,14);spray('dust',x,y,23,d,8,124,7);wave(x,y,25,.75);
    } else if(type==='spill'||type==='table'){
      if(served){
        served=false;
        const t=table71.x,b=table71.y;
        launch('bowl',t-3,b,58,d*86,67,290,1,2);
        launch('pot',t-39,b,60,-92,24,188,1,2);
        launch('sauce',t+32,b,55,138,53,232,1,2);
        for(let i=0;i<9;i++) launch('stick',t+(i<7?-39:12),b,71,rand(-155,128),rand(14,94),rand(132,305),rand(19,31),4);
        spray('food',t-3,b,68,d,18,272,4.3);
      }
      if(type==='table'){
        tableTime=time;tableDown=true;
        spray('dust',table71.x,y,24,d,12,205,12);
        spray('wood',x,y,44,d,19,232,17);
        wave(x,y,49,1.35);
      }
    } else if(type==='tap'){
      tapTime=time;
      spray('dust',x,y,52,d,6,104,5); wave(x,y,52,.65);
    }
    if(crumbs.length>160)crumbs.splice(0,crumbs.length-160);
  }
  function advance(dt){
    time+=dt;
    for(const p of rings) p.age+=dt;
    rings=rings.filter(p=>p.age<.32);
    const n=crumbs.length;
    for(let i=0;i<n;i++) {
      const p=crumbs[i],k=p.kind;
      p.age+=dt;
      if(p.rest) continue;
      p.a+=p.spin*dt;
      if(k==='flake'){
        p.vx*=Math.exp(-1.45*dt);
        p.x+=Math.sin(12*p.age+p.spin)*dt*22;
      }
      p.x+=p.vx*dt;p.y+=p.vy*dt;
      p.vz-=(k==='flake'?369:k==='dust'?287:883)*dt; p.z+=p.vz*dt;
      if(p.z<=0&&p.vz<=0){
        if(k==='sauce'||k==='pot'||k==='bowl'){
          p.age=p.life; wave(p.x,p.y,0,.48);
          spray(k==='pot'?'wood':'china',p.x,p.y,1,Math.sign(p.vx),k==='bowl'?12:7,132,7.5);
          spray('dust',p.x,p.y,1,1,4,67,3);
        } else {
          p.z=0;p.vz*=-.29; p.vx*=.48; p.vy*=.38; p.spin*=.56;
          p.rest=p.vz<44||k==='flake'||k==='dust';
        }
      }
    }
    crumbs=crumbs.filter(p=>p.age<p.life && p.x>-50 && p.x<1210);
  }
  function tick(dt) {
    for(let remaining=dt;remaining>0;remaining-=1/120) advance(Math.min(remaining,1/120));
  }
  function shard(p){
    const k=p.kind,w=p.size,col=palette[k]?.[p.tint];
    if(k==='dust') {
      oval(0,0,w,w*.59,col); return;
    }
    if(k==='stick'){
      line(ink,2,-w*.5,0,w*.5,0);
      line('#f3b459',1,-w*.5,-.4,w*.5,-.4);
      line('#ad3820',1.4,w*.33,0,w*.5,0);return;
    }
    if(!col) {
      g.translate(0,k==='sauce'?3:7);
      paper(k,-18,-21,36,25,()=>vessel(k));
      return;
    }
    if(k==='food') { oval(0,0,w*.5,.89,col);return; }
    if(k==='wood') {
      path([-.52*w,0,-w*.08,-w*.14,w*.54,-.05*w,.23*w,.02*w,w*.29,.12*w],col,ink,.8);
      line(edge,.7,-.22*w,-.055*w,.34*w,-.078*w);
    } else {
      path([-w*.53,-.4*w,w*.25,-.19*w,w*.42,.15*w,-.27*w,.44*w],col,ink,.59);
      line(k==='china'?blue:'#854a32',.9,-w*.4,-.12*w,w*.14,-.08*w);
    }
  }
  function effects() {
    for (const r of rings) {
      const q=r.age/.32, w=(14+q*48)*r.scale;
      layer(c,proj(r.x,r.y),sightY(r.y)-r.z,0,()=>{
        g.globalAlpha*=(1-q)**2*(quiet()?.26:.83);
        g.scale(1,r.z?.69:.18);
        for(let j=0;j<3;j++){
          g.beginPath();g.arc(0,0,w,j*2.1+.3,j*2.1+1.86);
          g.lineWidth=(r.z?2.6:5)*(1-q)+.35;
          g.strokeStyle=j===2?'#ffc262':'#fff3cf';g.stroke();
        }
      });
    }
    if(tableDown&&time-tableTime<.69&&!quiet()){
      const t=time-tableTime;
      layer(c,proj(table71.x,table71.y),sightY(table71.y)-61-t*65,0,()=>steam(0,0,1-t/.69));
    }
    for(const p of crumbs){
      const x=proj(p.x,p.y),y=sightY(p.y);
      if(x<-30||x>990) continue;
      const opacity=cap((p.life-p.age)/(p.kind==='dust'?p.life:.5));
      if(p.size>=7&&p.z<55&&p.kind!=='dust')
        layer(c,x,y,0,()=>shadow(0,1,p.size*.73,2.5,.64*opacity*(1-p.z/56)));
      layer(c,x,y-p.z,0,()=>{
        g.globalAlpha*=opacity*(p.kind==='dust'?.26:1);
        if(p.rest)g.scale(1,.37);
        g.rotate(p.a);
        shard(p);
      });
    }
  }
  return {reset,tick,board,table,effects,impact,prop};
})();
