// Dev helper: drives the built prototype in headless Chrome and saves screenshots.
// usage: node scripts/shots.mjs <outDir> [scenario ...]
import puppeteer from 'puppeteer-core'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { mkdirSync } from 'node:fs'

const out = process.argv[2] || '/tmp/shots'
const only = process.argv.slice(3)
mkdirSync(out, { recursive: true })
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.png': 'image/png' }
const server = createServer(async (req, res) => {
  // served from a nested subpath on purpose, to prove relative asset URLs work
  let p = decodeURIComponent(req.url.split('?')[0]).replace(/^\/sub\/path\//, '')
  if (p === '' || p.endsWith('/')) p += 'index.html'
  try { const b = await readFile(join('dist', p)); res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }); res.end(b) }
  catch { res.writeHead(404); res.end('nf') }
}).listen(4599)
const URL = 'http://localhost:4599/sub/path/'
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const VP = { d: { width: 1440, height: 900, deviceScaleFactor: 1 }, m: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } }

async function page(vp, hash = '') {
  const p = await browser.newPage()
  await p.setViewport(VP[vp])
  const errs = []
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()))
  p.on('requestfailed', r => errs.push('FAILED ' + r.url()))
  p.on('response', r => r.status() >= 400 && errs.push(r.status() + ' ' + r.url()))
  await p.goto(URL + hash, { waitUntil: 'networkidle0' })
  await p.evaluate(() => document.fonts.ready)
  p.errs = errs
  return p
}
const shot = (p, name, full = false) => p.screenshot({ path: join(out, name + '.png'), fullPage: full })
const overflow = p => p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
const clickText = (p, sel, text) => p.evaluate((sel, text) => { const el = [...document.querySelectorAll(sel)].find(e => e.textContent.includes(text)); el?.click(); return !!el }, sel, text)

const scenarios = {
  async landing(vp) {
    const p = await page(vp); await sleep(600)
    await shot(p, `${vp}-landing`); await shot(p, `${vp}-landing-full`, true)
    console.log(vp, 'landing overflow', await overflow(p), p.errs)
    await p.close()
  },
  async pull(vp, demo = 'Standard') {
    const p = await page(vp, '#/darkroom'); await sleep(500)
    await clickText(p, '.th-bottom .demo-chips button', demo)
    await shot(p, `${vp}-${demo}-0-sealed`)
    // real drag down the perforation
    const box = await p.evaluate(() => { const r = document.querySelector('.folio').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top, h: r.height } })
    await p.mouse.move(box.x, box.y + 10); await p.mouse.down()
    for (let i = 1; i <= 12; i++) { await p.mouse.move(box.x + (i % 2 ? 3 : -3), box.y + 10 + (box.h * 0.55 * i) / 12); await sleep(30) }
    await sleep(120); await shot(p, `${vp}-${demo}-1-tearing`)
    for (let i = 1; i <= 10; i++) { await p.mouse.move(box.x, box.y + 10 + box.h * 0.55 + (box.h * 0.5 * i) / 10); await sleep(25) }
    await p.mouse.up()
    await sleep(350); await shot(p, `${vp}-${demo}-2-opening`)
    await sleep(1500); await shot(p, `${vp}-${demo}-3-beam`)
    if (demo === 'Grail') { await sleep(1500); await shot(p, `${vp}-${demo}-3b-beam`); await sleep(1400); await shot(p, `${vp}-${demo}-3c-beam`) }
    await p.waitForSelector('.reveal', { timeout: 9000 }); await sleep(3200)
    await shot(p, `${vp}-${demo}-4-revealed`); await shot(p, `${vp}-${demo}-4-revealed-full`, true)
    console.log(vp, demo, 'overflow', await overflow(p), p.errs)
    return p
  },
  async standard(vp) { const p = await scenarios.pull(vp, 'Standard'); await p.close() },
  async grail(vp) {
    const p = await scenarios.pull(vp, 'Grail')
    await clickText(p, '.action-grid button', 'Share pull'); await sleep(1500); await shot(p, `${vp}-share`)
    await p.keyboard.press('Escape'); await sleep(300)
    await clickText(p, '.action-grid button', 'Instant buyback'); await sleep(600); await shot(p, `${vp}-buyback`)
    await p.keyboard.press('Escape'); await sleep(300)
    await clickText(p, '.action-grid button', 'Insured delivery'); await sleep(600); await shot(p, `${vp}-delivery`)
    await p.keyboard.press('Escape'); await sleep(300)
    await clickText(p, '.action-grid button', 'Vault'); await sleep(300)
    await p.evaluate(() => { location.hash = '#/collection' }); await sleep(900)
    await shot(p, `${vp}-collection`, true)
    await p.evaluate(() => document.querySelector('.plate-card')?.click()); await sleep(900); await shot(p, `${vp}-collection-open`)
    console.log(vp, 'collection overflow', await overflow(p), p.errs)
    await p.close()
  },
  async market(vp) {
    const p = await page(vp, '#/consign'); await sleep(500); await shot(p, `${vp}-consign`, true)
    console.log(vp, 'consign overflow', await overflow(p), p.errs)
    await p.evaluate(() => { location.hash = '#/underwrite' }); await sleep(600); await shot(p, `${vp}-underwrite`, true)
    console.log(vp, 'underwrite overflow', await overflow(p), p.errs)
    await p.close()
  },
}
for (const vp of ['d', 'm']) for (const name of ['landing', 'standard', 'grail', 'market']) {
  if (only.length && !only.includes(name) && !only.includes(vp + ':' + name)) continue
  try { await scenarios[name](vp) } catch (e) { console.log('ERR', vp, name, e.message) }
}
await browser.close(); server.close()
