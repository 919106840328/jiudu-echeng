// A separate silhouette for the wreck. The engine bay, glass and front wheel
// are open holes. Only torn sections of the original taxi livery are reused.
const salvage71=(()=>{
  const {shape,path,wash,glow}=taxiArt71;
  const ink='#1d1922',rim='#be956b';
  function tick(v,t){
    const was=v.debris71;
    if(was?.settled)return;
    const time=softMotion?Math.max(t,1.28):t;
    const arc=(start,dur,high)=>{
      const u=clamp((time-start)/dur,0,1);
      return 4*high*u*(1-u);
    };
    const flight=clamp(time/.54,0,1),roll=clamp((time-.54)/.73,0,1);
    const fall=clamp(time/.77,0,1),rock=clamp((time-.77)/.29,0,1);
    const tyreX=-54-39*flight+20*roll*(2-roll);
    const lampX=2+40*fall+7*rock;
    v.debris71={
      age:time,settled:time>=1.28,
      lift:arc(0,.35,12)+arc(.35,.15,3),
      drop:easeA2((time-.11)/.26),
      wheel:{x:tyreX,y:-14+22*flight+14*roll-arc(0,.54,43)-arc(.54,.24,14)-arc(.78,.15,5),
        tilt:easeA2((time-.93)/.34),spin:-flight*5.2+roll*1.6},
      sign:{x:lampX,y:mix(-77,13,fall)-arc(0,.77,57)-arc(.77,.29,9),
        spin:6.52*fall+rock*.23}
    };
    // Report each landing from simulation time, never from repaints.
    if(!was||softMotion)return;
    if(was.age<.35&&t>=.35){noiseLayer(.15,345,.26);cue23('slam',.4,.74)}
    if(was.age<.54&&t>=.54){
      taxiArt71.splash(v,v.x-v.d*tyreX,v.y+21,1.35);
      tone(109,.16,'triangle',.24,43);
    }
    if(was.age<.77&&t>=.77){
      taxiArt71.splash(v,v.x-v.d*lampX,v.y+18,.65);
      cue23('chips',.3,.86);tone(1193,.16,'sine',.065,648);
    }
  }
  function gradient(y,h,...colors){
    const g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  function strip(pts,tint){
    c.save();path(pts);c.clip();stamp('traffic',0,183/551,-1,5);
    c.fillStyle=tint;c.fillRect(-94,-91,188,100);c.restore();
    path(pts);c.strokeStyle=ink;c.lineWidth=1.15;c.stroke();
  }
  function road(t){
    shadow(-6,-1,103,10,.63);
    for(let i=0;i<10;i++){
      c.save();c.translate(-87+i*17,2+Math.cos(11*i)*5);c.scale(1,.29);
      wash(0,0,32,i*23,.72,false);c.restore();
    }
    const fade=clamp((t-.18)*2,0,1);
    if(!fade)return;
    c.save();c.globalAlpha*=fade;
    for(let i=0;i<38;i++){
      const x=-15+Math.sin(4.72*i+i*.091)*107,y=1+(11*i%21);
      const w=1.1+(i*19%14)*.26;
      line(x-w,y+1,x+w+2,y+2,'#231d24ce',1.22);
      shape([x-w,y,x+.7,y-w*.63,x+w,y+.8],i%4?'#443338':'#89a093',ink,.49);
      line(x-w,y,x,y-w*.62,i%4?rim:'#f9f1d7',.65);
    }
    c.restore();
  }
  function tyre(x,y,spin,tilt,black){
    c.save();c.translate(x,y);
    if(tilt){
      c.rotate(-tilt*.19);
      ellipse(0,tilt*7,13.6,14-tilt*8,'#191821');
      for(let i=-11;i<13;i+=3)line(i,6,i+1,10,'#382f33',1.1);
      c.scale(1,1-tilt*.53);
    }
    c.rotate(spin);
    c.beginPath();c.arc(0,0,13.55,0,TAU);c.clip();
    // Sampling the near-side wheel preserves the atlas's six-lug steel rim.
    c.drawImage(images.traffic,415,390,82,82,-13.6,-13.6,27.2,27.2);
    ellipse(0,0,14,14,black?'#27191a95':'#23171d51');
    ellipse(0,0,11.8,11.8,'#7061596e',false,1.3);
    ellipse(0,0,6.8,6.8,black?'#6c5347':'#a49275',false,.9);
    ellipse(0,0,3.8,3.8,ink);
    for(let i=0;i<6;i++){
      c.rotate(TAU/6);
      ellipse(5.3,0,.91,.91,black?'#7b6255':'#bea686');
      line(11,0,12.5,.51,'#483f47',.8);
    }
    c.restore();
  }
  function motor(t){
    // Buckled radiator, sheared shock and exposed axle.
    shape([-87,-7,-82,-27,-74,-22,-73,-36,-66,-32,-58,-38,-53,-31,-41,-37,
      -32,-23,-35,-5,-54,-2,-68,-6,-77,0],gradient(-35,30,'#694633','#33272a','#171621'));
    c.save();c.translate(-74,-19);c.rotate(-.29);
    shape([-9,-8,8,-11,11,7,-8,10],'#201c25',ink,1.5);
    for(let i=0;i<6;i++)line(-8,-6+i*2.7,8,-8+i*2.8,i%2?rim:'#675450',1);
    line(-7,-8,-6,9,'#836353',1.5);line(7,-9,9,7,'#6a5a52',2);c.restore();
    for(let i=0;i<3;i++){
      const x=-68+i*8,y=-27-4*Math.sin(i*2);
      line(x,y,x+5,y+15,'#15141c',6);line(x,y,x+5,y+15,'#6a5044',3);
      line(x,y,x+4,y+11,'#e0a36d',.79);
    }
    for(let j=0;j<2;j++){
      c.beginPath();c.moveTo(-58+j*8,-23);c.bezierCurveTo(-88,-28,-65,9,-91+j*15,1);
      c.lineWidth=1.85;c.strokeStyle=j?'#774132':ink;c.stroke();
    }
    shape([-64,-14,-56,-19,-43,-15,-40,-6,-58,0,-66,-4],'#17161f');
    ellipse(-55,-7,7.8,7.1,'#725648');ellipse(-55,-7,6,6,'#382e30');
    for(let i=0;i<5;i++)ellipse(-55+4*Math.cos(TAU*i/5),-7+4*Math.sin(TAU*i/5),1,1,'#b68b65');
    ellipse(-55,-7,2.1,2.1,ink);
    // Folded bonnet torn down the middle, still caught on one hinge.
    c.save();c.translate(-40,-25);c.rotate(-.09+Math.sin(t*23)*Math.exp(-t*3)*.51);
    shape([0,5,-11,-7,-15,-4,-23,-21,-31,-17,-38,-30,-24,-27,-18,-30,-9,-18,-6,-18,4,0],
      gradient(-30,30,'#807554','#354034','#373034','#191820'),ink,1.5);
    shape([-37,-29,-24,-25,-18,-28,-25,-20],'#a89163',null);
    line(-21,-22,-10,-10,rim,1.27);line(-30,-18,-23,-21,'#d7ad6c',1);
    line(-10,-8,-6,-16,'#978566',1.45);c.restore();
    shape([-94,1,-89,-14,-76,-8,-69,-10,-73,-4,-84,-4,-85,2],
      gradient(-14,18,'#8f714c','#423332','#211e27'));
    line(-88,-13,-79,-9,'#dbad7b',1.3);
  }
  function shell(){
    // The sill tips onto the axle. Leave open sky above the steering column.
    shape([-46,-5,-46,-26,-35,-33,-31,-30,3,-35,31,-43,59,-40,83,-35,81,-14,
      68,-10,62,-21,48,-26,34,-18,26,-6,-30,1],
      gradient(-38,40,'#3a2b2b','#241e25','#151522'),ink,1.4);
    // Retain a tilted section of the original checker stripe at the rear.
    c.save();c.translate(46,-15);c.rotate(-.061);c.translate(-46,15);
    strip([1,-39,18,-35,29,-41,45,-38,55,-43,78,-39,85,-30,79,-22,86,-16,75,-12,
      65,-12,60,-23,48,-29,37,-25,30,-15,28,-10,12,-10,6,-14,2,-13,4,-21],'#291d22a6');
    c.restore();
    line(6,-15,28,-14,'#5e5746',2);line(33,-31,39,-20,ink,1.4);
    line(12,-36,10,-16,'#231c25',1.2);
    shape([63,-37,79,-36,88,-42,92,-34,86,-27,80,-25,84,-32,73,-31],'#433534');
    line(80,-36,88,-41,'#b89162',1.24);
    shape([80,-27,83,-28,86,-23,81,-19,76,-24],'#812e22');
    line(76,-24,80,-25,'#f77b38',1);
    shape([66,-17,90,-23,97,-20,92,-16,79,-16,70,-11],'#433732');
    line(68,-17,90,-22,'#ac8c63',1.5);
    // Trunk sprung open.
    shape([45,-40,61,-47,64,-53,80,-58,80,-52,70,-49,66,-42,55,-39],'#443731');
    line(62,-47,66,-53,'#79644d',2);line(65,-53,79,-58,'#b4a07a',1.2);
    // The back pillar survived. The roof folds down into the cabin.
    shape([54,-38,38,-55,19,-59,13,-56,3,-59,-2,-53,-17,-49,-27,-55,-37,-52,
      -28,-50,-21,-43,-8,-47,4,-49,3,-37,9,-35,11,-52,20,-52,30,-48,42,-37],
      gradient(-61,26,'#a0825b','#4a3932','#302630'),ink,1.6);
    line(-34,-52,-27,-54,'#cb9e64',1.3);line(-25,-53,-19,-47,'#e0af72',.96);
    line(-10,-51,3,-58,'#c59864',1.26);line(18,-58,37,-54,'#cdb084',1.2);
    line(34,-52,47,-39,'#695e55',2.4);
    shape([13,-51,22,-51,17,-49,18,-45,15,-48,12,-47],'#6c8792',ink,.75);
    shape([29,-45,39,-37,34,-35,32,-40,28,-39],'#7f9095',ink,.65);
    // Melted front seat, cracked steering wheel and a dangling window frame.
    shape([-13,-27,-10,-41,-3,-45,1,-37,-1,-31],'#514142');
    shape([-12,-26,-9,-39,-4,-42,-1,-36,-3,-34,-10,-32],'#393140',null);
    line(-9,-36,-4,-38,'#816c5d',.87);line(-9,-33,-2,-35,'#171520',.95);
    line(-36,-20,-30,-36,'#11101b',3);
    c.save();c.translate(-31,-36);c.rotate(.48);ellipse(0,0,3.2,7.8,'#211d26',false,2);c.restore();
    line(-38,-26,-41,-37,ink,2.7);line(-41,-37,-36,-45,'#463635',2.2);
    line(-39,-30,-40,-36,'#aa8e6e',.9);
    line(-42,-3,31,-10,'#645147',2.4);line(-42,-1,29,-7,ink,2.4);
    for(let i=0;i<17;i++){
      const x=8+i*4.4,h=2+(i*11)%16;
      line(x,-34,x-3,-34+h,i%3?'#23192487':'#855238ad',1+i%3);
    }
    // Rust, torn edges and a few thin copper wires inside the burnt cabin.
    c.beginPath();c.moveTo(6,-49);c.bezierCurveTo(10,-41,21,-24,23,-50);
    c.strokeStyle='#191920';c.lineWidth=1.42;c.stroke();
    c.beginPath();c.moveTo(7,-49);c.bezierCurveTo(9,-41,20,-28,21,-47);
    c.strokeStyle='#93533b';c.lineWidth=.85;c.stroke();
    for(const [x,y,w] of [[11,-23,10],[34,-47,5],[62,-33,7],[-18,-48,3],[82,-27,4]]){
      line(x,y,x+w,y-2,'#14111c',1.22);
      line(x+1.5,y+.7,x+w*.7,y-.4,'#dac099',.69);
    }
    for(let i=0;i<67;i++){
      const x=6+((i*73)%77),y=-36+(i*17)%10;
      line(x,y,x-1-i%3,y+1.31,i%4?'#21171e88':'#bf8e5c92',.63);
    }
    shape([36,-49,39,-50,37,-51,44,-44,40,-45,44,-41,38,-44],'#291d24',null);
    line(12,-54,19,-56,'#ac8a65',.86);
    line(73,-49,79,-53,'#796250',1.2);
    line(0,-8,27,-11,'#181620',1.4);
  }
  function looseDoor(t){
    c.save();c.translate(-34,-25);c.rotate(.24+.43*Math.sin(t*15)*Math.exp(-t*3.1));
    c.translate(36,37);
    strip([-36,-38,-30,-42,-23,-39,-15,-42,-11,-39,-4,-41,1,-34,-2,-13,-7,-11,-10,-14,
      -24,-11,-34,-16,-31,-28],'#2d1f2399');
    shape([-34,-37,-36,-47,-31,-53,-31,-49,-33,-46,-30,-37],'#453432');
    line(-23,-41,-19,-38,'#b2c4b8',1.6);line(-32,-22,-21,-25,'#281e27',1.3);
    shape([-24,-12,-12,-26,-15,-20,-7,-23,-16,-17,-12,-14],'#1c1c24');
    line(-24,-12,-14,-23,'#997759',1.1);line(-27,-15,-32,-18,rim,1);
    line(-25,-20,-11,-30,'#49362d',1.41);line(-24,-21,-17,-26,'#d7ad79',.8);
    for(let i=0;i<21;i++){
      const x=-29+(i*13)%24,y=-37+i%9;
      line(x,y,x+1,y+2+i%4,i%3?'#231b22ae':'#9153348e',.86);
    }
    line(-13,-37,-6,-37,'#1c1c24',2);line(-12,-38,-8,-38,rim,.85);
    c.restore();
  }
  function draw(v,x,y,s){
    const a=v.debris71,{age:t}=a;
    c.save();c.translate(x,y);c.scale(-v.d*s,s);c.lineJoin='round';c.lineCap='round';
    road(t);tyre(47,-11,0,0,true);
    c.save();c.translate(45,-a.lift);c.rotate(-.045*a.drop+.005*a.lift);c.translate(-45,0);
    shell();motor(t);looseDoor(t);c.restore();
    const age=v.t-v.blastAt;
    if(age<9){
      const strength=1-easeA2((age-1.6)/5.4);
      c.save();c.globalAlpha*=1-easeA2((age-2)/7);
      glow(-68,-20,34,21,'#ec581d62');
      for(let j=0;j<13;j++){
        const u=-80+(j*17)%38,w=-22+5*Math.sin(j*13);
        line(u,w,u+2.6,w-.9,Math.sin(age*5+j)>0?'#ffa23c':'#d85121',.87);
      }
      c.restore();
      for(let i=0;i<4;i++){
        const h=12+Math.sin(age*12+i*11)*4;
        celFx((Math.floor(age*6)+i)%2,-77+i*10,-22-i*2,h,h*1.6,.25,strength*.76);
      }
    }
    c.restore();
  }
  function loose(v){
    const {age:t,wheel,sign}=v.debris71;
    c.save();c.translate(proj(v.x,v.y),sightY(v.y));c.scale(-v.d*depth(v.y),depth(v.y));
    shadow(wheel.x,Math.min(1,t/.96)*35,15,4,.45);
    tyre(wheel.x,wheel.y,wheel.spin,wheel.tilt,false);
    shadow(sign.x,18,11,3,.43);
    c.save();c.translate(sign.x,sign.y);c.rotate(sign.spin);
    shape([-10,5,-8,-2,-5,-7,5,-6,10,5],gradient(-7,12,'#ffd457','#b46818','#583724'),ink,1.23);
    line(-10,5,10,5,ink,2);line(-5,-6,4,-5,'#ffec9e',1);
    line(-1,-5,-3,-2,ink,.88);line(-3,-2,2,2,ink,.88);c.restore();
    c.restore();
  }
  return {draw,tick,loose};
})();
