const fs = require('node:fs'),
  vm = require('node:vm'),
  assert = require('node:assert/strict'),
  path = require('node:path');
const src = path.join(__dirname, '../src');
let now = 0,
  save = {};
class Widget {
  constructor() {
    this.style = {};
    this.classList = { remove() {}, add() {}, toggle() {} };
    this.children = [];
    this.innerHTML = '';
    this.textContent = '';
    this.disabled = false;
    this.scrollTop = 0;
  }
  append(el) {
    this.children.push(el);
  }
  getContext() {
    return new Proxy(
      {},
      {
        get(obj, key) {
          if (String(key).endsWith('Gradient')) return () => ({ addColorStop() {} });
          return () => {};
        }
      }
    );
  }
  querySelector() {
    return new Widget();
  }
  querySelectorAll() {
    return [];
  }
  addEventListener() {}
  insertAdjacentHTML() {}
  remove() {}
}
let ids = {};
const document = {
  getElementById(k) {
    return (ids[k] ??= new Widget());
  },
  createElement() {
    return new Widget();
  },
  querySelectorAll() {
    return [];
  },
  querySelector() {
    return null;
  },
  addEventListener() {}
};
let seed = 162;
const stubMath = Object.create(Math);
stubMath.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const ctx = vm.createContext({
  assert,
  document,
  window: { addEventListener() {} },
  performance: { now: () => now },
  advance(s) {
    now += 1000 * s;
  },
  setTimeout() {},
  ASSETS: {},
  localStorage: {
    setItem(k, v) {
      save[k] = v;
    },
    getItem(k) {
      return save[k] || null;
    }
  },
  Math: stubMath,
  console,
  Image: class {}
});
let js = require('../modules.cjs')
  .filter((f) => f !== 'boot')
  .map((f) => fs.readFileSync(path.join(src, f + '.js'), 'utf8'))
  .join('\n');
const records = path.join(__dirname, '../data/motions.json');
js =
  'const motionData=' +
  (fs.existsSync(records) ? fs.readFileSync(records, 'utf8') : '{}') +
  ';const finale=' +
  JSON.stringify(require('../data/finale.json')) +
  ';\n' +
  js;
let fixtures = `
for(let z of districts.concat('rooms'))images[z]={width:1672,height:941};
function sim(s){for(let i=0;i<Math.round(s*60);i++){advance(1/60);if(mode==='play')tick(1/60);else if(mode==='mini')miniTick(performance.now())}}
function reset(where='street'){db=blank();db.seen=true;title();travel(where,0,true);sim(.1)}
function still(){nextCar=nextSpawn=Infinity;foes=[];vehicle=null;player.guard=0}
function strike(code,qi=false){down.KeyL=qi;key(code);sim(.02);down.KeyL=false}
function holdShot(sec=.08){down.KeyL=true;heldQi=true;key('KeyL');sim(sec);down.KeyL=false;heldQi=false;tickQiHold(player,0)}
function door(t){let d=doors.find(x=>x.target===t);assert.ok(d,zone+' door '+t);walkDoor(d.index);for(let j=0;j<600&&walkTo;j++)sim(1/60)}
function edge(d){handle('edge:'+d);for(let j=0;j<600&&walkTo;j++)sim(1/60)}
function freshF(kind='stick',dist=48,hp=1000){let f=spawn(kind,player.x+dist,player.y);f.max=f.hp=hp;f.cd=20;return f}
function gather(){gatherDrops()}
`;
let tests = fs.readFileSync(path.join(__dirname, process.argv[2] || 'logic.js'), 'utf8');
vm.runInContext(js + '\n' + fixtures + '\n' + tests, ctx, { filename: 'laboratory.js' });
