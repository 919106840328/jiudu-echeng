// Depth throws are drawn in the thrower's local coordinates, on the same
// 60 Hz keys as turn22. The original left/right direction mirrors the scarf.
const streetTurn=(()=>{
  // Register a cutout in atlas coordinates to an anchor on the planted pose.
  function part(sheet,bounds,ox,oy,x,y,scale,angle=0,mask=null){
    const [l,t,w,h]=bounds;
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);c.translate(-ox,-oy);
    if(mask){pathA2(mask);c.clip()}
    c.drawImage(images[sheet],l,t,w,h,l,t,w,h);
    c.restore();
  }

  // The hero atlas has a three-quarter guard but no straight-on high catch.
  // Keep the guard's planted stance and jade belt, turn the gaze to centre
  // and bring the two wrapped palms from the bridge lift to the crate base.
  function face(y){
    const head=[658,640,143,98];
    part('hero',head,772,689,0,y,.39,0,
      [658,640,800,640,800,682,775,684,775,712,763,709,749,706,742,697,705,738,658,738]);
    c.save();c.scale(-1,1);
    part('hero',head,772,689,-.2,y,.39,0,
      [735,683,740,671,744,670,748,665,754,665,764,661,773,661,773,713,763,709,749,706,742,697]);
    c.restore();
  }
  function sleeve(x,y,size,angle){
    part('bridge',[759,490,93,207],795,663,x,y,size,angle,
      [759,490,852,490,852,665,818,669,797,678,783,670,776,657,781,592,771,553,759,530]);
  }
  function gaze(y,diagonal){
    if(diagonal){
      part('hero',[658,640,143,98],761,689,3,y,.39,.09,
        [658,640,801,640,801,688,787,693,787,711,761,713,741,704,704,738,658,738]);
    }else face(y);
  }
  function front(t,diagonal){
    const high=t>=9&&t<=13,reach=t>=14;
    const top=high?-74:-64;
    if(t>=16){
      part('hero',[31,347,231,265],154,605,0,0,.4,0,
        [31,447,145,418,182,435,198,458,262,448,262,612,31,612]);
    }else{
      if(!high)part('hero',[31,471,231,141],154,605,0,0,.4,0,
        [31,508,108,497,135,498,175,496,262,515,262,612,31,612]);
      if(!reach)for(const d of [-1,1]){
        c.save();c.scale(d,1);
        sleeve(8,top+5,.274,high?.12:.22);
        c.restore();
      }
      const foot=high?[68,8,173,291]:[68,8,173,162];
      const y=high?0:10;
      part('hero',foot,159,293,0,y,.4,0,
        [129,100,140,88,160,91,183,105,183,126,178,148,177,166,200,192,240,201,
        240,299,68,299,68,182,121,167,140,165,141,143,128,138,117,127]);
      c.save();c.scale(-1,1);
      part('hero',[157,98,36,72],159,293,4.8,y,.4,0,
        [171,121,181,118,178,149,177,169,164,168,164,147]);
      c.restore();
    }
    const headY=top-13+(t>15?2:0);
    gaze(headY,diagonal);
    if(reach&&t<16){
      for(const d of [-1,1]){
        c.save();c.scale(d,1);c.translate(10,-63);
        c.rotate(t===14?-.84:-.32);c.scale(.52,1);
        part('bridge',[1330,636,189,112],1346,713,0,0,.24,0,
          [1330,692,1444,682,1464,636,1518,636,1518,747,1367,745,1330,730]);
        c.restore();
      }
    }else if(t<=17&&reach){
      for(const d of [-1,1]){
        c.save();c.scale(d,1);
        c.translate(d<0?13:24,d<0?-52:-57);
        c.rotate(t===16?-.46:-.32);
        part('bridge',[1436,630,85,80],1476,672,0,0,.26,0,
          [1447,690,1446,681,1463,631,1521,630,1521,709,1462,709]);
        c.restore();
      }
    }
  }

  // As the shoulders square up, carry the captive over the hands. Meet the
  // free-flight centre at release so the victim never snaps back to one side.
  function hoist(a,t){
    const pos=curve21(hoist22,t);
    if(a.sweep&&t<3.5){
      const {from,via,startY}=a.sweep,q=t/4;
      const x=mix(from,64,q);
      return [x,mix(startY,-8,q)+via*19*Math.max(0,1-abs(x)/55),-.08*q];
    }
    if(a.cast?.walkingStart&&t<5.5){
      const offset=a.cast.dx?10:0;
      return curve21([[0,51+offset,a.cast.startY,0],[3,48+offset,a.cast.startY-5,-.1],
        [4,23+offset,-75,.04],[5,18+offset,-88,.12]],t);
    }
    if(a.cast?.dy>0){
      const offset=a.cast.dx?17:0;
      pos[0]=mix(pos[0],offset,easeA2((t-4.5)/2.8));
    }else if(a.axisY)pos[0]*=1-easeA2((t-5)/4);
    return pos;
  }
  function pose(a,t,paired){
    if(t<4||t>19)return false;
    if(a.dy<0){
      if(a.walkingStart&&t<8){hero22(6);return true}
      if(a.dx)return false; // Native three-quarter back throw.
      if(t<=5)link22(2);
      else if(t<=7)link22(3);
      else if(t<=9)hero22(6);
      else if(t<=12)link22(4);
      else if(t<=14)hero22(6);
      else link22(3);
    }else if(t<(paired||a.walkingStart?6:7))hero22(0);
    else front(t,!!a.dx);
    if(!softMotion&&t>=10&&t<=17){
      const q=phaseA2(t,10,18);
      for(const d of [-1,1]){
        c.save();c.scale(d,1);c.globalAlpha=1-q;
        const angle=a.dy<0?-.3-q*1.35:-1.38+q*1.85;
        ribbon(4,-72,47,angle,.96,3,1.15,'#edab53b0',a.dy);
        ribbon(4,-72,49,angle,.87,1.3,1.15,'#fff4c9d6',a.dy);
        c.restore();
      }
    }
    return true;
  }
  return {pose,hoist,part,gaze,sleeve,front};
})();
