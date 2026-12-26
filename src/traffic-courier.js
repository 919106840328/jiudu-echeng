// The only saved state is the original {item, remain}. Everything below is
// disposable street choreography. deliver() owns the one settlement.
const trafficCourier=(()=>{
  const entry=2.62,decision=1.14,flight=.62;
  function bell(d){
    if(!sound||!ac)return;
    const channel=ac.createStereoPanner?.();
    if(channel){channel.pan.value=-d*.67;channel.connect(bus)}
    for(const delay of [0,.205]){
      for(const [hz,vol] of [[1280,.115],[2510,.043]]){
        const o=ac.createOscillator(),gain=ac.createGain(),t=ac.currentTime+delay;
        o.frequency.setValueAtTime(hz,t);
        gain.gain.setValueAtTime(.0001,t);
        gain.gain.exponentialRampToValueAtTime(vol,t+.006);
        gain.gain.exponentialRampToValueAtTime(.0001,t+.28);
        o.connect(gain);gain.connect(channel||bus);o.start(t);o.stop(t+.29);
      }
    }
  }
  function step(order){
    const time=order.remain;
    if(!trafficLife.street()||time>entry+.9||parcel)return false;
    if(!courier){
      if(time<=flight)return false;
      const dx=Number(!!down.KeyD)-Number(!!down.KeyA);
      const d=player.x+dx*195>cam+560?1:-1;
      const y=vehicle?.type===1||zone==='foodlane'?lanes[1]:player.y>417?468:377;
      courier={...vehicles[3],type:3,d,y,service:true,item:order.item,t:entry-time,
        x:cam+(d<0?1000:-40),route:'',until:Math.max(.01,Math.min(time,entry)-decision)};
    }
    const r=courier;
    r.t=entry-time;
    if(r.t<0)return false;
    if(!r.rang){
      r.rang=true;r.start=cam+(r.d<0?961:-1);bell(r.d);
    }
    const target=gap=>clamp(player.x-r.d*gap,cam+62,cam+898);
    if(!r.route){
      const q=clamp(1-(time-decision)/r.until,0,1);
      r.x=mix(r.start,target(215),q);
      if(time>decision)return false;
      const blocked=foes.some(f=>!f.dying&&f.hp>0&&f.z<r.clear&&abs(f.y-r.y)<=r.lane+6&&
        (f.x-player.x)*r.d<=72&&(f.x-r.x)*r.d>=-40);
      r.route=blocked?'detour':'direct';r.turn=r.x;r.laneY=r.y;
      r.around=vehicle?.type===1?498:r.y<420?474:376;
    }
    if(r.route==='detour'){
      const u=clamp(1-time/decision,0,1),bend=clamp(3*u,0,1);
      r.x=mix(r.turn,player.x+r.d*48,u);
      r.y=mix(mix(r.laneY,r.around,easeA2(bend)),player.y,easeA2(clamp((u-.62)/.38,0,1)));
      return true;
    }
    r.x=mix(r.turn,target(136),clamp((decision-time)/(decision-flight),0,1));
    return false;
  }
  function box(r){
    const x=-r.d*34;
    c.save();c.translate(x,-49);
    rect(-17,-17,34,32,'#442c1d');
    rect(-15,-15,30,28,'#fee6a3');
    rect(-16,-13,32,3,'#267062');
    rect(-16,9,32,3,'#267062');
    rect(-9,-9,18,17,'#ac3520');
    c.fillStyle='#ffedb9';c.font='bold 15px KaiTi,serif';c.textAlign='center';c.textBaseline='middle';
    c.fillText(r.item>=3?'桂':'周',0,0);
    for(const t of [r.t-.17,r.t-.375]){
      if(t<0||t>.65)continue;
      c.globalAlpha=1-t/.65;
      ellipse(r.d*55,-5,9+36*t,8+27*t,'#ffe292',false,2.4);
    }
    c.restore();
  }
  function stampEntry(r){
    const t=r.t;
    if(!r.d||t>.18)return;
    const d=r.d,x=d===1?38:922;
    c.save();c.translate(x,sightY(r.y)-2);
    c.globalAlpha=clamp((t+.9)*5,0,1)*clamp((.18-t)*4,0,1);
    c.save();c.rotate(.06*d);
    rect(-19,-19,38,38,'#173c36');rect(-17,-17,34,34,'#ffe5aa');
    rect(-13,-13,26,26,'#9b341f');
    c.fillStyle='#ffebae';c.font='bold 21px KaiTi,serif';c.textAlign='center';c.textBaseline='middle';
    c.fillText(r.item>=3?'桂':'周',0,1);c.restore();
    for(let i=0;i<3;i++){
      const n=(softMotion?0:(t+.9)*26)+31+14*i;
      for(const sign of [-1,1]){
        line(d*(n-8),sign*9,d*n,0,'#183633dc',6);
        line(d*(n-8),sign*9,d*n,0,'#bffff0',3);
      }
    }
    c.restore();
  }
  function paint(r){
    if(r.exiting||parcel||r.route==='direct')return;
    if(r.t<0){stampEntry(r);return}
    const y=sightY(r.route==='detour'?r.around:r.y);
    c.save();
    if(r.d===1){c.translate(960,0);c.scale(-1,1)}
    const screenX=(x,y)=>r.d===1?960-proj(x,y):proj(x,y);
    const edge=clamp(screenX(r.x,r.y),0,960);
    const start=clamp(screenX(player.x+72*r.d,player.y),0,edge);
    rect(start,y-27,edge-start,54,'#4de6c336');
    for(let i=0;i<20;i++){
      const x=edge-i*55-(softMotion?0:live*82%55);
      if(x<start)break;
      for(const side of [-1,1]){
        const py=y+side*22;
        line(x,py,x+24,py,'#134642da',3.5);
        line(x,py-1,x+24,py-1,'#a8ffe1',2);
        line(x+6,py-5,x,py,'#ecffca',2);line(x+6,py+5,x,py,'#ecffca',2);
      }
    }
    c.restore();stampEntry(r);
  }
  return {step,box,paint};
})();
