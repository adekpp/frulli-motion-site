import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { preview } from 'vite'

// Lightweight browser checks against the production files. Uses local Chrome.
const server = await preview({preview:{host:'127.0.0.1', port:4180}})
const site = server.resolvedUrls.local[0]
const browser = await chromium.launch({channel:'chrome',headless:true})
const errors = []
async function open(width,height,options={}) {
  const page = await browser.newPage({ viewport:{width,height}, ...options })
  page.on('pageerror',err=>{errors.push(err.message);console.error(err)})
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text())})
  if (width===320) {
    await page.addInitScript(()=>{
      const getContext = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext=function(name,...args) {
        return name==='webgl2' ? null : getContext.call(this,name,...args)
      }
    })
  }
  await page.goto(site)
  await page.waitForFunction(()=>document.querySelector('.scene').width!==300)
  await page.evaluate(()=>document.fonts.ready)
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
  const arrow = await page.locator('.scroll-arrow').boundingBox()
  assert(Math.abs(arrow.width-arrow.height)<.3)
  return page
}
async function reach(page,point) {
  await page.waitForFunction(point=>{
    const distance = document.querySelector('.story').offsetHeight-document.querySelector('.stage').clientHeight
    return Math.abs(scrollY-distance*point)<=2
  },point,{timeout:6500})
}
try {
  const page = await open(1366,768)
  await page.evaluate(()=>{navigator.clipboard.writeText=async text=>{window.recipeCopy=text}})
  const nav = page.locator('nav button')
  const current = page.locator('[aria-current=step]')
  console.log('Renderer:',await page.evaluate(()=>document.querySelector('canvas').getContext('webgl2') ? 'Three.js / WebGL2' : 'Canvas'))
  await page.locator('.sound').click()
  assert.equal(await page.locator('.sound').getAttribute('aria-pressed'),'true')
  await page.locator('.sound').click()
  await page.locator('.cue').click()
  await reach(page,.31)
  await page.locator('.cue').click()
  await reach(page,.54)
  assert.equal(await current.innerText(),'Miksowanie')
  await nav.nth(2).click()
  await reach(page,.993)
  assert.equal(await current.innerText(),'Smoothie')
  await nav.nth(0).click()
  await reach(page,0)
  await page.locator('.recipe-link').click()
  await page.waitForFunction(()=>document.activeElement.id==='przepis')
  assert.equal(await current.innerText(),'Smoothie')
  const plus = page.getByLabel('Zwiększ liczbę porcji')
  await plus.click()
  assert.deepEqual(await page.locator('dd').allTextContents(),['200 g','2 szt.','40 g','300 ml'])
  await page.locator('.copy').click()
  await page.waitForFunction(()=>document.querySelector('.copy span').textContent==='Skopiowano!')
  const text = await page.evaluate(()=>window.recipeCopy)
  assert(text.includes('200 g') && text.includes('2 porcje') && text.includes('do szklanek'))
  await page.emulateMedia({media:'print'})
  assert(!await page.locator('.stage').isVisible())
  assert(await page.locator('.recipe').isVisible())
  await page.emulateMedia({media:'screen'})
  await page.locator('.replay').click()
  await reach(page,0)
  console.log('OK: scroll controls, sound, replay, serving sizes, copy and print')
  await page.close()
  for (const [width,height] of [[390,844],[320,568],[844,390]]) {
    const mobile = await open(width,height,{isMobile:true,hasTouch:true,reducedMotion:'reduce'})
    for (const point of [.25,.53,.968,0]) {
      await mobile.evaluate(point=>scrollTo(0,(document.querySelector('.story').offsetHeight-innerHeight)*point),point)
      await reach(mobile,point)
      const state = point===0?'0':point<.4?'1':point<.7?'2':'4'
      await mobile.locator('.stage[data-action="'+state+'"]').waitFor({timeout:3000})
    }
    await mobile.locator('.recipe-link').tap()
    await mobile.waitForFunction(()=>document.activeElement.id==='przepis')
    await mobile.getByLabel('Zwiększ liczbę porcji').tap()
    assert.equal(await mobile.locator('output').innerText(),'2 porcje')
    await mobile.close()
    console.log('OK: reduced motion and recipe on',width,height)
  }
  assert.deepEqual(errors,[])
} finally {
  await browser.close()
  server.httpServer.close()
}
