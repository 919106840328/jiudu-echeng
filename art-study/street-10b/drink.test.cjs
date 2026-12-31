// node drink.test.cjs — local Canvas only, no DOM, services or output files.
const fs = require('node:fs');
const path = require('node:path');

const vm = require('node:vm');
const assert = require('node:assert/strict');

const {createCanvas,loadImage} = require('@napi-rs/canvas');
const gulp = .45/.78;
const state = (p,form,time=1+p*.78) => {
  const base=[0,.25,.5][form];
  const d=base+(p>=gulp || p<0?.5:0);
  return Object.freeze({p,base,form,second:form!==0,drunk:d,poise:d,guardIdle:true,idle:p<0,time});
};
async function main() {
  const hero=await loadImage(path.resolve(__dirname,'../../pack/hero.webp'));
  const jiangHu=await loadImage(path.join(__dirname,'jiang-hu.png'));
  const env={images:{hero,jiangHu},softMotion:false};
  const source=fs.readFileSync(path.join(__dirname,'drink-pose.js'),'utf8');
  const {draw,anchor,rig}=vm.runInNewContext(source.replace('return {draw,anchor};','return {draw,anchor,rig};')+';drinkPose',env);
  const w=180,h=150,ox=90,oy=143;
  const c=createCanvas(w,h).getContext('2d');
  c.translate(ox,oy); c.lineWidth=6; c.fillStyle='#c75253';
  let checks=0,aligned=0;
  function paint(s,dir) {
    const f=Object.freeze({kind:'hero',dir,z:0,hp:100});
    c.clearRect(-ox,-oy,w,h);
    const pos=anchor(s);
    assert.equal(draw(c,f,s),true);
    assert.equal(c.lineWidth,6);
    assert.equal(c.getTransform().e,ox);
    assert.equal(c.getTransform().f,oy);
    const data=c.getImageData(0,0,w,h).data;
    const alpha=(x,y)=>data[4*(y*w+x)+3]||0;
    for(const name of ['mouth','neck','tail','tip']){
      const [x,y]=pos[name];
      assert.ok(Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x)<85&&y<0&&y>-135);
      const xx=Math.round(ox+dir*x), yy=Math.round(oy+y);
      let found=false;
      for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(alpha(xx+i,yy+j)>75)found=true;
      assert(found, name+' falls off the actor at '+JSON.stringify(s));
    }
    if(s.p>=.429 && s.p<=.541/.78){
      assert.deepEqual(pos.neck,pos.mouth);
      aligned++;
    }
    checks++;
    return {data,alpha,pos};
  }
  function footprint(alpha){
    const feet=[];
    for(let x=0;x<w;x++)for(let y=oy-7;y<oy+2;y++)if(alpha(x,y)>80){feet.push(x);break}
    assert(feet.length>20);
    return [feet[0],feet.at(-1)];
  }
  const distance=(a,b)=>Math.hypot(...a.map((v,j)=>v-b[j]));
  let worst=0,arms=0;
  for(const softMotion of [true,false]){
    env.softMotion=softMotion;
    for(const dir of [1,-1]){
      const poses=[];
      const base=footprint(paint(state(0,0),dir).alpha);
      function sole(alpha){
        let a=[];
        for(let x=0;x<w;x++) if((x-ox)*dir<0)
          for(let y=oy-6;y<oy+2;y++) if(alpha(x,y)>80)a.push(y*w+x);
        return a;
      }
      const fixed=sole(paint(state(0,0),dir).alpha);assert(fixed.length>20);
      for(const form of [0,1,2]){
        const s=state(gulp,form), a=paint(s,dir);
        poses.push(a.pos);
        assert(a.pos.tail[1] < a.pos.mouth[1]-12);
        assert.deepEqual(a.data,paint(s,dir).data);
        for(const rate of [30,60,120]){
          for(let i=0;i<=.78*rate;i++){
            const p=i/(.78*rate), frame=paint(state(p,form),dir);
            assert.deepEqual(sole(frame.alpha),fixed);
            if(form!==1||p<.152||p>.932)assert.deepEqual(footprint(frame.alpha),base);
            else if(p>.49&&p<.631){
              for(let x=0;x<w;x++)if((x-ox)*dir>0)for(let y=oy-16;y<oy+1;y++)
                assert(frame.alpha(x,y)<80,'The raised foot must clear the paving');
            }
          }
        }
        const pre=state(0,form,2);
        assert.deepEqual(paint(pre,dir).data,paint({...pre,p:-1,idle:true},dir).data);
        assert.deepEqual(paint(state(1,form,2),dir).data,paint(state(-1,form,2),dir).data);
      }
      assert(distance(poses[0].tip,poses[1].tip)>15);
      assert(distance(poses[1].mouth,poses[2].mouth)>10);
    }
    for(const base of [0,.01,.12,.23,.349,.35,.43,.5]){
      const form=base?(base<.35?1:2):0;
      for(const t of [.48,1.42,2.05]){
        let prev;
        for(let ms=0;ms<=780;ms++){
          const r=rig({base,form,p:ms/780,drunk:base+(ms>=450?.5:0),time:t+ms/1000});
          for(const [from,to,len] of [[r.shoulder,r.near,45],[r.near,r.grip,46],[r.far,r.rear,41],[r.rear,r.palm,42]]){
            assert(Math.abs(distance(from,to)-len)<1e-6);arms++;
          }
          if(prev)for(const k of ['lip','mouth','fist','hips','neck','palm','rear','near']){
             const shift=distance(r[k],prev[k]);assert(shift<1.3,k+' jumps at '+ms+'ms');worst=Math.max(worst,shift);
          }
          if(ms>=335&&ms<=540)assert(distance(r.lip,r.mouth)<1e-7);
          prev=r;
        }
      }
    }
  }
  console.log('PASS bone lengths',arms,'worst joint delta per ms',worst.toFixed(3));
  const idle=state(-1,0);
  for(const extra of [{kind:'paper'},{hp:0},{a:{kind:'jab'}},{a:{kind:'grab'}},{stun:.1},{knock:.6},{dying:1},
                      {walking:true},{stand:true},{toss:1},{cargo:true},{qiHold:true},{z:4},{gone:true}])
    assert.equal(draw(c,{kind:'hero',hp:100,...extra},idle),false);
  assert.equal(draw(c,{}, {...idle,drunk:0,poise:0,guardIdle:false}),false);
  assert.equal(draw(c,{}, {...idle,idle:false}),false);
  assert.equal(draw(c,{stun:.5},state(.4,true)),false);
  console.log('PASS',checks,'frames,',aligned,'lip contacts, three forms, planted support, raised knee and start/end seams, mirrored stance, reduced motion, idle, 17 fallbacks');
  // 走位接饮与实战计时。加载试映代码本身，模拟两口、解酒和打断，检查无额外运行动作帧。
  let transitions=0;
  for (const stride of [1,2,3,8,9,10]) for(const form of [0,1,2]) {
    let prev;
    for(let ms=0;ms<=160;ms++){
      const s={...state(ms/780,form),stride};
      const r=rig(s);
      for(const k of ['near','rear','neck','fist','mouth','palm']){
        assert(r[k].every(Number.isFinite));
        if(prev)assert(distance(r[k],prev[k])<1.45,'stride jump '+stride+' '+k);
      }
      if(ms===160)assert.deepEqual(r.fist,rig({...s,stride:0}).fist);
      prev=r; transitions++;
    }
  }
  const read=f=>fs.readFileSync(path.join(__dirname,f+'.js'),'utf8');
  const full=[source,read('drink-ink'),read('drink-splash'),read('flask')].join('\n')+';flask';
  for(const rate of [30,60,120]){
    const player={kind:'hero',id:1,dir:1,hp:37,x:450,y:402,z:0,stun:0};
    const foe={hp:710}, sounds=[];
    const host={player,images:env.images,c,foes:[foe],live:1,down:{},heldQi:false,streetStall:{},streetBattle:{state:{}},
      maxHp:()=>110,mode:'play',journey93:{active:false},schoolIsTrial:()=>false,wards08:{training:()=>false},lake:false,
      adventureGrip:{cancel(){}},grappleState:{},phase:'street',alley09:{},flaskSound:k=>sounds.push(k),
      fighterPose(){},pose:()=>['tech',9],softMotion:false};
    const f=vm.runInNewContext(full,host),tick=n=>{for(let i=0;i<n;i++)f.tick(1/rate)};
    player.walking=true;f.use();assert.equal(f.visual.stride,9);assert(!player.walking);
    assert.equal(f.visual.form,0);assert.equal(f.visual.doses,2);
    for(let k=0;k<rate;k++){
      f.figure(player,['hero',0]);f.aura(player);
      tick(1);
      if((k+1)/rate<.45)assert.equal(player.hp,37);else assert.equal(player.hp,70);
    }
    assert.equal(f.visual.doses,1);
    assert.deepEqual(sounds,['draw','lift','gulp','tie']);
    f.use();assert.equal(f.visual.form,2);tick(rate);assert.equal(f.visual.doses,0);
    assert.equal(player.hp,103);f.use();assert(!f.drinking);
    f.reset();player.hp=37;
    f.use();tick(rate);
    for(let i=0;i<3;i++)f.connect({kind:'jab'},foe,5);
    assert.equal(f.visual.debt,32);f.use();assert.equal(f.visual.form,1);
    tick(Math.floor(.43*rate));f.injury();
    assert.equal(f.visual.doses,1);assert.equal(player.hp,70);assert(!f.drinking);
    f.use();tick(Math.ceil(.45*rate));f.injury();
    assert.equal(f.visual.doses,0);assert.equal(player.hp,103);assert(!f.drinking);
    host.foes=[];tick(rate*12);
    assert.equal(f.visual.debt,0);assert.equal(f.visual.doses,2);assert.equal(f.visual.fill,1);
  }
  console.log('PASS',transitions,'stride samples, three sip choices, healing, interrupts, sobering, refill');

}
main().catch(e=>{console.error(e);process.exitCode=1});
