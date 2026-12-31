// 过早街 · 拦腰刺。The sight line is fixed as soon as the feet plant.
// No input inspection, special armour, direct HP writes or override of a grip.
const duel10C=(()=>{
  const on=()=>forge.modern()&&yard.round>=2;
  const long={kind:'staff',wind:.64,recover:.55,reach:145,width:20,height:53,drive:11,raw:10};
  function pole(f,p,m,dt,advance,begin){
    const dx=Math.abs(p.x-f.x),dy=Math.abs(p.y-f.y),g=adventureGrip?.grip;
    m.flank=0;m.relay=null;m.ploy=null;
    const easeOut=m.rest>live;
    if(easeOut){
      m.post='peel';m.plant=0;
      const y=clamp(p.y+44*m.lane,scene.min+3,498);
      advance(f,p.x-f.dir*151,y,90,dt);return;
    }
    // Stay one pace behind the lead man. An early grab is still safe.
    const rear=(p.x-f.x)*p.dir>0;
    const locked=dx>=100&&dx<=(g||rear?124:149)&&dy<=12;
    const close=dx<100&&dx>=15&&dy<16;
    const ok=f.cd<=0&&p.hp>0&&p.z<48&&!(live<m.hesitate)&&(!g||g.age>=.89);
    if((locked||close)&&ok){
      m.post='plant';m.plant+=dt;
      if(m.plant>=(g?.055:.10)){
        m.pierce=locked&&!g;
        begin(f,p,m,!!g);
        m.pierce=false;return;
      }else return;
    }
    m.plant=0;m.post=g?'help':'approach';
    const gap=g?101:dx<74?59:rear?115:135;
    let x=p.x-f.dir*gap;
    if(dx<23&&(x<25||x>scene.width-25))x=p.x+f.dir*gap;
    advance(f,x,p.y,g?169:142,dt);
  }
  // Let the pole start loading as an earlier strike resolves. The other
  // direction remains reserved until this action has completely recovered.
  function blocks(f,h){
    if(!on()||f.role10!=='pole'||h.role10!=='boxer'||h.cargo?.action)return true;
    if(h.tactic71?.kind==='wind')return !f.crew10?.pierce||h.tactic71.t<.44;
    return !h.a?.crew10||!h.a.did||!!h.a.next10;
  }
  function tell(a){
    if(!a?.waist10||a.did||a.read)return;
    const q=clamp(a.t/a.wind,0,1);
    c.save();c.globalAlpha*=.30+.55*q;
    c.lineCap='round';c.lineWidth=2.3;c.strokeStyle='#442826';
    c.beginPath();c.moveTo(19,-56);c.quadraticCurveTo(38,-52,51+16*q,-58);c.stroke();
    c.lineWidth=1.15;c.strokeStyle='#ffdc88';c.stroke();c.restore();
  }
  return {on,long,pole,blocks,tell};
})();
