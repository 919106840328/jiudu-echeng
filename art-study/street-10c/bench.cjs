'use strict';
// Apply after street-10b/join.cjs. Keep scuffle71's drop, damage, follow,
// approach, turn ownership, swing, durability and traffic escape intact.
module.exports=({f,sub,before,after})=>{
  const key='stall/scuffle';
  if(!f[key]?.includes('&&yard.claim(f)'))throw Error('bench: expected 10b scuffle with shared swing');
  before(key,"if(f.role10!=='boxer'||live<2.25||fire||live<f.retry71",`if(bench10.enabled(f)){
        const o=bench10.target(f,s,fire);
        if(!o)return false;
        a=change(f,'seek',{o,side:o.x<f.x?-1:1,race10:true,x:o.x,y:o.y,hp:f.hp});
        mark(f,'seek',o);
      }else{`);
  after(key,"a=change(f,'seek',{o,side:o.x<f.x?-1:1});","}");
  before(key,'switch(a.kind){',`if(a.race10&&bench10.enabled(f)){
      if(!bench10.step(f,a,dt,move,mark,change))interrupt(f);
      return true;
    }`);
  before(key,"const wind=a.kind==='wind',finish=a.kind==='recover',reach=a.kind==='lift';",
    "if(a.race10&&bench10.enabled(f)&&a.kind!=='seek')return bench10.paint(f,a);");
  before(key,'const o=f.weapon71;',`if(f.tactic71?.race10&&!f.weapon71&&bench10.enabled(f))
      mark(f,'interrupted',f.tactic71.o);`);
};
