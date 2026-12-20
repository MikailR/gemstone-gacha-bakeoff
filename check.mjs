import {mkdirSync} from 'node:fs';mkdirSync('.tmp',{recursive:true})
import {chromium} from 'playwright'
let browser=await chromium.launch({executablePath:process.env.CHROME_PATH || '/opt/google/chrome/chrome',args:['--no-sandbox','--disable-crashpad-for-testing','--no-zygote','--single-process']})
let p=await browser.newPage()
p.on('pageerror',e=>console.log(e.message))
p.on('console',m=>console.log(m.text()))
await p.route('**/*',route=>route.fulfill({path:'dist/'+(route.request().url().split('/sub/')[1]||'index.html')}))
for(const [width,height] of [[1440,900],[390,844]]){
 await p.setViewportSize({width,height})
 await p.goto('http://localhost/sub/')
 await p.waitForTimeout(1150)
 console.log(await p.evaluate(()=>document.body.scrollWidth))
 await p.screenshot({path:'.tmp/'+width+'.png'})
}
await browser.close()
