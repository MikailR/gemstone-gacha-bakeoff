// Dev-only visual check: node tools/shot.mjs <scenario> [mobile]
import puppeteer from 'puppeteer-core';
const [scenario = 'home', dev = 'desktop'] = process.argv.slice(2);
const URL = process.env.URL || 'http://localhost:4711/';
const vp = dev === 'mobile' ? { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { width: 1440, height: 900, deviceScaleFactor: 1 };
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--mute-audio', '--force-color-profile=srgb'] });
const p = await b.newPage(); await p.setViewport(vp);
p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
p.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text()));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
import { mkdirSync } from "node:fs"; mkdirSync("shots", { recursive: true });
const shot = (n, full = false) => p.screenshot({ path: `shots/${scenario}-${dev}-${n}.png`, fullPage: full });
const clickText = async (t) => { await p.evaluate((t) => { const el = [...document.querySelectorAll('button')].find((x) => x.textContent.trim().startsWith(t) && x.offsetParent); if (!el) throw new Error('no button ' + t); el.click(); }, t); };
const overflow = async (tag) => { const o = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); if (o > 0) console.log('OVERFLOW', tag, o); };
await p.goto(URL + (scenario === 'consign' ? '#/consign' : scenario === 'liquidity' ? '#/liquidity' : ''), { waitUntil: 'networkidle0' });
await wait(900);

async function ritual(grail, snaps = true) {
  const mid = !!process.env.MID;
  await clickText(grail ? 'Preview a Grail pull' : 'Sign out');
  await wait(900); if (snaps) await shot('r1-seal');
  // drag the seal tab
  const tab = await p.$('.seal-tab'); const tb = await tab.boundingBox(); const band = await (await p.$('.seal')).boundingBox();
  await p.mouse.move(tb.x + tb.width / 2, tb.y + tb.height / 2); await p.mouse.down();
  await p.mouse.move(tb.x + band.width * 0.5, tb.y + tb.height / 2, { steps: 12 }); if (mid) await shot('r2-tearing');
  await p.mouse.move(tb.x + band.width * 1.15, tb.y + tb.height / 2, { steps: 12 }); await p.mouse.up();
  await wait(900); if (snaps) await shot('r3-dial');
  const d = await (await p.$('.dial')).boundingBox(); const cx = d.x + d.width / 2, cy = d.y + d.height / 2, R = d.width * 0.4;
  await p.mouse.move(cx, cy - R); await p.mouse.down();
  for (let a = 0; a <= 290; a += 6) { const t = ((a - 90) * Math.PI) / 180; await p.mouse.move(cx + Math.cos(t) * R, cy + Math.sin(t) * R); if (a === 150 && mid) await shot('r4-turning'); }
  await p.mouse.up();
  await wait(450); if (snaps) await shot('r5-ajar');
  if (grail) {
    await wait(4300); if (snaps) await shot('r6-museum');
    const s = await (await p.$('.inner-seal')).boundingBox();
    await p.mouse.move(s.x + s.width / 2, s.y + s.height / 2); await p.mouse.down(); await wait(900); if (snaps) await shot('r7-holding'); await wait(1400); await p.mouse.up();
    await wait(1800); if (snaps) await shot('r8-rise'); await wait(2400); if (snaps) await shot('r9-card-early'); await wait(5200);
  } else { await wait(1500); if (snaps) await shot('r6-open'); await wait(1300); if (snaps) await shot('r8-rise'); await wait(4800); }
  await shot('r10-card'); await overflow('card');
}

if (scenario === 'home') { await shot('top'); await overflow('home'); await shot('full', true); await p.evaluate(() => document.querySelector('.door:nth-child(47)').click()); await p.evaluate(() => document.getElementById('wall').scrollIntoView()); await wait(900); await shot('wall'); }
if (scenario === 'consign' || scenario === 'liquidity') { await shot('top'); await overflow(scenario); await shot('full', true); }
if (scenario === 'std' || scenario === 'grail') {
  await ritual(scenario === 'grail');
  await clickText('Open the dossier'); await wait(1200); await shot('stone'); await overflow('stone'); await shot('stone-full', true);
  await clickText('Instant buyback'); await wait(600); await shot('buyback');
  await p.keyboard.press('Escape'); await wait(300);
  await clickText('Insured delivery'); await wait(600); await shot('delivery'); await p.keyboard.press('Escape'); await wait(300);
  await clickText('Share pull'); await wait(1800); await shot('share'); await p.keyboard.press('Escape'); await wait(300);
  await clickText('Vault & keep'); await wait(300);
  await p.evaluate(() => { location.hash = '#/vault'; }); await wait(900); await shot('vault', true); await overflow('vault');
}
await b.close();
