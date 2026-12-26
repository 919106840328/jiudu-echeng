// Reuse the approved trial from source. Nothing boots the adventure or touches a save.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const here=f=>path.resolve(__dirname,f);
const read=f=>fs.readFileSync(here(f),'utf8').replace(/\r/g,'');
const hud='../lookdev-hud-03/';
require('node:child_process').execFileSync(process.execPath,[here(hud+'pack.cjs')]);
const base=read(hud+'battle.js');
const found=/const ASSETS=(\{[^\n]+?\}), motionData=/.exec(base);
if(!found)throw Error('Missing arena atlas');
const arenaSheets=Object.fromEntries(Object.entries(JSON.parse(found[1])).map(([k,f])=>[k,path.posix.join(hud,f)]));
const sheets={...arenaSheets,neighbors:'../../pack/neighbors.webp',
  pier:'../../pack/pier.webp',rooms:'../../pack/rooms.webp',
  moments:'../lookdev-opening/faces.png',quiet:'quiet.png',locals:'locals.png',stroll:'stroll.png'};
const reel=assets=>base.replace(found[1],()=>JSON.stringify(assets));
const scriptFiles=['conversations.js','street.js','interaction.js'];
const before=(str,snippet,insert)=>{
  if(str.split(snippet).length!==2)throw Error('Missing or duplicated HUD anchor '+snippet);
  return str.replace(snippet,()=>insert+snippet);
};
let page=read(hud+'play.html')
  .replace(/<title>.*?<\/title>/,'<title>拳过九渡 · 鄂城篇 ｜ 街坊小记 · 一碗带走</title>')
  .replace('鄂城街斗　·　正在铺开画卷…','鄂城 · 过早街　正在铺开画卷…')
  .replace('鄂城篇 · 街斗试映','鄂城篇 · 街坊小记')
  // Omit the virtual D-pad in this study only. HUD 03 still owns its action keys.
  .replace(/<div class="cross">[\s\S]*?<\/div>/,'')
  .replace('>触屏按键</label>','>触屏招式</label>')
  .replace('href="study.css"','href="'+hud+'study.css"')
  .replace(/<script src="(.*?)">/g,(_,s)=>'<script src="'+(s==='battle.js'?'reel.js':hud+s)+'">');
page=before(page,'</head>','<link rel="stylesheet" href="screen.css">\n');
page=before(page,'<div id="overlay">',read('stage.html')+'\n');
if(/data-k="Key[WASD]"/.test(page))throw Error('Unexpected virtual movement key');
page=before(page,'<button data-action="staff">','<button id="backStreet"><kbd>E</kbd> 回到街上</button>');
page=before(page,'</body>',scriptFiles.map(f=>'<script src="'+f+'"></script>\n').join(''));
const codes=[...page.matchAll(/<script src="([^"]+)"><\/script>/g)].map(([,s])=>s==='reel.js'?reel(sheets):read(s));
new vm.Script(codes.join('\n'));
if(/localStorage|sessionStorage|indexedDB|document\.cookie|fetch\(|XMLHttpRequest/.test(codes.join('\n')))throw Error('Unexpected storage or network access');
for(const f of Object.values(sheets))fs.accessSync(here(f));
fs.writeFileSync(here('play.html'),page);
fs.writeFileSync(here('reel.js'),reel(sheets));
console.log('Street ·',codes.length,'scripts ·',Object.keys(sheets).length,'images · HUD 03');
if(process.argv.includes('--offline')){
  const raw={};
  for(const [k,f] of Object.entries(sheets))
    raw[k]='data:image/'+path.extname(f).slice(1)+';base64,'+fs.readFileSync(here(f)).toString('base64');
  const html=page.replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,f)=>'<style>'+read(f)+'</style>')
    .replace(/<script src="([^"]+)"><\/script>/g,(_,f)=>'<script>\n'+(f==='reel.js'?reel(raw):read(f)).replace(/<\/script/gi,'<\\/script')+'\n</script>');
  if(/<script src|<link rel="stylesheet"|localStorage|sessionStorage/.test(html))throw Error('Offline check failed');
  fs.mkdirSync(here('../../dist'),{recursive:true});
  fs.writeFileSync(here('../../dist/echeng-npc.html'),html);
  console.log('Offline HTML',Buffer.byteLength(html));
}
