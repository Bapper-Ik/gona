import type { ReactNode } from 'react'
import '@fontsource-variable/manrope'
import './globals.css'
import { Shell } from './Shell'
import { LanguageProvider } from './language'

export const metadata = {
  title:'Overview · Gona',
  description:'Gona is a local-first season planner for Nigerian growers comparing white maize, white cowpea, paddy rice and soya beans.'
}
export const viewport = {themeColor:'#143e33'}

// Run independently of the Next.js bundles. Retry a failed initial chunk once
// per minute, never after hydration or after the visitor has started editing.
const recoverStartup = `
(() => {
  let started = false
  const stop = () => { started = true }
  window.addEventListener('gona:mounted', stop, {once:true})
  window.addEventListener('input', stop, {once:true, capture:true})
  window.addEventListener('error', event => {
    const script = event.target
    if (started || !(script instanceof HTMLScriptElement) ||
        !script.src.startsWith(location.origin + '/_next/static/') || !navigator.onLine) return
    try {
      const key = 'gona:startup-retry'
      if (Date.now() - Number(sessionStorage.getItem(key)) < 60000) return
      sessionStorage.setItem(key, String(Date.now()))
      stop()
      location.reload()
    } catch { /* Manual recovery remains available without browser storage. */ }
  }, true)
})()`

export default function Layout({children}:{children:ReactNode}) {
  return <html lang="en"><head><script dangerouslySetInnerHTML={{__html:recoverStartup}}/></head>
    <body><LanguageProvider><Shell>{children}</Shell></LanguageProvider></body></html>
}
