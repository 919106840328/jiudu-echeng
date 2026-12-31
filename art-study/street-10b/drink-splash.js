// The motion clock is owned by the flask. No live particles or timers:
// a pause freezes this exposure, an interruption clears it immediately.
const drinkSplash = (() => {
  const length=.78, gulp=.45;
  const ink='#381b19', rust='#a24316', amber='#ee9123', pale='#fff1b2';
  const cap=u=>u<0?0:u>1?1:u;
  const quiet=()=>typeof softMotion!=='undefined'&&softMotion;
  function ease(t){const u=cap(t);return u*u*(3-2*u)}
  function visible(f,s){
    return s?.p>0&&s.p<1&&f&&(!f.kind||f.kind==='hero')&&
      !f.dying&&!f.gone&&!f.a&&!f.stand&&!f.cargo&&!f.qiHold&&!(f.hp<=0||f.stun>0||f.knock>0||f.toss>0)&&
      typeof drinkPose!=='undefined'&&typeof drinkPose?.anchor==='function';
  }
  function sample(s,t){
    return drinkPose.anchor({...s,p:t/length,time:(s.time||0)+t-s.p*length});
  }
  function enter(c,f,alpha){
    c.save();c.translate(0,-(f.z||0));c.scale(f.dir<0?-1:1,1);
    c.globalAlpha*=alpha;
  }
  function dot(c,x,y,r,h,color){
    c.beginPath();c.ellipse(x,y,r,h,0,0,6.284);c.fillStyle=color;c.fill();
  }
  // The main cut is a wet stroke, broken along the outside of its turn.
  function sweep(c,a,b,wide,span,alpha){
    if(!a||!b||alpha<=0)return;
    const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.sqrt(dx*dx+dy*dy);
    if(len<6)return;
    c.save();
    c.translate(a[0],a[1]);c.transform(dx/len,dy/len,-dy/len,dx/len,0,0);
    c.globalAlpha*=alpha*ease((len-6)/13);
    const bow=Math.min(len*.63,span),w=Math.min(wide,len*.19);
    c.beginPath();c.moveTo(0,0);
    c.bezierCurveTo(len*.36,bow*.72,len*.77,bow+w*.87,len,0);
    c.bezierCurveTo(len*.74,bow-w,len*.41,bow*.57,0,0);
    c.fillStyle=ink;c.fill();
    if(wide>4){
      c.beginPath();c.moveTo(len*.12,bow*.24);
      c.bezierCurveTo(len*.52,bow*.98,len*.79,bow+w*.32,len,0);
      c.bezierCurveTo(len*.73,bow-w*.38,len*.39,bow*.59,len*.12,bow*.24);
      c.fillStyle=amber;c.fill();
      c.beginPath();c.moveTo(len*.19,bow*.39);
      c.bezierCurveTo(len*.53,bow*.98,len*.74,bow*.91,len*.94,bow*.25);
      c.strokeStyle=pale;c.lineWidth=1.02;c.stroke();
      dot(c,len*.21,bow*.4+3,.84,.68,ink);
      dot(c,len*.34,bow*.64+3.7,1.16,.8,rust);
      dot(c,len*.84,bow*.54+3,1,.63,pale);
    }
    c.beginPath();c.moveTo(len*.32,bow*.61+w*.31);
    c.quadraticCurveTo(len*.51,bow*.80+w*.77,len*.65,bow*.68+w*.58);
    c.moveTo(len*.72,bow*.58+w*.63);
    c.quadraticCurveTo(len*.86,bow*.45+w*.53,len*.95,bow*.24+w*.34);
    c.strokeStyle=rust;c.lineWidth=.82;c.stroke();
    c.restore();
  }
  // Let the neck clear the chin before the downward twist releases
  // the wine. Each fleck then follows a fixed ballistic trajectory.
  const release=.583;
  function toss(c,s,t){
    const dt=t-release;
    if(dt<=0||!(s.sip>0))return;
    const origin=sample(s,release)?.neck,prev=sample(s,release-.024)?.neck;
    if(!origin||!prev)return;
    const vx=120+Math.min(158,Math.max(0,(origin[0]-prev[0])*16));
    const vy=Math.min(24,Math.max(-51,(origin[1]-prev[1])*11-58));
    const n=[2,3,5][s.form]||2;
    c.save();c.translate(origin[0],origin[1]);
    c.globalAlpha*=ease(dt/.02)*(1-ease((t-.726)/.052));
    for(let i=0;i<n;i++){
      const u=dt-.006*i;
      if(u<=0)break;
      const v=vx*(1-i*.104)*(s.second?1.09:1);
      const rise=vy+((i*89)%140)-87;
      const x=v*u, y=(rise+1810*u)*u;
      const r=(i===0?1.87:i===2?1.31:.86)*(s.second?1.12:1);
      const back=Math.min(u,i===0?.072:i===2?.035:.012)*(1-.83*ease(u/.145));
      const tx=x-v*back,ty=y-(rise+1810*(2*u-back))*back;
      c.beginPath();c.moveTo(tx,ty);
      const mid=(ty+y)*.5-905*back*back;
      c.quadraticCurveTo((tx+x)*.5+r,mid-r,x+r*.51,y-r*.65);
      c.quadraticCurveTo(x+r,y+r*1.5,x-r*.73,y+r*.6);
      c.quadraticCurveTo((tx+x)*.5-r*.42,mid,tx,ty);
      c.fillStyle=amber;c.fill();
      c.lineWidth=.59;c.strokeStyle=rust;c.stroke();
      dot(c,x,y,r*.82,r*.77,amber);
      dot(c,x-r*.16,y-r*.32,r*.56,r*.39,pale);
    }
    c.restore();
  }
  function back(c,f,s){
    if(!visible(f,s)||quiet())return;
    const t=s.p*length;
    if(t<.144||t>.778||(t>=.468&&t<=release))return;
    enter(c,f,1);
    if(t>.194&&t<.468){
      const now=sample(s,Math.min(t,.433)),old=sample(s,Math.max(.164,t-.134));
      const alpha=ease((t-.194)/.092)*(1-ease((t-.376)/.092));
      sweep(c,old?.tail,now?.tail,s.form===2?5.3:3.4,s.form===2?29:18,alpha*(s.form===2?.71:.46));
      if(s.form===2&&t<.392)sweep(c,old?.tip,now?.tip,2.1,10,alpha*.3);
    }
    if(t>release)toss(c,s,t);
    c.restore();
  }
  function front(c,f,s){
    if(!visible(f,s))return;
    const t=s.p*length;
    if(t<.30||t>.585)return;
    const pose=drinkPose.anchor(s);
    if(!pose?.mouth||!pose.neck)return;
    const [x,y]=pose.mouth,dx=pose.neck[0]-x,dy=pose.neck[1]-y;
    if(dx*dx+dy*dy>8*8||dy>2)return;
    const struck=t>=gulp-1e-6&&s.sip>0;
    const flash=struck?1-ease((t-gulp)/.117):0;
    const alpha=ease((t-.30)/.058)*(1-ease((t-.514)/.071));
    const soft=quiet();
    enter(c,f,alpha*(soft?.69:1));c.translate(x,y);
    if(dx*dx+dy*dy>3){
      // A small curved thread stops at the lips. No halo around the face.
      c.beginPath();c.moveTo(dx*.95,dy*.95);
      c.quadraticCurveTo(dx*.26,dy*.68,.58,-.36);
      c.lineWidth=soft?1.32:1.66+flash*.53;c.strokeStyle=amber;c.stroke();
      c.lineWidth=.78;c.strokeStyle=pale;c.stroke();
    }
    dot(c,1,.7,.88+flash*.45,.7,pale);
    if(struck&&!soft){
      const q=cap((t-gulp)/.126);
      c.globalAlpha*=1-ease((q-.5)*2);
      const h=(s.second?13:9)*q*q;
      c.beginPath();c.moveTo(1,.9);
      c.quadraticCurveTo(4,2.1,2.5+q*1.4,2.6+h);
      c.strokeStyle='#f8b239';c.lineWidth=1.1;c.stroke();
      dot(c,2.5+q*1.4,2.6+h,1,1.31,pale);
    }
    c.restore();
  }
  return {back,front};
})();
