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

export default function Layout({children}:{children:ReactNode}) {
  return <html lang="en"><body><LanguageProvider><Shell>{children}</Shell></LanguageProvider></body></html>
}
