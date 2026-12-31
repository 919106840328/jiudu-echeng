// Nine separate punch accents. Common local guard lets one technique become the
// next one's wind-up, even for a command buffered on the very first cancel frame.
const forms10=(()=>{
  const types=['jab','jab2','hammer','kick','launch','backheel'];
  const clamp1=u=>Math.min(1,Math.max(0,u));
  const ease=u=>(u=clamp1(u),u*u*(3-2*u));
  function mixv(a,b,k){return a.map((v,i)=>v+(b[i]-v)*k)}
  // Belt x / sink / lean / near shoulder, then two hand targets, step, kick,
  // rear heel, chin, two cloth hinges and two elbow offsets, in painted pixels.
  function V(x,d,r,turn,nx,ny,fx,fy,back=0,front=0,lift=0,kx=0,ky=0,ank=0,heel=0,head=0,hair=0,sash=0,ne=0,fe=0){
    if(!ky){kx=(x+24)*.47+(43+front)*.53+3+d*.87;ky=(-90+d)*.53+(-17-lift)*.47-d*.31}
    return [x,d,r,turn,nx,ny,fx,fy,back,front,lift,kx,ky,ank,heel,head,hair,sash,ne,fe];
  }
  const rest=V(0,0,0,0,-21,-139,69,-157);
  const holds=[
    V(-1,9,.066,0,-17,-149,66,-153,-3,5,0,0,0,0,0,.015,.04,-.08),
    V(2,3,.032,1,-12,-161,61,-174,-1,1,0,0,0,0,1,-.035,.1,.05),
    V(0,7,-.007,0,0,-137,63,-158,-3,6,0,0,0,0,0,-.033,.055,.06)
  ];
  // Each row is gather, impact, and wrist fold. Third beat must keep a stronger
  // follow-through even if the player is already buffering another press.
  const book=[
   [
    [V(-5,14,.07,0,-27,-139,51,-150,-5,4,0,0,0,0,1,.05,-.08,.15),V(18,12,.16,1,-2,-142,142,-168,-10,15,0,0,0,0,4,-.052,.34,.25),V(12,13,.128,1,-6,-141,96,-162,-6,13,0,0,0,0,2,-.04,.16,.19)],
    [V(-6,24,.212,10,19,-114,63,-146,-7,8,0,0,0,0,1,.051,-.13,-.13),V(24,16,.25,31,140,-145,52,-177,-13,17,0,0,0,0,8,-.095,.41,.26,-1),V(18,17,.17,20,80,-168,52,-154,-8,13,0,0,0,0,2,-.021,.12,.14)],
    [V(-14,29,.14,4,-36,-97,53,-144,-6,8,0,0,0,0,1,.071,-.25,-.16,-5),V(34,23,.26,51,105,-148,43,-103,-20,19,0,0,0,0,6,-.15,.52,.41,37),V(34,23,.34,26,79,-128,82,-154,-16,21,0,0,0,0,4,-.12,.25,.3,30)]
   ],
   [
    [V(-4,8,.083,1,-12,-151,57,-172,-1,4,0,0,0,0,0,.02,0,-.03),V(17,2,.14,0,-21,-133,140,-194,-5,23,5,0,0,.08,6,-.075,.33,.2),V(11,5,.09,4,2,-147,96,-173,-1,18,3,0,0,.1,3,-.01,.13,.14)],
    [V(0,12,.19,6,-34,-123,68,-159,-4,5,0,0,0,0,3,-.06,.054,-.23),V(24,0,.138,34,141,-196,58,-156,-14,23,0,0,0,0,8,-.08,.36,.39),V(13,5,.09,14,57,-179,58,-158,-8,11,0,0,0,0,5,-.03,.16,.19)],
    [V(-8,18,.157,2,-25,-148,27,-101,-3,6,0,0,0,0,0,.032,-.11,-.26),V(30,0,.01,2,11,-166,143,-218,-17,32,17,0,0,.18,10,-.124,.44,.36),V(21,2,-.062,6,-8,-153,116,-206,-12,23,9,0,0,.11,4,-.073,.31,.15)]
   ],
   [
    [V(-4,16,.121,0,15,-125,49,-136,-5,5,0,0,0,0,0,.021,-.11,-.08),V(25,11,.135,1,-15,-120,145,-172,-9,23,0,0,0,0,4,-.085,.36,.21),V(17,14,.114,1,1,-135,108,-188,-5,14,0,0,0,0,2,-.066,.16,.1)],
    [V(-3,13,-.04,4,9,-132,63,-189,-5,5,0,0,0,0,0,-.13,.074,-.21),V(33,22,.224,30,147,-143,98,-195,-16,27,0,0,0,0,7,-.014,.38,.31),V(25,21,.16,16,90,-133,71,-197,-9,18,0,0,0,0,3,-.01,.16,.12)],
    [V(-15,22,-.04,4,4,-114,24,-150,-6,9,0,0,0,0,0,.051,-.19,-.2),V(35,19,.214,35,144,-151,163,-181,-22,26,0,0,0,0,7,-.096,.48,.43),V(32,19,.172,22,117,-140,121,-172,-15,24,0,0,0,0,3,-.074,.25,.28)]
   ]
  ];
  function legPose(style,launch){
    const height=launch?206:style===0?121:style===1?177:144,
          lean=launch?-.26:style===0?-.22:style===1?-.29:-.18;
    return [
     V(-12,9,.128,2,-10,-149,67,-170,8,-3,39,60,-108,.86,0,.03,-.11,-.17),
     V(16,1,lean,1,launch?-55:-27,-134,58,-169,37,launch?66:94,height-17,launch?72:88,launch?-145:-112,launch?-.67:-.3,0,.09,.56,-.21),
     V(-1,4,lean*.26,0,-8,-149,66,-174,30,10,70,69,-126,.85,0,.03,.24,-.19)
    ];
  }
  function take(p,a,prev){
    if(!a||!a.normal||!Number.isInteger(a.style)||a.style<0||a.style>2||!types.includes(a.kind)||p.z>1||a.rush||a.slide||a.flurry)return;
    const style=a.style||0,n=types.indexOf(a.kind),k=n>=3;
    const previous=prev?.fist10&&prev.dir===a.dir?shape(prev,prev.t):
        p.settle10?.d===a.dir&&live-p.settle10.at<.17?idle(p):rest;
    const poses=(k?legPose(style,n===4):book[style][n]).map(v=>v.slice());
    const s=a.fist10={style,n,k,previous,poses,hold:holds[style],easeOut:k?.106:n===2?.099:n===1?.063:.054};
    // A short fist stops on a nearby body. A long punch still plants the lead
    // foot; no change of line or facing after the attack begins.
    const pick=foes.filter(f=>!f.dying&&f.hp>0&&!f.held&&!f.embed&&
      (f.x-p.x)*a.dir>9&&Math.abs(f.x-p.x)<a.reach+12&&Math.abs(f.y-p.y)<a.width&&f.z<42)
      .sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
    const hand=(!k&&(n===1||n===2&&style!==1))?4:6;
    s.hand=hand;
    if(pick){
      const span=Math.abs(pick.x-p.x);
      if(!k){
        const x=clamp((span-10)/.417,87,poses[1][hand]+11);
        const d=poses[1][hand]-x;poses[1][hand]=x;
        if(n===2&&style===2)poses[1][6]-=d;
        poses[1][0]-=d*.21;poses[2][hand]-=Math.max(0,d*.55);
      }
    }
    p.settle10=null;
    s.hook=n===2&&style===0;
  }
  function shape(a,t){
    const q=a.fist10, [fold,contact,retract]=q.poses,pre=q.previous;
    if(t<a.wind){
      const v=t/a.wind,preload=q.n===2?.41:.35;
      if(v<preload)return mixv(pre,fold,ease(v/preload));
      return mixv(fold,contact,Math.pow(ease((v-preload)/(1-preload)),1.25));
    }
    const v=t-a.wind,beat=q.easeOut;
    if(v<beat*.46)return contact;
    if(v<beat*1.25)return mixv(contact,retract,ease((v/beat-.46)/.79));
    const ratio=(v-beat*1.25)/Math.max(.04,a.dur-a.wind-beat*1.25);
    const result=mixv(retract,q.hold,ease(ratio));
    if(ratio>.2&&ratio<1){result[1]+=Math.sin((ratio-.2)*Math.PI/.8)*2.3;result[16]-=.09*Math.sin(ratio*Math.PI)}
    return result;
  }
  function idle(f){const {v,at}=f.settle10;return mixv(v,rest,ease((live-at)/.17))}
  function end(p,a){if(a?.fist10)p.settle10={at:live,d:a.dir,v:shape(a,a.dur),style:a.style}}
  const inks=[['#492313','#e2a24d','#fff1c9'],['#193638','#8ecca8','#f3ffe7'],['#1a3141','#70aeb7','#ecfffc']];
  function brush(x,y,x1,y1,x2,y2,w,color){
    c.fillStyle=color;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x1,y1-w,x2,y2);
    c.quadraticCurveTo(x1+w*.35,y1+w,x,y);c.fill();
  }
  function track(a,pose){
    if(softMotion||!a)return;
    const q=a.fist10, h=q.hand,u=(a.t-a.wind)/.125;
    if(u<-.43||u>=1)return;
    const b=q.k?43+pose[9]:pose[h],d=q.k?-17-pose[10]:pose[h+1],x=b*.417,y=d*.417;
    const [black,copper,milk]=inks[q.style],v=q.n===2?1.32:1;
    c.save();c.globalAlpha*=.75*clamp1((u+.43)*4)*(1-Math.max(u,0));
    const r=q.style===1?-1:1;
    if(q.style===2){
      for(let i=0;i<2;i++)brush(x-49-i*10,y+6+i*2,x-20,y-3+i*4,x,y-10+i*9,3*(i?.6:1),i?milk:copper);
    }else{
      brush(x-v*45,y+v*14*r,x-16,y+1,x,y-3*r,4*v,black);
      brush(x-v*38,y+v*10*r,x-13,y+1,x+1,y-4*r,2.1*v,copper);
      brush(x-v*34,y+v*10*r,x-10,y+1,x+2,y-5*r,.9,milk);
    }
    c.restore();
  }
  function figure(p){
    if(p!==player||p.stun>0||p.z>1||adventureGrip.grip||p.toss>0||p.cargo||p.qiHold||streetStall.state?.carry)return false;
    const a=p.a;
    if(a&&!a.fist10||!a&&(p.walking||!p.settle10||live-p.settle10.at>=.17||p.settle10.d!==p.dir))return false;
    const v=a?shape(a,a.t):idle(p);
    c.save();c.scale(a?.dir||p.dir,1);track(a,v);silk10.draw(v,a||p.settle10);c.restore();return true;
  }
  function beat(f,a,dir,air){
    const {style,n,k}=a.fist10,power=n===2||n===4;
    if(!a.fist10.sounded){
      a.lastBeat=clock;a.fist10.sounded=true;
      const heft=power?1:n===1?.55:k?.64:.32;
      freeze=Math.max(freeze,softMotion?.022:power?(style===1?.05:.066):n===1?.041:.029);
      if(!softMotion)kickCam(dir,heft*3.5,.097+heft*.046);
      const loud=.24+heft*.29,pitch=[1,1.17,.9][style]*(n===0?1.1:power?.86:1);
      cue23(k?'kick':power?'elbow':'jab',loud,pitch);
      cue23('cloth',.085+heft*.062,pitch*1.13,.016);
      if(power)cue23('slam',.22,style===1?1.2:.99,.023);
      tone(169-44*heft,.066+.096*heft,'sine',.085+.144*heft,39);
      noiseLayer(.035+heft*.046,1270+1250*(1-heft),.082+.08*heft);
    }
    const frame=shape(a,a.wind),q=a.fist10;
    const z=clamp(-(k?-17-frame[10]:frame[q.hand+1])*.417-f.z,31,86);
    const impactX=clamp((f.x-player.x)*dir-12,12,Math.max(26,a.reach-10));
    effects.push({type:'touch10',x:player.x+dir*impactX,d:dir,y:f.y,z:z+f.z,
       t:0,life:power?.184:.124,style,power,n});
    f.flare10={at:live,d:dir,n,power};
  }
  function flecks(e){
    const t=e.t/e.life, [ink,bronze,cream]=inks[e.style],size=(e.power?1.14:.77)*(softMotion?.58:1);
    c.save();c.translate(proj(e.x,e.y),sightY(e.y)-e.z*depth(e.y));c.scale(size*e.d,size);
    c.globalAlpha*=1-t*t;
    if(!softMotion)for(let i=0;i<(e.power?10:6);i++){
      const a=(i%2?-1:1)*(.31+(i*.631)%1.17),r=11+(i*13.3)%19;
      c.save();c.rotate(a+(e.style===1?-.24:0));
      const l=(.38+.91*t)*r,x=t*t*r;
      brush(x,-1,(x+l)*.45,-2,l,-1,3.2,ink);
      brush(x,0,(x+l)*.63,-1,l*1.2,0,1.8,i%2?cream:bronze);
      ellipse(l*1.34,1.5,1.35,.95,i%3?bronze:ink);c.restore();
    }
    if(t<.73){
      c.globalAlpha*=1-t/.73;
      brush(-20,3,0,0,24,-3,3.9,cream);brush(-4,14,0,-2,4,-14,5.4,cream);
      ellipse(0,0,4.3,3.5,cream);
    }
    c.restore();
  }
  function chain(a,key){
    if(!a?.fist10||a.fist10.k||a.fist10.n===2||key!=='KeyJ')return false;
    const on=a.fist10.sounded;
    return a.t+1e-6>=a.dur-(on?.075:.044);
  }
  return {take,end,shape,figure,beat,flecks,chain};
})();
