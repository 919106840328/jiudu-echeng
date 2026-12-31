// Optional visual QA only. No browser dependency in the game or core test suite.
const { chromium } = require('playwright'),
  path = require('node:path'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  { pathToFileURL } = require('node:url');
const base = path.resolve(__dirname, '..'),
  out = path.join(base, 'qa');
fs.mkdirSync(out, { recursive: true });
module.exports = async function browserQA(cb, options = {}) {
  const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_PATH || (fs.existsSync(edge) ? edge : undefined),
    headless: true
  });
  try {
    let errors = [];
    const page = await browser.newPage({ viewport: { width: 1536, height: 864 }, ...options });
    page.on('pageerror', (err) => {
      if (errors.length < 5) console.error(err.stack);
      errors.push(err.message);
    });
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text().slice(0, 125));
    });
    const ev = (expr) => page.evaluate(expr),
      wait = (ms) => page.waitForTimeout(ms),
      press = (k) => page.keyboard.press(k),
      click = (act) =>
        page
          .locator('[data-do="' + act + '"]')
          .first()
          .click();
    const pathArg = process.argv.find((s) => s.endsWith('.html'));
    const url = pathToFileURL(pathArg ? path.resolve(pathArg) : path.join(base, 'index.html')).href;
    const snap = async (name) => {
      await wait(85);
      await page.screenshot({ path: path.join(out, name + '.png') });
    };
    page.setDefaultTimeout(6500);
    await page.goto(url);
    await page.locator('[data-do="begin"]').waitFor({ timeout: 30000 });
    // First paint only loads the title. Do not freeze the boot loader.
    await page.waitForFunction(() => typeof webReady !== 'undefined' && webReady, null, {timeout:30000});
    const freezeFrame = async () => {
      await ev('window.requestAnimationFrame=()=>0');
      await wait(155);
      await ev('window.advanceTicks=n=>{for(let i=0;i<n;i++){tick(1/60);ambient+=1/60}};true');
    };
    await cb({ page, ev, wait, press, click, snap, url, freezeFrame, browser, assert, base, out, errors });
    assert.deepEqual(errors, []);
    console.log('Browser QA passed · ' + path.basename(url));
  } finally {
    await browser.close();
  }
};
