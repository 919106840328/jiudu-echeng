'use strict';
// All transforms operate on decoded strings, never on the v0.8 checkout.
const fs=require('node:fs'), path=require('node:path'),vm=require('node:vm');
const base=path.resolve(__dirname,'../..'),out=path.join(base,'dist');
const read=p=>fs.readFileSync(p,'utf8').replace(/\r\n/g,'\n').replace(/^\uFEFF/,'');
const here=f=>read(path.join(__dirname,f));
const get=f=>read(path.join(base,f));
const modules=require(path.join(base,'modules.cjs'));
const f=Object.fromEntries(modules.map(k=>[k,get('src/'+k+'.js')]));
f.page=get('src/page.html');f.css=['ui','folio','street-cinema'].map(k=>get('src/'+k+'.css')).join('\n');
require('./no-phone.cjs')(f);
function sub(k,from,to){
  if(f[k].split(from).length!==2)throw new Error('Review changed host: '+k+' / '+from.slice(0,80));
  f[k]=f[k].replace(from,()=>to)
}
function before(k,from,extra){sub(k,from,extra+'\n  '+from)}
function after(k,from,extra){sub(k,from,from+'\n  '+extra)}
// Intercept only confirmed, native damage after checks for invulnerability and armour.
after('combat','dmg = Math.round(dmg * traitDamage(a));','flask.connect(a,f,dmg);');
after('combat','p.hp -= dmg;','flask.injury();');
sub('combat','if(wards08.training())return;', 'if(wards08.training()||yard.arena())return;');
after('loop','live += dt;', 'flask.tick(dt);');
after('loop','lock -= dt;', 'if(flask.drinking){dx=dy=0;moves=[];walkTo=null;}');
sub('loop','if (p.stun <= 0) {','if (!flask.drinking && p.stun <= 0) {');
sub('loop','adventureGrip?.move(p, grip, beforeX, beforeY, dt);','if(!flask.drinking)adventureGrip?.move(p, grip, beforeX, beforeY, dt);');
sub('loop','!wards08.training() && !practicing','!yard.arena() && !flask.drinking && !wards08.training() && !practicing');
sub('loop','if (!practicing && !journey93.active) summon();','if (!yard.arena() && !practicing && !journey93.active) summon();');
after('loop','foes = foes.filter((f) => !f.gone);','yard.after(dt);');
sub('loop','accum += delta;','accum += delta * (yard.slow ? .40 : 1);');
sub('loop','if (!moves.length && player &&','if (!flask.drinking && !moves.length && player &&');
sub('sprites','\n  fighterPose(f, poseInfo);\n  if (f.glow','\n  flask.figure(f,poseInfo);\n  flask.aura(f);\n  if (f.glow');
// Reserve the bottom-left corner for the wine glass on the lowest traffic lane.
sub('render','x = r.d > 0 ? 80 : 880;', 'x = r.d > 0 ? (y>=412 && flask.active() ? 190 : 80) : 880;');
sub('render','\n    hud();\n','\n    hud();yard.hud();\n');
sub('hud','if(db.guidance&&!fighting&&!race&&!dojo&&!lake){','if(!yard.arena()&&db.guidance&&!fighting&&!race&&!dojo&&!lake){');
before('input','if(wards08.action(a.split', 'if(yard.action(a))return;');
before('input','if(!e.repeat && (wards08.input(k)','if(!e.repeat && yard.input(k)){e.preventDefault();return}');
after('input',"function key(k) {\n  if (mode !== 'play') return;","if(yard.touch(k))return;");
before('input',"['KeyJ', '拳', 23, 4],","['KeyI', '饮', 12, 22],");
sub('input',"else if (mode === 'play') pause();","else if (mode === 'play') {if(yard.arena())yard.book();else pause()}");
after('menus','function lose() {','if(yard.loseIfTest())return;');
after('menus','function title() {','if(webReady)return yard.prepare(1);');
after('menus',"show('play', '', '');","if(webReady)yard.tools();");
after('world','function travel(dest, edge = 0, reset = false) {','if(reset)flask.reset();else flask.leave();');
before('inventory',"if (v === 'eat' && db.food[i]) {","if(v==='eat' && flask.combat) return inventory('bag','交手中请收起行囊，用 I 饮酒。');");
sub('page','街巷互动版 v0.8','拳过九渡 · 三街问拳 | 拳架精修');
sub('page','鄂城横版动作角色扮演游戏，按 Enter 开始','三街问拳，J 迎战，I 饮酒，H 换心法，M 试映册');
sub('page','正在铺开街巷','三街问拳　·　拳架精修');
f.boot=f.boot.slice(0,f.boot.indexOf('(async()=>{'))+here('start.js');
const escData=file=>JSON.stringify(JSON.parse(get(file))).replace(/</g,'\\u003c');
const pre='"use strict";\nconst flaskMemory={getItem(){return null},setItem(){},removeItem(){}};\n'+
 'const motionData='+escData('data/motions.json')+';\nconst finale='+escData('data/finale.json')+';\n';
