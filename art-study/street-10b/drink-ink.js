// Drink display for the 960 × 540 battle canvas. Effects have no simulation of
// their own. Repainting a paused frame or re-entering a room is deterministic.
const drinkInk=(()=>{
  const tau=Math.PI*2;
  const cap=v=>Math.max(0,Math.min(1,v||0));
  const quiet=()=>typeof softMotion!=='undefined'&&softMotion;
  const paper='#fff0c8',gold='#ffd585',jade='#a3ffe8';
  function dot(c,x,y,w,h,color){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill();
  }
  function stroke(c,color,width){
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function paint(c,col,line,w){
    c.fillStyle=col;c.fill();if(line)stroke(c,line,w);
  }
  function brush(c,x,y,h,k,u,v,w,col){
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(h,k-w,u,v);
    c.quadraticCurveTo(h,k+w,x,y);paint(c,col);
  }
  function sparkle(c,x,y,r,col){
    brush(c,x-r,y,x,y,x+r,y,r*.31,col);
    c.beginPath();c.moveTo(x,y-r*1.23);c.quadraticCurveTo(x-r*.31,y,x,y+r*1.23);
    c.quadraticCurveTo(x+r*.31,y,x,y-r*1.23);paint(c,col);
  }
  function vapor(c,x,y,scale,lean,fade){
    c.save();c.translate(x,y);c.rotate(lean);c.scale(scale,scale);c.globalAlpha*=fade;
    c.beginPath();c.moveTo(13,19);c.bezierCurveTo(-19,6,7,-4,-8,-13);
    c.bezierCurveTo(-18,-22,-9,-36,6,-39);
    c.bezierCurveTo(-6,-31,-10,-22,2,-16);
    c.bezierCurveTo(18,-6,-6,6,13,19);paint(c,'#a8201c63');
    c.beginPath();c.moveTo(9,16);c.bezierCurveTo(-19,1,10,-6,-6,-14);
    c.bezierCurveTo(-19,-22,-4,-31,-1,-31);
    c.bezierCurveTo(-12,-22,-8,-20,-1,-15);
    c.bezierCurveTo(13,-6,-11,-1,9,16);paint(c,'#fa653aa8');
    c.beginPath();c.moveTo(5,12);c.bezierCurveTo(-14,-3,13,-3,-7,-17);
    c.bezierCurveTo(10,-4,-16,-2,5,12);paint(c,'#ffdd9bdd');
    brush(c,-12,-6,-4,-17,-19,-22,1.5,'#c33c20ac');
    dot(c,-12,-26,1.8,1.1,'#c84321ab');dot(c,2,-19,1.13,.9,'#ffd5a1cf');
    c.restore();
  }
  function warmth(c,t,d,idle,soft){
    const strength=Math.sqrt(d)*(idle?1:.72);
    c.save();c.globalAlpha*=strength;
    const a=soft?.65:Math.sin(t*2.8);
    // Keep the face, gripping hand, belt and the actual gourd clear.
    brush(c,-9,-33,-58-a*4,-48,-39,-82,12,'#bf3a2148');
    brush(c,-10,-31,-59-a*4,-52,-39,-78,4,'#ff894580');
    if(soft){
      vapor(c,-35,-54,.82,-.14,.83);
    }else{
      for(let i=0;i<3;i++){
        const u=(t*.58+i/3)%1;
        const fade=Math.sin(Math.PI*u);
        vapor(c,-31-u*13+a*2,-39-42*u,.71+.22*u,a*.09-u*.24,fade*.86);
        dot(c,-29-23*u,-50-u*46,1.3*fade+.25,2.2*fade+.25,'#ffbc66c8');
      }
      if(d>.18){
        c.save();c.scale(-1,1);
        vapor(c, -34-2*a,-43+4*a,.69,.28,.66*d);
        c.restore();
      }
    }
    c.restore();
  }
  function sipInk(c,q,soft){
    const u=soft?.5:1-q;
    c.save();c.globalAlpha*=q;
    brush(c,-3,-63,-25-18*u,-72,4,-91,10,'#da4c258a');
    brush(c,0,-56,-30-18*u,-72,2,-87,2.4,'#ffda83');
    brush(c,-14,-35,-57-23*u,-47,-38,-80,4.6,'#ffc26fb4');
    if(!soft){
      for(let i=0;i<6;i++){
        const x=-16-(i*23%32)*u, y=-65-u*(16+(i*17%24));
        dot(c,x,y,1.4-(i%3)*.26,2.2-(i%3)*.36,i%2?gold:'#ea612b');
      }
    }
    c.restore();
  }
  function clearInk(c,q,soft){
    const u=soft?.4:1-q;
    c.save();c.globalAlpha*=q;
    // Backward spray follows the direction of the attack. The host owns
    // impact at the opponent, so the cool accent stays at the rear hip.
    brush(c,4,-39,-37,-21,-62-24*u,-55,7,'#246156b8');
    brush(c,-2,-37,-38,-25,-62-24*u,-58,3.8,jade);
    brush(c,-26,-44,-41,-37,-67-23*u,-68,1.5,paper);
    if(!soft)for(let i=0;i<6;i++){
      const x=-39-(16+32*u)*(1+i*.12),y=-51+(i-3)*(7+u*3);
      brush(c,x,y,x+8,y+3,x+10+i*1.2,y+1,1+i%3,i%2?'#f8ffdd':'#7bd8c2');
    }
    c.restore();
  }
  function filled(c,q,soft){
    const u=soft?.45:1-q;
    c.save();c.globalAlpha*=q;
    for(let i=0;i<2;i++){
      c.scale(-1,1);
      c.beginPath();c.moveTo(-4,-6);
      c.bezierCurveTo(36,-5,58+u*7,-15,46,-32-21*u);
      c.bezierCurveTo(69,-12-15*u,42,2,-4,-6);paint(c,'#c56324b8');
      brush(c,0,-5,37,-2,50,-25-u*15,2.8,'#ffe495');
      if(!soft)sparkle(c,49+3*i,-27-24*u-8*i,4.6-i,paper);
    }
    c.restore();
  }
  function actor(c,f,s){
    if(!f||f.kind&&f.kind!=='hero'||f.hp<=0||f.dying||f.gone)return;
    const u=cap((s.p-.577)/.23),blend=u*u*(3-2*u);
    const d=cap(s.p<0?s.poise:s.base+(s.drunk-s.base)*blend);
    const sip=cap(s.sip),hit=cap(s.hit),refill=cap(s.refill);
    if(!d&&!sip&&!hit&&!refill)return;
    const soft=quiet();
    c.save();c.translate(0,-(f.z||0));c.scale(f.dir<0?-1:1,1);
    if(d)warmth(c,Math.max(s.time||0,0),d*(1-hit*.72),s.idle,soft);
    if(sip)sipInk(c,sip*(s.p<0?1:cap((s.p-.8)/.2))*.62,soft);
    if(hit)clearInk(c,hit,soft);
    if(refill)filled(c,refill,soft);
    c.restore();
  }
  return {actor};
})();
