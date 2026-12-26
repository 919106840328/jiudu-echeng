// The study imports game functions only. No boot, page input, save access or score.
function studyEngine(source) {
  function between(a, b) {
    const start = source.indexOf(a), end = source.indexOf(b, start);
    if (start < 0 || end <= start) throw Error('找不到游戏段落 ' + a);
    return source.slice(start, end);
  }
  const code = [
    between('// ==== base.js', 'function write()'),
    'function write(){} function read(){}',
    between('function note(s, sec', 'function score()'),
    'function score(){}',
    between('function actor(x, y', '// ==== input.js'),
    between('// ==== loop.js', 'function frame(t)')
  ].join('\n');
  if (/localStorage|sessionStorage|indexedDB|addEventListener\(['"]pagehide/.test(code))
    throw Error('试映不能接入存档');
  return code;
}
const localSheets22 = ['shenyan','receivers','bridge','hold23','hurt23','drag23','elbow23'];
const studyArt = [...'street hero duel boxing masks motion tech wing embers items cast'.split(' '),...localSheets22];
const studyPath22 = k => (localSheets22.includes(k)?'./':'../../art/')+k+'.png';
if (typeof module !== 'undefined') module.exports = {studyEngine, studyArt, studyPath22};
