// 江上酒 · 以壶皮的原画坐标描内壁。液面只读模拟时钟，不以绘制帧推进。
const drinkVessel=(()=>{
  const sat=n=>Math.max(0,Math.min(1,n||0));
  function brush(c,x,y,u,v,a,b,r,col){
    c.beginPath();c.moveTo(x,y);
    const k=r/Math.max(1,Math.hypot(b-x,a-y)),dx=(y-b)*k,dy=(a-x)*k;
    c.quadraticCurveTo(u+dx,v+dy,a,b);c.quadraticCurveTo(u-dx,v-dy,x,y);
    c.fillStyle=col;c.fill();
  }
  function fleck(c,x,y,w,h,col,angle=0){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fill();
  }
  function base(c){
    // 飞白与岸边的两笔芦叶，留出呼吸的空隙。
    const g=c.createRadialGradient(-5,37,2,-5,37,51);
    g.addColorStop(0,'#141511d9');g.addColorStop(.65,'#1018198a');g.addColorStop(1,'#23232100');
    c.fillStyle=g;c.fillRect(-58,-16,122,78);
    brush(c,-53,36,-21,60,49,40,11,'#0e1717b4');
    brush(c,-51,38,-6,57,36,43,8,'#152021ec');
    brush(c,-40,49,7,57,57,42,3,'#202324cb');
    brush(c,-47,41,-29,52,47,47,1.5,'#c4996266');
    brush(c,3,47,33,45,54,34,2.5,'#181d1cbc');
    brush(c,16,46,36,43,39,35,1.5,'#131a18bf');
    brush(c,22,42,34,36,52,36,1.1,'#191e1dba');
    brush(c,19,43,27,39,30,28,2.8,'#17201e');
    brush(c,24,42,35,35,44,36,2.8,'#17201e');
    brush(c,26,45,39,47,51,42,1.7,'#0e1818cc');
    for(const [x,y,r] of [[-48,40,1.3],[-52,37,.68],[37,32,1],[44,43,.8],[32,49,1.2],[24,52,.66],[-39,48,.9]])
      fleck(c,x,y,r*1.25,r*.72,'#161a18d6',-.32);
  }
  // 朱砂由壶底往上提笔。同一条贝塞尔曲线上分出几缕飞白，酒醒时沿原路退笔。
  function mark(c,d,hit){
    if(!d)return;
    const spine=[],n=Math.ceil(18+39*d);
    for(let i=0;i<=n;i++){
      const u=i/n,t=d*u,s=1-t;
      const x=-12*s*s*s-3*57*s*s*t-3*59*s*t*t-13*t*t*t;
      const y=51*s*s*s+3*48*s*s*t-3*8*s*t*t-23*t*t*t;
      const dx=-45*s*s-4*s*t+46*t*t,dy=-3*s*s-112*s*t-15*t*t;
      const m=1/Math.hypot(dx,dy);
      const p=Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(u,.69))),.78);
      spine.push([x,y,dy*m,-dx*m,p*Math.min(1,d*7)]);
    }
    function hair(bend,width,col,start=0,end=1){
      const a=Math.floor(n*start),b=Math.ceil(n*end);
      c.beginPath();
      for(const face of [1,-1])for(let j=0;j<=b-a;j++){
        const k=face===1?a+j:b-j;
        const [x,y,nx,ny,w]=spine[k];
        const v=(k-a)/(b-a),l=Math.sin(Math.PI*v);
        const o=bend*(.65+.35*w)+face*width*w*(.61+.39*l);
        if(!j&&face===1)c.moveTo(x+o*nx,y+o*ny);else c.lineTo(x+o*nx,y+o*ny);
      }
      c.closePath();c.fillStyle=col;c.fill();
    }
    hair(.05,3.35,'#23181ad9');
    hair(.33,2.85,'#762a21');
    hair(.66,1.95,hit>.4?'#f1c97e':'#ad3928',.04,.985);
    hair(1.36,.5,'#edbb78c9',.13,.81);
    hair(-1.18,.33,'#511e197a',.19,.7);
    hair(3.95,.4,'#992f22d9',.32,.91);
    hair(-3.25,.29,'#571d1be0',.04,.61);
  }
  function interior(c){
    c.beginPath();c.moveTo(627,158);
    c.bezierCurveTo(585,260,392,278,369,448);
    c.bezierCurveTo(353,544,421,578,400,673);
    c.bezierCurveTo(372,782,234,790,129,939);
    c.bezierCurveTo(26,1080,40,1255,135,1382);
    c.bezierCurveTo(245,1534,547,1520,663,1369);
    c.bezierCurveTo(777,1210,737,1013,623,890);
    c.bezierCurveTo(514,775,511,689,579,611);
    c.bezierCurveTo(676,543,710,470,669,330);
    c.bezierCurveTo(646,255,643,209,660,170);
    c.closePath();c.clip();
    // The two red cords sit in front of the liquid, including when it flows past the waist.
    c.beginPath();c.rect(0,0,1024,1536);
    c.moveTo(328,586);c.bezierCurveTo(423,671,506,683,600,703);
    c.lineTo(599,742);c.bezierCurveTo(431,699,371,779,252,798);
    c.lineTo(263,764);c.bezierCurveTo(355,728,442,710,477,708);
    c.bezierCurveTo(398,681,350,665,328,625);c.closePath();
    c.clip('evenodd');
  }
  // Keep a slim reserve of rice paper along the contour. Warm wash preserves the dry ink.
  function wine(c,s,soft){
    const f=sat(s.fill);
    // 壶皮的暖色固定在原画上，酒色才随液面起落。
    c.save();interior(c);
    c.globalCompositeOperation='multiply';
    const shell=c.createLinearGradient(94,760,758,991);
    shell.addColorStop(0,'#d4ad83');shell.addColorStop(.39,'#ffeac9');
    shell.addColorStop(.72,'#eecb9b');shell.addColorStop(1,'#d4ad83');
    c.fillStyle=shell;c.fillRect(0,0,820,1536);
    if(!f){c.restore();return}
    const t=soft?0:s.time||0;
    const tilt=soft?0:Math.max(-1,Math.min(1,s.slosh||0));
    const y=1505-1022*f-239*f*f;
    const center=405+182*sat((f-.53)/.47);
    const wave=soft?0:4+12*Math.abs(tilt);
    const a=Math.sin(t*4.4)*wave,b=Math.cos(t*3.7)*wave;
    c.translate(center,y);c.transform(1,-tilt*.129,0,1,0,0);c.translate(-center,0);
    function meniscus(offset){
      c.beginPath();c.moveTo(-16,offset-29);
      c.bezierCurveTo(169,offset+3+a,291,offset+2+b,421,offset-1);
      c.bezierCurveTo(522,offset-2-a,724,offset+9-b,805,offset-31);
    }
    c.globalAlpha*=sat(f*20);
    c.globalCompositeOperation='multiply';
    const g=c.createLinearGradient(0,-6,0,Math.max(42,1490-y));
    g.addColorStop(0,'#b16b49');g.addColorStop(.08,'#db9b70');
    g.addColorStop(.28,'#be714f');g.addColorStop(.62,'#9c533d');
    g.addColorStop(.85,'#bd8667');g.addColorStop(1,'#f3e0b8');
    meniscus(-4);c.lineTo(805,1580);c.lineTo(-16,1580);c.closePath();c.fillStyle=g;c.fill();
    c.save();c.clip();
    c.transform(1,tilt*.129,0,1,0,-y-center*tilt*.129);
    const shade=c.createRadialGradient(396,1060,124,387,1085,417);
    shade.addColorStop(0,'#f5e4c418');shade.addColorStop(.65,'#cfa87640');shade.addColorStop(1,'#683b2960');
    c.fillStyle=shade;c.fillRect(0,704,813,835);
    brush(c,44,1166,96,895,355,847,69,'#f5e4c429');
    brush(c,710,1130,722,1345,480,1474,67,'#70443856');
    // A brush of mist lightens the riverbank. Keep the bottom sail intact.
    const mist=c.createLinearGradient(0,1160,0,1510);
    mist.addColorStop(0,'#efe2c500');mist.addColorStop(.52,'#f5e4c485');mist.addColorStop(1,'#f5e4c4c0');
    c.globalCompositeOperation='soft-light';c.fillStyle=mist;c.fillRect(0,1160,811,350);
    c.globalCompositeOperation='screen';
    brush(c,135,1166,108,1030,322,868,41,'#efd6a42e');
    brush(c,460,1274,443,1236,98,1212,23,'#f1c97e24');
    c.restore();
    meniscus(8);c.lineWidth=19;c.strokeStyle='#844131a5';c.stroke();
    c.globalCompositeOperation='source-over';
    meniscus(-4);c.lineWidth=14;c.strokeStyle='#f6d599';c.stroke();
    brush(c,138,9,378,32-a*.8,607,5,11,'#f1c97e9a');
    if(s.refill>0)brush(c,81,5,403,19-a,791,1,12,'#fff0c8');
    c.restore();
  }
  function hud(c,s){
    const soft=typeof softMotion!=='undefined'&&softMotion;
    c.save();c.translate(60,478);
    base(c);mark(c,sat(s.drunk),sat(s.hit));
    c.save();
    c.translate(-36,-55);c.scale(.07,.07);
    c.imageSmoothingEnabled=true;
    c.drawImage(images.jiangHu,0,0,1024,1536);
    // Lightly strengthen the outer ink where the contour crosses dark paving stones.
    brush(c,378,362,322,459,354,548,9,'#281c13b0');
    brush(c,579,686,532,758,631,849,9,'#2b1d16bd');
    brush(c,147,856,-12,1050,31,1257,11,'#191619b5');
    brush(c,677,929,810,1157,687,1404,11,'#291a1a80');
    wine(c,s,soft);
    c.restore();c.restore();
  }
  return {hud};
})();
