import type { ReactNode } from 'react'
import '@fontsource-variable/manrope'
import './globals.css'
import { Shell } from './Shell'

export const metadata = {title:'Overview · ATN'}
export const viewport = {themeColor:'#143e33'}

export default function Layout({children}:{children:ReactNode}) {
  return <html lang="en"><body><Shell>{children}</Shell></body></html>
}
