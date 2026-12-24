/* Capture official mid-size yuanbao drops on 过早街 after the lookdev decision. */
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(__dirname, 'out');
const EDGE = process.env.BROWSER_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const PORT = 9337;
fs.mkdirSync(OUT, { recursive: true });

function getJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => resolve(JSON.parse(data)));
    }).on('error', reject);
  });
}
function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

class Cdp {
  constructor(wsUrl) { this.wsUrl = wsUrl; this.id = 0; this.pending = new Map(); }
  async open() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve);
      this.ws.addEventListener('error', reject);
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }));
  }
  close() { this.ws.close(); }
}

async function waitForDebugger() {
  for (let i = 0; i < 40; i++) {
    try {
      const pages = await getJson('http://127.0.0.1:' + PORT + '/json/list');
      const page = pages.find((p) => p.type === 'page' && p.webSocketDebuggerUrl);
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(250);
  }
  throw new Error('Edge debugger did not start');
}

async function evaluate(cdp, expression) {
  const result = await cdp.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) {
    const detail = result.exceptionDetails;
    throw new Error((detail.exception && detail.exception.description) || detail.text || 'evaluate failed');
  }
  return result.result.value;
}

async function shot(cdp, name) {
  const clip = await evaluate(cdp, `(() => { const r = document.getElementById('stage').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height, scale: 1 }; })()`);
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', clip });
  fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(data, 'base64'));
}

(async () => {
  const profile = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'official-yuanbao-'));
  const child = spawn(EDGE, ['--headless=new', '--disable-gpu', '--remote-debugging-port=' + PORT, '--user-data-dir=' + profile, '--window-size=1536,864', 'about:blank'], { stdio: 'ignore' });
  try {
    const cdp = new Cdp(await waitForDebugger());
    await cdp.open();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1536, height: 864, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Page.navigate', { url: pathToFileURL(path.join(ROOT, 'index.html')).href });
    await sleep(1200);
    await evaluate(cdp, `new Promise((resolve, reject) => { const t0 = Date.now(); const tickWait = () => { if (document.querySelector('[data-do="begin"]')) return resolve(true); if (Date.now() - t0 > 20000) return reject(new Error('begin missing')); setTimeout(tickWait, 100); }; tickWait(); })`);
    await evaluate(cdp, `document.querySelector('[data-do="begin"]').click(); true`);
    await sleep(400);
    await evaluate(cdp, `if (document.querySelector('[data-do="skip"]')) document.querySelector('[data-do="skip"]').click(); true`);
    await sleep(300);
    await evaluate(cdp, `window.requestAnimationFrame=()=>0; window.advanceTicks=n=>{for(let i=0;i<n;i++){tick(1/60);ambient+=1/60}}; true`);
    await evaluate(cdp, `if (zone !== 'street') travel('street', 0, true); foes.length=0; drops=[]; shots=[]; effects=[]; nextSpawn=live+1e7; nextCar=live+1e7; vehicle=null; tipUntil=0; player.x=560; player.y=428; player.dir=1; player.z=0; cam=player.x-405; camY=0; true`);

    const report = {};
    for (const phase of ['air', 'land', 'rest']) {
      await evaluate(cdp, `(() => { drops=[]; spawnYuanbao(player.x+52, player.y+4, 4, 1); const drop=drops[0]; drop.x=player.x+52; drop.y=player.y+4; drop.vx=12; drop.vy=0; return true; })()`);
      await evaluate(cdp, `(() => { const drop = drops.find((x) => x.kind === 'yuan'); if (${JSON.stringify(phase)} === 'air') { for (let i = 0; i < 140 && drop.vz > 0; i++) advanceTicks(1); } else if (${JSON.stringify(phase)} === 'land') { for (let i = 0; i < 260 && !(drop.z <= 0.2 && (drop.bounces || 0) >= 1 && !drop.rest); i++) advanceTicks(1); } else { for (let i = 0; i < 360 && !drop.rest; i++) advanceTicks(1); } draw(); hud(); return true; })()`);
      await sleep(60);
      await shot(cdp, 'official-' + phase);
      report[phase] = await evaluate(cdp, `(() => { const d = drops.find((x) => x.kind === 'yuan'); return { coins: db.coins, z: d && d.z, rest: !!(d && d.rest), bounces: d ? d.bounces || 0 : 0, width: YUAN_W }; })()`);
    }

    await evaluate(cdp, `drops=[]; spawnYuanbao(player.x+52, player.y+4, 4, 1); true`);
    const pickup = await evaluate(cdp, `(() => { const target = drops.find((x) => x.kind === 'yuan' && !x.got); for (let i = 0; i < 360 && !target.rest; i++) advanceTicks(1); const before = db.coins; player.x = target.x - 56; player.y = target.y; player.dir = 1; down.KeyD = 1; let steps = 0; for (; steps < 180 && drops.includes(target); steps++) advanceTicks(1); down.KeyD = 0; draw(); hud(); return { ok: db.coins > before && !drops.includes(target), before, after: db.coins, steps, leftover: drops.length }; })()`);
    await sleep(60);
    await shot(cdp, 'official-pickup');
    report.pickup = pickup;
    if (!pickup.ok) throw new Error('official pickup failed: ' + JSON.stringify(pickup));
    fs.writeFileSync(path.join(OUT, 'official-report.json'), JSON.stringify(report, null, 2));
    cdp.close();
    console.log('captured official yuanbao', JSON.stringify(report));
  } finally {
    child.kill();
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
