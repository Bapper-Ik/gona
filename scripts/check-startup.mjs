import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { chromium } from 'playwright-core'

// Exercise the actual Amplify artifacts including the bundled worker. Like
// production, the static host returns HTML even for Next.js router requests.
const types = {'.css':'text/css','.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json'}
const server = createServer(async (req,res)=>{
  const path = new URL(req.url,'http://localhost').pathname
  const file = path==='/'?'/index.html':path.replace(/\/$/,'.html')
  try {
    const body = await readFile(`.amplify/static${file}`)
    res.writeHead(200,{'content-type':types[extname(file)] || 'application/octet-stream'}).end(body)
  } catch { res.writeHead(404).end() }
})
const browser = await chromium.launch({channel:'chrome'})
try {
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const baseURL = process.env.GONA_URL || `http://127.0.0.1:${server.address().port}`
  async function open(options={}) {
    const context = await browser.newContext({baseURL,...options})
    const page = await context.newPage()
    page.setDefaultTimeout(16000)
    return page
  }
  const staticPage = await open({javaScriptEnabled:false})
  await staticPage.goto('/')
  for (const value of ['Example farm','₦291,250','₦120,000']) {
    await staticPage.getByText(value).first().waitFor()
  }
  console.log('Overview readable without JavaScript')

  for (const persistent of [false,true]) {
    const page = await open({serviceWorkers:'block'})
    let visits = 0
    let failed = false
    page.on('request',req=>{if(req.isNavigationRequest()) visits++})
    await page.route('**/_next/static/chunks/*.js',route=>{
      if (persistent || !failed) {
        failed = true
        return route.fulfill({status:500,body:'Unavailable'})
      }
      return route.continue()
    })
    await page.goto('/',{waitUntil:'commit'})
    await page.getByText(persistent?'Try again':'Set season',{exact:true}).waitFor()
    assert.equal(visits,2)
    await page.getByText('₦291,250',{exact:true}).first().waitFor()
    console.log(persistent?'Persistent failure: readable example and manual retry':'Temporary failure: recovered in one retry')
  }

  const page = await open()
  await page.goto('/')
  await page.getByText('Ready offline',{exact:true}).waitFor()
  await page.context().setOffline(true)
  await page.reload()
  await page.getByRole('link',{name:'Edit plan'}).click()
  await page.fill('[name=cash]','930000')
  await page.getByRole('button',{name:'Save on device'}).click()
  await page.getByText('Plan saved in this browser.').waitFor()
  const stalled = await page.context().newPage()
  await stalled.addInitScript(()=>{indexedDB.open=()=>({})})
  await stalled.goto('/')
  await stalled.getByText('Reload saved farms').waitFor({timeout:13000})
  await stalled.getByText('Example farm',{exact:false}).first().waitFor()
  await stalled.close()
  await page.goto('/')
  await page.getByText('₦930,000',{exact:true}).first().waitFor()
  console.log('Offline navigation, stalled storage recovery and saved budget preserved')
} finally {
  await browser.close()
  server.close()
}
