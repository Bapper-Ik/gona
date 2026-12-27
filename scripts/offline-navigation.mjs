import { readFileSync, writeFileSync } from 'node:fs'

// Amplify's static routes return HTML even for RSC requests. Bundle only
// prerendered public navigation data, from the same build as the worker.
const root = '.amplify/static'
const worker = readFileSync('public/sw.js','utf8')
const routes = JSON.parse(readFileSync('src/offline-pages.json','utf8'))
const navigation = {}
for (const path of routes) {
  const name = path.slice(1,-1) || 'index'
  const files = {
    flight:`${name}.rsc.html`,
    tree:`${name}.segments/_tree.segment.rsc.html`,
    page:`${name}.segments${path}__PAGE__.segment.rsc.html`,
  }
  for (const [kind,file] of Object.entries(files)) {
    const body = readFileSync(`${root}/${file}`,'utf8')
    if (!body || body.trimStart().startsWith('<')) throw Error(`Invalid navigation payload: ${file}`)
    navigation[`${path}?offline=${kind}`] = body
  }
}
const build = readFileSync('.next/BUILD_ID','utf8').trim()
for (const route of routes) {
  const html = readFileSync(`${root}/${route.slice(1,-1)||'index'}.html`,'utf8')
  if (!html.includes(build)) throw Error(`Missing build identifier for ${route}`)
  if (route==='/' && !['Season overview','Example farm','₦291,250','₦120,000'].every(s=>html.includes(s))) {
    throw Error('The public overview must be readable before hydration')
  }
}
writeFileSync(`${root}/sw.js`, `self.gonaBuild = ${JSON.stringify(build)};\nself.gonaNavigation = ${JSON.stringify(navigation)};\n${worker}`)
