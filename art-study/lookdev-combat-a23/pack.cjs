const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {studyEngine,studyArt,studyPath22}=require('./engine.js');
const read = f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const out = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname,'combat-a23.html');
if (path.basename(out)!=='combat-a23.html') throw Error('请输出到独立文件 combat-a23.html');
const images=Object.fromEntries(studyArt.map(k=>[k,'data:image/png;base64,'+
  fs.readFileSync(path.join(__dirname,studyPath22(k))).toString('base64')]));
const code=[studyEngine(read('../../index.html')),...['trial.js','rivals.js','../../src/grapple/ink.js','../../src/grapple/motion.js','../../src/grapple/keyframes.js','../../src/grapple/figures.js','../../src/grapple/foley.js','../../src/grapple/audio.js','../../src/grapple/reactions.js','../../src/grapple/hold.js','replay.js','forms.js','paint.js','ui.js'].map(read)].join('\n');
new vm.Script(code);
const script = '<script>const ASSETS='+JSON.stringify(images)+';</script>\n<script>\n'+
  code.replace(/<\/script/gi,'<\\/script')+'\n</script>';
const html = read('play.html')
  .replace('<link rel="stylesheet" href="study.css">',()=>'<style>'+read('study.css')+'</style>')
  .replace(/<!-- STUDY:START -->[\s\S]*?<!-- STUDY:END -->/,()=>script);
if (/localStorage|sessionStorage|<script src=|<link rel="stylesheet"|fetch\(url/.test(html)) throw Error('包含外部加载或存档代码');
fs.writeFileSync(out,html);
console.log(out,fs.statSync(out).size);
