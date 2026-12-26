// Extract a reference for the handoff from a fresh, isolated copy of the game.
// No parallel balance table, player files or adventure catalog writes.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const file=path.join(__dirname,'catalog.json');
function extract(h){
  const {run,world,wards,ledger,db,player,menuFood,stock,tapes,books,streetBook}=h;
  const info=run('({shopItems,attrs,charms,charmUps,maxLevel,streetRules,talentNames,ledgerStats,masterArts,foodPoint,forgeBill,yuanPrice})');
  const start=db();
  const places=Object.entries(world).map(([id,w])=>{
    const doors=wards.links(id).map(d=>({key:d.k,to:d.to,x:Math.round(d.x),where:d.where}));
    const interact=wards.nodes(id).filter(n=>!n.k).map(n=>({id:n.id,x:n.x,y:n.y,action:n.label}));
    return {id,name:w.name,interior:w.room!=null,doors,interact};
  });
  const techniques=ledger.library.map(m=>({
    key:m.key,id:m.id,name:m.name,book:m.title,slot:books[m.s][0],command:m.keys,known:ledger.learned(m),
    permanent:m.id==='grab',equipped:ledger.worn(m),source:m.origin,storePrice:m.cost>0?m.cost:null,
    gain:m.bonus==null?null:info.attrs[m.bonus][0],description:m.about
  }));
  const dishes=menuFood.map(([name,price,hp,qi],id)=>({
    id,name,price,hp,qi,first:info.attrs[info.foodPoint[id]][0],
    where:Object.keys(info.shopItems).find(k=>info.shopItems[k].includes(id)),start:start.food[id]
  }));
  const accessories=info.charms.map(([name,description],id)=>{
    const deal=stock.find(r=>r[0]===id),gift=({4:'黄鹤楼初胜',7:'印铺复业',10:'照相馆'})[id];
    if(!start.owned.includes(id)&&!deal&&!gift)return null;
    return {id,name,description,owned:start.owned.includes(id),worn:start.acc.includes(id),
      storePrice:deal?info.yuanPrice(deal[1],deal[2]):null,gift:gift||null,
      improvements:info.charmUps.find(v=>v[0]===id)?.slice(1)||[]};
  }).filter(Boolean);
  const lessons=tapes.map(([name,task,n,s,j,extra],i)=>({
    name,task,hits:n,price:i?10:0,technique:ledger.byKey(s+'-'+j).id,attribute:info.attrs[extra][0]
  }));
  const schools=info.ledgerStats.map((name,i)=>({name,after6:info.talentNames[i],after18:info.masterArts[i]}));
  const cast=Object.fromEntries(Object.entries(streetBook.cast).map(([key,value])=>[key,value[0]]));
  return {
    trial:'街头百味',adventure:false,bookmark:'jiudu.study.town.v1',
    start:{place:h.s.place,hp:player().hp,qi:player().qi,coins:start.coins,points:start.points,level:start.level},
    levelLimit:info.maxLevel,attributes:info.attrs,cast,errand:streetBook.tasks,grid:wards.grid,places,streetRules:info.streetRules,
    dishes,accessories,upgradePrices:[0,1].map(r=>info.yuanPrice(...info.forgeBill(r))),schools,lessons,techniques
  };
}
function catalog(h,check){
  const content=JSON.stringify(extract(h),null,2)+'\n';
  if(check){
    assert(fs.existsSync(file)&&fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n')===content,
      'Run node art-study/lookdev-city/catalog.cjs to update the prototype catalogue');
  }else fs.writeFileSync(file,content);
  console.log(check?'OK · prototype catalog matches sources':'Updated art-study/lookdev-city/catalog.json');
}
if(require.main===module){
  require('./pack.cjs');
  const h=require('./harness.cjs')();
  h.reset().then(()=>catalog(h,process.argv.includes('--check'))).catch(e=>{console.error(e.message);process.exitCode=1});
}
module.exports=catalog;
