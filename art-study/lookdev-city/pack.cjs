// This study reuses the versioned HUD engine and never boots src/boot or src/input.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const here=file=>path.resolve(__dirname,file);
const read=file=>fs.readFileSync(here(file),'utf8').replace(/\r/g,'');
const hud='../lookdev-hud-03/',npc='../lookdev-npc/';
require('node:child_process').execFileSync(process.execPath,[here(hud+'pack.cjs')]);
const source=read(hud+'battle.js');
const art=/const ASSETS=(\{[^\n]+?\}), motionData=\{\}, finale=\{\};/.exec(source);
if(!art)throw Error('HUD 03 asset declaration has changed');
const assets=Object.fromEntries(Object.entries(JSON.parse(art[1])).map(([k,f])=>[k,path.posix.join(hud,f)]));
for (const k of 'neighbors traffic charms rooms pier market red wharf foodlane qin'.split(' ')) assets[k]='../../pack/'+k+'.webp';
for (const k of ['locals','quiet','stroll']) assets[k]=npc+k+'.png';
assets.moments='../lookdev-opening/faces.png';
for (const k of ['breakfast','covers','dishes','keepers','walkers','dinner','supper','friends','noodles','shutters','landmarks','sprint']) assets[k]=k+'.png';
for(const file of Object.values(assets))fs.accessSync(here(file));
const hash=require('node:crypto');
const digest=b=>hash.createHash('sha256').update(b).digest('hex');
// Preview and offline builds run without sharp. Only use the optional WebP
// output if the original art and the cache match this build.
function packed(){
  const chosen={...assets},file=here('out/webp/checks.json');
  if(process.argv.includes('--original')||!fs.existsSync(file))return chosen;
  let checks;
  try{checks=JSON.parse(fs.readFileSync(file,'utf8'))}catch{return chosen}
  for(const [k,f] of Object.entries(assets)){
    const alt='out/webp/'+k+'.webp',record=checks?.[k];
    if(record&&f.endsWith('.png')&&fs.existsSync(here(alt))&&
       digest(fs.readFileSync(here(f)))===record.source&&digest(fs.readFileSync(here(alt)))===record.web)
      chosen[k]=alt;
  }
  return chosen;
}
const selected=packed();
const motion=read('../../data/motions.json').trim();
if(Object.keys(JSON.parse(motion)).length!==40)throw Error('Missing technique frames');
// Isolated A2.3 replaces the following callbacks with silent stubs. Keep references
// to the originals (which only see the in-memory db) for paid street encounters.
const point='const silentA = () => {};';
if(source.split(point).length!==2)throw Error('A2.3 study hook has changed');
const clear="if (!foes.length && lab.state === 'play') lab.state = 'won';";
if(source.split(clear).length!==2)throw Error('A2.3 round boundary has changed');
// Add the speed multiplier before the engine normalizes X/Y and clamps the floor.
// The move viewer below uses the unmodified battle script.
const stride='    if (v && (dx || dy)) {';
if(source.split(stride).length!==2)throw Error('A2.3 movement hook has changed');
// The city is continuous. An empty street still needs input, drops and walking.
// Keep the interactive A2.3 demonstration in a private scope with a separate
// canvas/clock. Seeking a manual must never seek the game currently on pause.
const playerPaint=read('../lookdev-combat-a23/paint.js');
const replay=read('../lookdev-combat-a23/replay.js');
const gripClip=read('grip-clip.js');
const local=source.replace(art[0],'const ASSETS={}, motionData={}, finale={};')
  .replace("cv = $('view')","cv = canvas23");
if(local.includes("cv = $('view')")||!local.includes('cv = canvas23'))throw Error('Grip preview is not isolated');
const clip=['const createGripFilm=(sharedImages,canvas23)=>{',local,replay,
  playerPaint.slice(playerPaint.indexOf('fighter = function(f)')),
  'Object.assign(images,sharedImages);',gripClip,'};'].join('\n');
const engine=map=>source.replace(clear,'').replace(stride,stride+'\n      v *= streetRun.scale(dt);')
  .replace(art[0],()=>'const ASSETS='+JSON.stringify(map)+', motionData='+motion+', finale={};')
  .replace(point,'const cityPayout={xp,reward,onChainHit,onMasterHit,train};\n'+point)+'\n'+clip;
const js=['reel.js',...['rounds','ranks','moves','hud','entrance','poses'].map(f=>hud+f+'.js'),
  npc+'conversations.js',npc+'street.js','ledger.js','districts.js','combat.js','landscape.js','illustrations.js','paper.js','play.js'];
const css=[hud+'study.css',npc+'screen.css','silk.css'];
module.exports={assets,digest,files:['play.html',...js,...css,...Object.values(selected)]};
const page=read('stage.html')
  .replace('<!-- sheets -->',css.map(f=>'<link rel="stylesheet" href="'+f+'">').join('\n'))
  .replace('<!-- scripts -->',js.map(f=>'<script src="'+f+'"></script>').join('\n'));
const code=js.map(f=>f==='reel.js'?engine(selected):read(f)).join('\n');
new vm.Script(code);
if(/sessionStorage|indexedDB|document\.cookie|\bfetch\s*\(|XMLHttpRequest|localStorage\s*\[/.test(code))
  throw Error('Unexpected network or storage in trial');
const stores=code.match(/localStorage\.[^\n]+/g)||[];
if(stores.some(s=>!/^localStorage\.(?:get|set)Item\(trialShelf[,)]/.test(s)))throw Error('Unexpected storage key');
if(/\sonclick=|data-k="Key[WASD]"/.test(page))throw Error('Unexpected pointer input');
fs.writeFileSync(here('play.html'),page);
fs.writeFileSync(here('reel.js'),engine(selected));
console.log('City ·',js.length,'scripts ·',Object.keys(assets).length,'images · 40 technique demonstrations');
if(process.argv.includes('--offline')){
  const raw={};
  for(const [k,f] of Object.entries(selected))raw[k]='data:image/'+path.extname(f).slice(1)+';base64,'+fs.readFileSync(here(f)).toString('base64');
  const html=page.replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,f)=>'<style>'+read(f)+'</style>')
    .replace(/<script src="([^"]+)"><\/script>/g,(_,f)=>'<script>\n'+(f==='reel.js'?engine(raw):read(f)).replace(/<\/script/gi,'<\\/script')+'\n</script>');
  if(/<script src|<link rel="stylesheet"|@import /.test(html))throw Error('Offline check failed');
  fs.mkdirSync(here('../../dist'),{recursive:true});
  fs.writeFileSync(here('../../dist/echeng-city.html'),html);
  console.log('Offline HTML',Buffer.byteLength(html));
}
