const prefix = 'gona-shell-'
// Browsers can update a worker at its previous URL. Never write a new
// deployment into the currently active worker's cache.
const version = self.gonaBuild || new URL(self.location.href).searchParams.get('v')
const cacheName = prefix + version
const pages = self.gonaNavigation
  ? [...new Set(Object.keys(self.gonaNavigation).map(key=>key.split('?')[0]))]
  : ['/', '/planner/', '/expenses/', '/reports/', '/farms/', '/assistant/', '/map/', '/markets/', '/recommendations/']
const files = ['/manifest.webmanifest', '/gona-192.png', '/gona-512.png', '/icon.svg', '/report-Regular.ttf', '/report-Bold.ttf']

// Static App Router pages have distinct HTML, navigation and segment responses.
function key(path, headers) {
  if (!headers.has('rsc')) return path
  const segment = headers.get('next-router-segment-prefetch')
  return path + '?offline=' + (segment === '/_tree' ? 'tree' : segment ? 'page' : 'flight')
}

async function prepare() {
  const cache = await caches.open(cacheName)
  const assets = new Set(files)
  async function page(path, headers, type) {
    const bundled = self.gonaNavigation?.[key(path,headers)]
    const response = bundled ? new Response(bundled,{headers:{'content-type':'text/x-component'}})
      : await fetch(path, {headers, cache:'reload'})
    if (!response.ok || !response.headers.get('content-type')?.includes(type)) throw Error(path)
    const body = await response.clone().text()
    if (self.gonaBuild && type==='text/html' && !body.includes(self.gonaBuild)) {
      throw Error('Deployment changed while preparing offline pages')
    }
    for (const [url] of body.matchAll(/\/_next\/static\/[\w./-]+\.(?:css|js|woff2|svg)/g)) assets.add(url)
    // Next's prefetch uses manual redirects. Store the payload without the
    // redirect chain or request-specific _rsc URL from the installation fetch.
    const clean = new Headers(response.headers)
    clean.delete('content-encoding')
    clean.delete('content-length')
    await cache.put(key(path, headers), new Response(body,{headers:clean}))
  }
  await Promise.all(pages.map(async path=>{
    await page(path, new Headers(), 'text/html')
    await page(path, new Headers({RSC:'1'}), 'text/x-component')
    for (const segment of ['/_tree',path+'__PAGE__']) {
      await page(path, new Headers({RSC:'1','Next-Router-Prefetch':'1','Next-Router-Segment-Prefetch':segment}), 'text/x-component')
    }
  }))
  for (const path of assets) {
    if (!path.endsWith('.css')) continue
    const response = await fetch(path)
    if (!response.ok) throw Error(path)
    for (const [,file] of (await response.clone().text()).matchAll(/url\(['"]?\.\.\/media\/([\w.-]+)/g)) {
      assets.add('/_next/static/media/'+file)
    }
    await cache.put(path,response)
    assets.delete(path)
  }
  await cache.addAll([...assets])
}

self.addEventListener('install',event=>event.waitUntil(prepare()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for (const name of await caches.keys()) {
    if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name)
  }
  await self.clients.claim()
})()))

self.addEventListener('fetch',event=>{
  const request = event.request
  const {origin,pathname} = new URL(request.url)
  if (origin !== self.location.origin || request.method !== 'GET') return
  const page = pages.includes(pathname)
  if (!page && !files.includes(pathname) && !pathname.startsWith('/_next/static/')) return
  event.respondWith((async()=>{
    const cache = await caches.open(cacheName)
    if (page) {
      const cached = ()=>cache.match(key(pathname,request.headers),{ignoreVary:true})
      // Keep HTML, navigation and chunks on the same release until the
      // next complete worker activates. Never wait for a weak connection.
      if (!self.navigator.onLine || self.gonaNavigation) {
        const saved = await cached()
        if (saved) return saved
      }
      try {
        const response = await fetch(request)
        return response.ok ? response : await cached() || response
      } catch {
        return await cached() || Response.error()
      }
    }
    return await cache.match(pathname,{ignoreVary:true}) || fetch(request)
  })())
})
