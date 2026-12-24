/* Capture live yuanbao lookdev shots from 过早街. Throwaway. */
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(__dirname, 'out');
const PATCH = fs.readFileSync(path.join(__dirname, 'patch.js'), 'utf8');
const EDGE = process.env.BROWSER_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const PORT = 9334;

fs.mkdirSync(OUT, { recursive: true });

function getJson(url) {
  return new Promise((resolve, reject) => {
    http
      .get(url, (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => resolve(JSON.parse(data)));
      })
      .on('error', reject);
  });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

class Cdp {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.id = 0;
    this.pending = new Map();
  }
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
  close() {
    this.ws.close();
  }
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
  const result = await cdp.send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true
  });
  if (result.exceptionDetails) {
    const detail = result.exceptionDetails;
    throw new Error((detail.exception && detail.exception.description) || detail.text || 'evaluate failed');
  }
  return result.result.value;
}

async function stageClip(cdp) {
  return evaluate(
    cdp,
    `(() => {
      const r = document.getElementById('stage').getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height, scale: 1 };
    })()`
  );
}

async function shot(cdp, name) {
  const clip = await stageClip(cdp);
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', clip });
  fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(data, 'base64'));
}

async function writeMeta(cdp, name, extra) {
  const meta = await evaluate(
    cdp,
    `(() => {
      const d = drops.find((x) => x.kind === 'yuan') || null;
      return {
        zone,
        coins: db.coins,
        player: { x: player.x, y: player.y, sx: proj(player.x, player.y), sy: sightY(player.y) },
        drop: d
          ? {
              look: d.look || (window.LOOKDEV && LOOKDEV.look),
              x: d.x,
              y: d.y,
              z: d.z,
              rest: !!d.rest,
              bounces: d.bounces || 0,
              sx: proj(d.x, d.y),
              sy: sightY(d.y) - d.z
            }
          : null,
        drops: drops.map((x) => ({ look: x.look, x: x.x, y: x.y, z: x.z, rest: !!x.rest })),
        sfx: (window.LOOKDEV && LOOKDEV.sfxLog) || [],
        pickup: (window.LOOKDEV && LOOKDEV.pickupLog) || []
      };
    })()`
  );
  fs.writeFileSync(path.join(OUT, name + '.json'), JSON.stringify({ ...meta, ...extra }, null, 2));
  return meta;
}

const LOOKS = ['stack', 'boat', 'coin'];
const PHASES = ['air', 'land', 'rest'];

(async () => {
  const profile = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'lookdev-yuanbao-'));
  const child = spawn(
    EDGE,
    [
      '--headless=new',
      '--disable-gpu',
      '--remote-debugging-port=' + PORT,
      '--user-data-dir=' + profile,
      '--window-size=1536,864',
      'about:blank'
    ],
    { stdio: 'ignore' }
  );
  const report = { looks: {}, row: null };
  try {
    const wsUrl = await waitForDebugger();
    const cdp = new Cdp(wsUrl);
    await cdp.open();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1536,
      height: 864,
      deviceScaleFactor: 1,
      mobile: false
    });
    const url = pathToFileURL(path.join(ROOT, 'index.html')).href;
    await cdp.send('Page.navigate', { url });
    await sleep(1200);
    await evaluate(
      cdp,
      `new Promise((resolve, reject) => {
        const t0 = Date.now();
        const tickWait = () => {
          if (document.querySelector('[data-do="begin"]')) return resolve(true);
          if (Date.now() - t0 > 20000) return reject(new Error('begin missing'));
          setTimeout(tickWait, 100);
        };
        tickWait();
      })`
    );
    await evaluate(cdp, PATCH + '; true');
    await evaluate(cdp, `document.querySelector('[data-do="begin"]').click(); true`);
    await sleep(400);
    await evaluate(
      cdp,
      `if (document.querySelector('[data-do="skip"]')) document.querySelector('[data-do="skip"]').click(); true`
    );
    await sleep(300);
    await evaluate(
      cdp,
      `window.requestAnimationFrame=()=>0;
       window.advanceTicks=n=>{for(let i=0;i<n;i++){tick(1/60);ambient+=1/60}};
       applyYuanLook({ hideChrome: true, sfx: true });
       true`
    );

    for (const look of LOOKS) {
      report.looks[look] = { phases: {}, pickup: null };
      await evaluate(cdp, `applyYuanLook({ look: ${JSON.stringify(look)}, row: false, sfx: true }); lookdevYuanbaoPose(); true`);
      for (const phase of PHASES) {
        await evaluate(
          cdp,
          `lookdevYuanbaoPose(); LOOKDEV.sfxLog=[]; lookdevYuanbaoDrop(${JSON.stringify(look)}); lookdevYuanbaoAdvanceTo(${JSON.stringify(phase)}); true`
        );
        await sleep(60);
        const name = look + '-' + phase;
        await shot(cdp, name);
        report.looks[look].phases[phase] = await writeMeta(cdp, name, { look, phase });
      }
      await evaluate(
        cdp,
        `lookdevYuanbaoPose(); LOOKDEV.pickupLog=[]; lookdevYuanbaoDrop(${JSON.stringify(look)}); true`
      );
      const pickup = await evaluate(cdp, `lookdevYuanbaoWalkPickup()`);
      await sleep(60);
      await shot(cdp, look + '-pickup');
      report.looks[look].pickup = { ...(await writeMeta(cdp, look + '-pickup', { look, phase: 'pickup' })), result: pickup };
      if (!pickup.ok) throw new Error(look + ' pickup failed: ' + JSON.stringify(pickup));
    }

    await evaluate(cdp, `lookdevYuanbaoPose(); lookdevYuanbaoRow(); true`);
    await evaluate(
      cdp,
      `for (let i=0;i<240 && drops.some(d=>d.kind==='yuan' && !d.rest);i++) advanceTicks(1); draw(); hud(); true`
    );
    await sleep(60);
    await shot(cdp, 'row-rest');
    report.row = await writeMeta(cdp, 'row-rest', { phase: 'row-rest' });

    fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
    cdp.close();
    console.log('captured yuanbao lookdev into', OUT);
  } finally {
    child.kill();
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
