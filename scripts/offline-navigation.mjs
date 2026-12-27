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
writeFileSync(`${root}/sw.js`, `self.gonaNavigation = ${JSON.stringify(navigation)};\n${worker}`)
