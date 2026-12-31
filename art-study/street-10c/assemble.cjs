'use strict';
const fs=require('node:fs'),path=require('node:path');
const local=name=>fs.readFileSync(path.join(__dirname,name),'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n').trimEnd();
module.exports={dir:__dirname,offline:'过早街-一场好架.html',compose(hooks){
  const {f,sub}=hooks;
  sub('page','拳过九渡 · 三街问拳 | 拳架精修','过早街 · 一场好架 | 拳过九渡');
  sub('page','三街问拳，J 迎战，I 饮酒，H 换心法，M 试映册','过早街三阵，J 迎战，1 至 3 换阵，M 拳谱');
  sub('page','三街问拳　·　拳架精修','过早街　·　一场好架');
  // Keep the original opponent logic, grip priority and flask. Replace the
  // multi-street flow with three short, independently repeatable encounters.
  const y=f.yard;
  const block=(a,b)=>{
    const start=y.indexOf(a),end=y.indexOf(b,start+1);
    if(start<0||end<0)throw Error('Yard hook changed: '+a);
    return y.slice(start,end);
  };
  const prepare=block('  function prepare(', '  function challenge(')
    .replace('    if(!routes[n])return;', '    clearKeys();')
    .replace('player.y=walk>0?442:walk<0?scene.min+58:(no===1?426:412);','player.y=424;')
    .replace('    cool=.26;', '    lock=0;cool=.12;');
  const challenge=block('  function challenge(', '  // The token covers')
    .replace('nextCar=no===1?live+7.2:Infinity;', 'nextCar=Infinity;')
    .replace('f.retry71=live+2.65;', 'f.retry71=round===3?live+2.65:Infinity;')
    .replace(/    const call=no===[\s\S]*?(?=    cue23\(row)/,'');
  const kernel=block('  // The token covers','  function walkIn(');
  const end=y.slice(y.indexOf('  function lens('));
  f.yard=block('const yard=', '  const schedules=')
    +'  const lines=[[],["","",""]];\n'
    +block('  let no=','  function team(')
    +prepare+challenge+kernel+local('rounds.js')+'\n'+end;
  f.boot=f.boot.replace('yard.prepare(1);','yard.prepare(1,0,false,forge.start());');
  f.css+='\n'+local('sheet.css');
  require('./guard.cjs')(hooks);
  const parts=[local('forge.js')];
  for(const name of ['impact','duel','bench']){
    require('./'+name+'.cjs')(hooks);
    parts.push(local(name+'.js'));
  }
  return parts.join('\n')+'\n';
}};
