const assert=require('node:assert/strict');
module.exports=async function crossroads(make){
  const h=make(77);await h.reset();
  const {run,start,travel,hold,tap,frames,s,wards,player:p,foes}=h;
  const trip=(k,dest,steps=56)=>{
    const last=s.place;hold(k,steps);assert.equal(s.place,dest,last+' '+k+' → '+dest);
  };
  start();
  trip('s','pier');trip('s','pier');trip('w','street',81);
  trip('w','alley');trip('w','red');trip('s','alley');trip('s','street');
  trip('a','qin',142);trip('d','street');trip('d','foodlane',250);trip('a','street');
  travel('wharf');hold('d',40);
  trip('w','foodlane');trip('w','market');trip('w','tower');
  trip('s','market');trip('s','foodlane');trip('s','wharf');
  // The map is the same compass a player sees on the road. A boundary
  // without a neighbour cannot wrap to the opposite side.
  const coords=new Map();
  wards.grid.forEach((row,y)=>row.forEach((id,x)=>{if(id)coords.set(id,[x,y])}));
  assert.equal(coords.size,9);
  for(const [id,[x,y]] of coords){
    for(const [k,dx,dy] of [['a',-1,0],['d',1,0],['s',0,1],['w',0,-1]]){
      const next=wards.grid[y+dy]?.[x+dx];
      const road=wards.links(id).find(n=>n.k===k.toUpperCase()&&!wards.roomBack[n.to]);
      assert.equal(road?.to,next||undefined,id+' '+k);
      if(next&&dy){
        travel(id);p().x=480;
        trip(k,next);trip(dy<0?'s':'w',id);
      }else if(!next){
        travel(id);p().x=k==='d'?915:k==='a'?44:480;
        trip(k,id,64);
        assert(!s.lastDoor);
      }
    }
  }
  // Read the list actually consumed by the renderer, not just interaction data.
  const sprite=id=>run('doors').find(n=>n.id===id);
  const fixed=n=>{const drawn=sprite(n.id);assert(drawn);assert.equal(drawn.x,n.x);assert.equal(drawn.y,n.y)};
  let count=0;
  for(const place of Object.keys(h.world)){
    travel(place);
    for(const n of s.nodes.filter(n=>n.npc!=null&&n.id!=='cat')){
      const x=n.x,y=n.y;
      for(const offset of [-38,0,38]){
        p().x=x+offset;p().y=y;frames(10);
        fixed(n);assert.equal(n.x,x);assert.equal(n.y,y);assert.equal(sprite(n.id).veil,0);
      }
      p().x=x;frames(2);tap('e');frames(6);assert.equal(s.layer,'talk');fixed(n);
      if(n.id==='vendor')assert.equal(s.dialog.portraitSide,'left');
      if(n.id==='qiu')assert.equal(s.dialog.portraitSide,'right');
      tap('k');frames(3);assert.equal(s.layer,'world');fixed(n);count++;
    }
  }
  assert.equal(count,11);
  start();const qi=s.nodes.find(n=>n.id==='qi');
  p().x=qi.x-27;p().y=qi.y;frames(14);fixed(qi);assert.equal(qi.veil,0);
  tap('j');frames(8);fixed(qi);assert(qi.veil>.9);
  p().x=210;for(const f of foes())f.x=272;
  frames(35);fixed(qi);assert(qi.veil<.1);
  const foe=foes()[0];foe.x=qi.x;foe.y=qi.y;frames(7);fixed(qi);assert(qi.veil>.7);
  start();assert.equal(s.levelRise,0);
  const awards=()=>run('[db.coins,db.level,db.points,db.cashbook.length]').join();
  run("collectDrop({kind:'yuan',yuan:6})");
  assert.equal(awards(),'52,1,3,1');assert.equal(s.levelRise,0);
  run("settle('街斗',4,expGoal())");frames(7);
  assert.equal(awards(),'56,2,6,2');assert(s.levelRise>1.6);
  const left=s.levelRise;
  tap('m');frames(120);assert.equal(s.levelRise,left);tap('m');
  frames(120);assert.equal(s.levelRise,0);assert.equal(run('labels.length'),0);
  run("settle('再试',0,expGoal())");assert(s.levelRise>0);
  assert(h.bookmark.save().ok);h.play.start(true);assert.equal(s.levelRise,0);
  assert.equal(h.db().level,3);
  console.log('OK · silent pickups and XP, temporary level arrow, pause and no replay on load');
  console.log('OK · 2 complete north/south chains, boundaries, fixed feet on 11 NPCs and local combat fading');
};
