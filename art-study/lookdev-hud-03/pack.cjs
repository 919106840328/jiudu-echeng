// Standalone fight study. Use the same simulation boundary as the A2.3 lab.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {studyEngine}=require('../lookdev-combat-a23/engine.js');
const here=f=>path.join(__dirname,f);
const read=f=>fs.readFileSync(here(f),'utf8').replace(/\r/g,'');
const engine=studyEngine(read('../../index.html'));
const prior=name=>read('../lookdev-combat-a23/'+name+'.js');
const grip=name=>read('../../src/grapple/'+name+'.js');
const sheets={};
for(const name of 'street alley tower hero masks duel motion wing boxing tech embers items cast'.split(' '))
  sheets[name]='../../pack/'+name+'.webp';
for(const name of 'shenyan receivers bridge hold23 hurt23 drag23 elbow23'.split(' '))
  sheets[name]='../../art/'+name+'.png';
sheets.heroArt='../lookdev-ui/portrait.png';
sheets.craneArt='../lookdev-hud-02/guardian.png';
for(const sheet of ['face','trainer','boss','react'])sheets[sheet]=sheet+'.png';
function cut(src,from,to){
  const first=src.indexOf(from),last=to?src.indexOf(to,first):src.length;
  if(first<0||last<=first)throw Error('Missing lab boundary '+from);
  return src.slice(0,first)+src.slice(last);
}
// Remove only the old HUD paint in the *generated* study. Retain the joint
// figures, rival windup telegraphs, recoil poses and every contact event.
const ink=cut(grip('ink'),'  if (!grappleState.review && !f.dying && h.age','\n}\nfunction debrisA2');
const forms=cut(prior('forms'),'  const y=-actorHeight[f.kind]*s-17','  c.restore();\n}');
const body=[engine,prior('trial'),prior('rivals'),ink,
  ...['motion','keyframes','figures','foley','audio','reactions','hold'].map(grip),
  forms,cut(prior('paint'),'fighter = function(f)')].join('\n');
const make=assets=>"'use strict';\nconst ASSETS="+JSON.stringify(assets)+', motionData={}, finale={};\n'+body;
const generated=make(sheets);
const scripts=['rounds.js','ranks.js','moves.js','hud.js','entrance.js','poses.js','controls.js'].map(read);
const code=[generated,...scripts].join('\n');
new vm.Script(code);
if(/localStorage|sessionStorage|indexedDB|document\.cookie|fetch\(|XMLHttpRequest/.test(code))
  throw Error('Unexpected storage or network access');
fs.writeFileSync(here('battle.js'),generated);
if(process.argv.includes('--offline')){
  const assets={};
  for(const [k,f] of Object.entries(sheets))
    assets[k]='data:image/'+path.extname(f).slice(1)+';base64,'+fs.readFileSync(here(f)).toString('base64');
  const html=read('play.html').replace('<link rel="stylesheet" href="study.css">',()=>'<style>'+read('study.css')+'</style>')
    .replace(/<script src="([^"]+)"><\/script>/g,(_,f)=>'<script>\n'+(f==='battle.js'?make(assets):read(f)).replace(/<\/script/gi,'<\\/script')+'\n</script>');
  if(/<script src|<link rel="stylesheet"|localStorage|sessionStorage/.test(html))throw Error('Offline check failed');
  fs.mkdirSync(here('../../dist'),{recursive:true});
  fs.writeFileSync(here('../../dist/echeng-hud-03.html'),html);
  console.log('Offline HTML',Buffer.byteLength(html));
}
console.log('HUD · '+Object.keys(sheets).length+' images · isolated A2.3 engine');
