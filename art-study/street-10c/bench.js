// Third bout. Reaching never locks a prop. Only the hand closing on its
// original seat transfers ownership. A beaten or outpaced boxer fights bare.
const bench10=(()=>{
  const enabled=f=>f.role10==='boxer'&&yard.round===3&&forge.modern();
  // Leave a short recognition window before the initial chair throw
  // (about .88 s in flight and startup combined) would arrive too late.
  const reach=.94,rise=.34;
  function target(f,s,fire){
    if(f.benchTried10)return;
    f.benchTried10=true;
    if(fire||f.hp<f.max||f.weapon71)return;
    return s.props.find(o=>o.kind==='bench'&&abs(o.x-f.x)<=170&&abs(o.y-f.y)<=38);
  }
  function step(f,a,dt,move,mark,change){
    if(a.kind==='carry'){
      if(!f.weapon71)return false;
      if(a.t>=rise)change(f,'carry',{t:.15});
      return true;
    }
    const o=a.o,props=streetStall.state.props;
    if(!o||!props.includes(o)||f.hp!==a.hp||o.x!==a.x||o.y!==a.y)return false;
    f.dir=a.side;
    const x=o.x-a.side*40;
    if(a.kind==='seek'){
      move(f,x,o.y,143,dt);
      if(abs(f.x-x)<1.5&&abs(f.y-o.y)<1.5){
        a.kind='lift';a.t=0;
        mark(f,'reach',o);cue23('cloth',.37,.81);
      }
      return a.t<1.2;
    }
    if(abs(f.x-x)>5||abs(f.y-o.y)>6)return false;
    if(a.t<reach)return true;
    const n=props.indexOf(o);
    if(n<0)return false;
    props.splice(n,1);f.weapon71=o;
    mark(f,'take',o);cue23('wood',.46,.87);
    change(f,'carry',{race10:true});
    return true;
  }
  function paint(f,a){
    const lifting=a.kind==='carry',o=lifting?f.weapon71:a.o;
    if(!o)return false;
    const q=lifting?1:easeA2(a.t/(reach*.64)),up=lifting?easeA2(a.t/rise):0;
    const d=f.dir,scale=depth(f.y),bend=q*(1-up);
    const mix=(x,y,t)=>x+(y-x)*t;
    const groundX=(proj(o.x,o.y)-proj(f.x,f.y))*d/scale;
    const groundY=(o.y-f.y-18)/scale;
    // At full extension the forward fist on duel[0] is (36,-21).
    // Swing the sleeve separately, keep both shoe soles on the pavement.
    const extend=lifting?1:easeA2((a.t/reach-.22)/.73);
    const palmX=mix(mix(28,groundX-4/scale,extend),23,up);
    const palmY=mix(mix(-47,groundY-11/scale,extend),-45,up)-2*Math.sin(up*Math.PI);
    c.save();c.scale(d,1);
    const draw=()=>{
      if(bend<.17){stamp('masks',0,99/254,1,7,f);return}
      const stretch=1+.08*(1-bend);
      const pitch=Math.atan2(palmY+30*stretch,palmX-23)-.60;
      c.save();c.scale(1,stretch);
      const body=()=>stamp('duel',0,99/249,1,7,f);
      c.save();c.beginPath();c.rect(-55,-105,80,113);c.rect(25,-105,29,75);c.clip();body();c.restore();
      c.save();c.translate(23,-30);c.rotate(pitch);c.translate(-23,30);
      c.beginPath();c.rect(22,-32,27,23);c.clip();body();c.restore();
      c.restore();
    };
    draw();
    if(lifting){
      const angle=-.32*up+.2*Math.sin(up*Math.PI);
      const x=mix(groundX,23+14*Math.cos(.32)+11*Math.sin(.32),up);
      const y=mix(groundY,-45-14*Math.sin(.32)+11*Math.cos(.32),up)-3*Math.sin(up*Math.PI);
      c.save();c.translate(x,y);
      const zoom=mix(1/scale,1,up);c.scale(zoom,zoom);
      stallArt71.prop('bench',0,0,angle,furniture71.wear(o));c.restore();
      c.save();c.beginPath();c.ellipse(palmX,palmY,8,8,0,0,TAU);c.clip();draw();c.restore();
    }
    c.restore();return true;
  }
  return {enabled,target,step,paint};
})();
