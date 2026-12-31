'use strict';
module.exports=({sub,before,after})=>{
  sub('crew10','const group=foes.filter(alive);',`const second=duel10C.on();
    if(second&&f.role10==='pole'){duel10C.pole(f,p,m,dt,advance,begin);return;}
    const group=foes.filter(g=>alive(g)&&(!second||g.role10!=='pole'));`);
  sub('crew10','const id=select(f,m,abs(f.x-p.x),rescue);',
    "const id=m.pierce?'point':select(f,m,abs(f.x-p.x),rescue);");
  after('crew10','a.from10=m.relay?.from||null;','if(m.pierce)a.waist10=true;');
  sub('crew10','const spec=moves[id],dist=', 'const spec=a.waist10?duel10C.long:moves[id],dist=');
  sub('crew10','p.hp>0&&ahead>=-9&&ahead<=a.reach','p.hp>0&&ahead>=(a.waist10?41:-9)&&ahead<=a.reach');
  sub('crew10','function stickPose(atlas,frame,scale,id,q,contact,reach){','function stickPose(atlas,frame,scale,id,q,contact,reach,waist){');
  sub('crew10','stickPose(atlas,frame,scale,id,q,release,reach);','stickPose(atlas,frame,scale,id,q,release,reach,a?.waist10);');
  sub('crew10','staff(52,-69,-.215,2,19+26*reach);','staff(52,-69,waist?.08:-.215,2,19+(waist?66:26)*reach);');
  after('crew10','a.lifted=true;', "if(a.waist10&&forge.foley())cue23('step',.23,.86);");
  before('crew10','if(a?.mark)splash(f,a,t,accent);','duel10C.tell(a);');
  sub('yard',"h!==f&&active(h)&&(h.a||h.cargo?.action||h.tactic71?.kind==='wind')",
    "h!==f&&active(h)&&(h.a||h.cargo?.action||h.tactic71?.kind==='wind')&&duel10C.blocks(f,h)");
};