sub('signs','if (wards08.training()||schoolPracticing()) return;','if (yard.arena()||wards08.training()||schoolPracticing()) return;');
before('render','if (mode === \'play\' && !schoolTrial?.auto) camImpulse();','yard.camera();');
after('loop','ambient += delta;','yard.lens(delta);');
// In the free-roam leg even the settings pages should describe a disposable session.
sub('folio',"['存档迁移','transfer','行囊随身','可把当前进度导出，换个浏览器时再导入。'],","['葫芦试映','yardBook','行侠葫芦','查看酒意规则和试映场次。'],");
sub('folio',"['返回标题','title','暂别鄂城','返回封面，下次可从上次停留的街区继续。']","['重置试映','title','重回街口','回到过早街，从两口满壶开始。']");
sub('folio','音效、震屏、难度、全屏与存档管理。','音效、震屏、难度与全屏。');
sub('menus',"(saved ? '已保存养成与地点' : '浏览器未允许本地存档')","'试映进度仅本页有效'");
sub('menus',"btn('存档迁移', 'transfer')","btn('葫芦试映', 'yardBook')");
sub('menus',"重新打开后从上次地点满血出发。街头战斗重开。","本次试映不读写正式冒险存档。");
sub('menus',"btn('重置进度', 'erase', 'small')","btn('重置试映', 'yard1', 'small')");
sub('menus',"btn('回到标题', 'title')","btn('返回过早街', 'yard1')");
require('./join.cjs')({f,sub,before,after});
const ink = here('flask.js').replace('const busy=foes.some(hostile)', 'const busy=yard.linked()||foes.some(hostile)');
const addons=['foley.js','drink-pose.js','drink-ink.js','drink-vessel.js','drink-splash.js','flask.js','ink10.js','crew10.js','streetscape.js','yard.js'];
// Optional sibling study reuses this exact preview, without patching files on disk.
const bout=process.argv.includes('--street-10c')?require('../street-10c/assemble.cjs'):null;
for(const file of addons)f[file.slice(0,-3)]=file==='flask.js'?ink:here(file);
const extra=bout?bout.compose({f,sub,before,after}):'';
let source=pre+modules.filter(k=>k!=='boot').map(k=>'\n// '+k+'\n'+f[k]).join('\n')+'\n'+addons.map(n=>f[n.slice(0,-3)]).join('\n')+'\n'+extra+f.boot;
source=source.replace(/\blocalStorage\b/g,'flaskMemory');
if(/\blocalStorage\b|\bsessionStorage\b|手机外卖|手机点餐|function orderFood\(/.test(source))throw Error('Unisolated source');
new vm.Script(source,{filename:'street-preview.js'});
function build(portable){
  if(portable)fs.mkdirSync(out,{recursive:true});
  const assets={};
  const keys=['breakfast','supper',...Object.keys(JSON.parse(get('pack/assets.json'))).sort()];
  for(const key of keys) {
    const file='pack/'+key+'.webp';
    assets[key]=portable?'data:image/webp;base64,'+fs.readFileSync(path.join(base,file)).toString('base64'):'../../'+file;
  }
  assets.jiangHu=portable?'data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'jiang-hu.png')).toString('base64'):bout?'../street-10b/jiang-hu.png':'jiang-hu.png';
  const result=f.page.replace('%%CSS%%',()=>f.css+'\n'+here('yard.css')).replace('%%ART%%',()=>JSON.stringify(assets)).replace('%%PROGRAM%%',()=>source);
  const dest=portable?path.join(out,bout?bout.offline:'三街问拳-动作精修试映.html'):path.join(bout?bout.dir:__dirname,'play.html');
  fs.writeFileSync(dest,result.replace(/[ \t]+$/gm,''));
  console.log(path.basename(dest),fs.statSync(dest).size,'bytes',Object.keys(assets).length,'images');
}
build(false);if(process.argv.includes('--offline'))build(true);
