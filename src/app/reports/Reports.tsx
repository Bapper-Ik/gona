'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Download, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useSeason } from '../Shell'
import { useLanguage } from '../language'
import { validationError } from '../../season'
import { localDate } from '../../expenses'
import { downloadReport } from './report'

export default function Reports() {
  const language = useLanguage()
  const {t,seasonName,feedback} = language
  const {ready,cycle,farm,drafts,key,blocked,saving,canExport} = useSeason()
  const [state,setState] = useState<'idle'|'busy'|'done'|'error'>('idle')
  const [notes,setNotes] = useState(false)
  if (!ready) return <p role="status">{t('Loading season…','Ana buɗe kaka…')}</p>
  const {plan,payments=[]} = cycle
  const name = farm?.name || t('Personal plan','Tsarina')
  const season = seasonName(cycle.label) || t('Season not set','Ba a zaɓi kaka ba')
  const problem = validationError(plan)
  const dirty = !!drafts[key]
  const busy = state==='busy'
  async function download() {
    setState('busy')
    try {
      if (!await canExport()) {
        setState('idle')
        return
      }
      await downloadReport({cycle,language,name,season,location:[farm?.locality,farm?.location].filter(Boolean).join(', '),notes,date:localDate()})
      setState('done')
    } catch {
      setState('error')
    }
  }
  return <>
    <div className="heading"><div>
      <h1>{t('Financial reports','Rahotannin kuɗi')}</h1>
      <p>{t('Download the saved plan and payments for the selected season.','Sauke tsarin da aka ajiye da bayanan biyan kuɗin kakar da aka zaɓa.')}</p>
    </div></div>
    <Card className="panel gap-5">
      <div className="rounded-xl bg-forest p-5 text-white">
        <div className="flex items-center gap-2 text-sm font-bold text-lime-leaf"><FileText/>{t('Season financial report','Rahoton kuɗin kaka')} · A4 PDF</div>
        <h2 className="mt-4 block text-2xl wrap-anywhere">{name}</h2>
        <p className="text-emerald-50">{season} · {plan.values.area} ha · {language.hausa?'Hausa':'English'}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><h2>{t('Budget and risk','Kasafi da haɗari')}</h2>
          <p>{t('Crop allocation, break-even offers, three scenarios and the highest-ranked split.','Rabon ƙasa, farashin rufe kuɗi, gwaje-gwaje uku da rabon farko a jeri.')}</p>
          <Link href="/planner/" className="text-sm font-bold text-primary underline">{t('Review plan','Duba tsari')}</Link>
        </div>
        <div><h2>{t('Expenses and payments','Kuɗaɗe da biyan kuɗi')}</h2>
          <p>{t('Planned versus actual costs, available cash and dated payment history.','Kuɗin da aka tsara da abin da aka biya, ragowar kuɗi da tarihin biyan kuɗi.')}</p>
          <Link href="/expenses/" className="text-sm font-bold text-primary underline">{t('Review payments','Duba biyan kuɗi')} ({payments.length})</Link>
        </div>
      </div>
      {payments.some(p=>p.note) && <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" disabled={busy} checked={notes} onChange={e=>{setNotes(e.target.checked);setState('idle')}}/>
        {t('Include private payment notes','Haɗa bayanan sirri na biyan kuɗi')}
      </label>}
      {(dirty||problem) && <p role="alert" className="rounded-lg bg-amber-50 p-3 text-amber-900">
        {dirty?t('Save or discard your changes before exporting.','Ajiye ko soke gyara kafin sauke rahoto.'):feedback(problem)}{' '}
        <Link href="/planner/">{t('Open planner','Buɗe shafin tsara noma')}</Link>
      </p>}
      <div className="flex flex-wrap items-center gap-4 border-t pt-4">
        <Button disabled={busy||blocked||saving||dirty||!!problem} onClick={download}><Download/>
          {busy?t('Preparing PDF…','Ana shirya PDF…'):t('Download PDF','Sauke PDF')}
        </Button>
        <p className="min-w-40 flex-1 text-xs">{t('Created on this device. The PDF contains private financial information. Share it carefully.','Ana ƙirƙirar PDF a nan. Yana ɗauke da bayanan kuɗi na sirri. A kiyaye wajen rabawa.')}</p>
      </div>
      {state==='done' && <p role="status">{t('PDF prepared. Check your downloads.','An shirya PDF. Duba fayilolin da ka sauke.')}</p>}
      {state==='error' && <p role="alert" className="text-destructive">{t('PDF creation failed. Reopen Gona online to refresh report files and try again.','An kasa shirya PDF. Sake buɗe Gona da intanet sannan a sake gwadawa.')}</p>}
    </Card>
  </>
}
