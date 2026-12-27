import { useEffect, useState } from 'react'
import Link from 'next/link'
import { X } from 'lucide-react'
import { useLanguage } from './language'

export function GettingStarted() {
  const {t} = useLanguage()
  const [visible,setVisible] = useState(false)
  useEffect(()=>{
    try {setVisible(localStorage.getItem('gona:intro')!=='done')} catch {setVisible(true)}
  },[])
  if (!visible) return null
  return <section aria-labelledby="start-title" className="rounded-xl border bg-accent p-4 print:hidden">
    <div className="flex items-center justify-between gap-2">
      <h2 id="start-title">{t('Plan your first season','Tsara kakarka ta farko')}</h2>
      <button className="p-2" aria-label={t('Dismiss introduction','Rufe gabatarwa')} onClick={()=>{
        setVisible(false)
        try {localStorage.setItem('gona:intro','done')} catch { /* session only */ }
      }}><X className="size-4"/></button>
    </div>
    <ol className="grid list-inside list-decimal gap-2 text-sm md:grid-cols-3">
      <li><Link className="font-bold underline" href="/farms/">{t('Create a farm','Ƙirƙiri gona')}</Link> {t('or use your personal plan.','ko yi amfani da tsarinka.')}</li>
      <li>{t('Choose wet or dry season and the year planting starts.','Zaɓi damina ko rani da shekarar fara shuka.')}</li>
      <li><Link className="font-bold underline" href="/planner/">{t('Replace the example figures','Sauya bayanan gwaji')}</Link> {t('and save on this device.','sannan ka ajiye a na’urarka.')}</li>
    </ol>
  </section>
}
