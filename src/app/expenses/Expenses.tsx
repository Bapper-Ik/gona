'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Pencil, Plus, ReceiptText, Trash2 } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { categories } from '../../season'
import { names } from '../../model'
import { localDate, spending, validPayment, type Payment } from '../../expenses'
import { useLanguage } from '../language'
import { useSeason } from '../Shell'

const money = (n:number)=>`${n<0?'−':''}₦${Math.abs(n).toLocaleString('en-NG')}`
const difference = (paid:number,planned:number)=>(paid>planned?'+':'')+money(paid-planned)

export default function Expenses() {
  const {cycle,ready,saving,blocked,savePayments,drafts,key} = useSeason()
  const {t,term,crops} = useLanguage()
  const [entry,setEntry] = useState<Payment|null>(null)
  const [notice,setNotice] = useState<'saved'|'deleted'|''>('')
  if (!ready) return <p role="status">{t('Loading payments…','Ana buɗe bayanan biyan kuɗi…')}</p>
  const entries = cycle.payments ?? []
  const {paid,budget} = spending(cycle.plan,entries)
  const editing = entries.some(p=>p.id===entry?.id)
  const disabled = saving || blocked
  const today = localDate()
  const valid = entry && validPayment(entry) && entry.date<=today
  const allocated = budget?.rows.filter(r=>r.area).map(r=>r.crop) ?? []
  const options = [...allocated,...names.filter(c=>!allocated.includes(c))]
  const over = budget && budget.variance>0

  function start(payment?:Payment) {
    setNotice('')
    setEntry(payment ?? {id:crypto.randomUUID(),date:today,crop:options[0],category:categories[0],amount:0,note:''})
  }
  async function record() {
    if (!entry || !valid || disabled) return
    const next = editing ? entries.map(p=>p.id===entry.id?entry:p) : [entry,...entries]
    if (await savePayments(next)) {
      setEntry(null)
      setNotice('saved')
    }
  }
  async function remove(payment:Payment) {
    if (!confirm(t(`Delete the ${money(payment.amount)} payment for ${term(payment.category)}?`,
      `A goge biyan ${money(payment.amount)} na ${term(payment.category)}?`))) return
    if (await savePayments(entries.filter(p=>p.id!==payment.id))) setNotice('deleted')
  }

  return <>
    <div className="heading">
      <div><h1>{term('Expenses')}</h1>
        <p>{t('Compare payments to the last saved plan for this season.','Kwatanta abin da aka biya da tsarin da aka ajiye na wannan kaka.')}</p>
      </div>
      <Button className="print:hidden" disabled={disabled || !!entry} onClick={()=>start()}><Plus/>{t('Add payment','Ƙara biyan kuɗi')}</Button>
    </div>
    {drafts[key] && <p className="mb-3 rounded-lg bg-amber-50 p-3 text-amber-900">
      {t('Unsaved edits are excluded.','Ba a haɗa gyaran da ba a ajiye ba.')} <Link href="/planner/">{t('Review the draft','Duba gyara')}</Link>
    </p>}
    {notice && <p role="status" className="mb-3 font-bold text-primary">{notice==='saved'?t('Payment saved on this device.','An ajiye biyan kuɗi a na’urarka.'):t('Payment deleted.','An goge biyan kuɗi.')}</p>}
    {entry && <Card className="panel mb-4 print:hidden">
      <h2>{editing?t('Edit payment','Gyara biyan kuɗi'):t('New payment','Sabon biyan kuɗi')}</h2>
      <p>{t('Enter the full amount paid, not the cost per hectare. Split shared bills between crops. Exclude selling fees already deducted from sales.',
        'Rubuta jimillar abin da aka biya, ba kuɗin hekta ɗaya ba. Raba kuɗin da aka kashe tare tsakanin amfanin gona. Kada a sake haɗa kuɗin da aka cire daga sayarwa.')}</p>
      <form className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 [&_input]:mt-1.5 [&_input]:h-10" onSubmit={e=>{e.preventDefault();void record()}}>
        <label>{t('Amount paid (₦)','Adadin da aka biya (₦)')}
          <Input autoFocus required type="number" inputMode="numeric" min={1} max={1e9} step={1} placeholder="₦0"
            value={entry.amount||''} onChange={e=>setEntry({...entry,amount:e.target.valueAsNumber})}/>
        </label>
        <label>{t('Payment date','Ranar biya')}
          <Input type="date" required min="1900-01-01" max={today} value={entry.date} onChange={e=>setEntry({...entry,date:e.target.value})}/>
        </label>
        <label>{t('Crop','Amfanin gona')}
          <select value={entry.crop} onChange={e=>setEntry({...entry,crop:e.target.value as Payment['crop']})}>
            {options.map(c=><option key={c} value={c}>{crops[c]}{!allocated.includes(c)?t(' · outside plan',' · ba a tsara ba'):''}</option>)}
          </select>
        </label>
        <label>{t('Category','Nau’in kuɗi')}
          <select value={entry.category} onChange={e=>setEntry({...entry,category:e.target.value as Payment['category']})}>
            {categories.map(c=><option key={c} value={c}>{term(c)}</option>)}
          </select>
        </label>
        <label className="sm:col-span-2">{t('Note (optional)','Ƙarin bayani (zaɓi)')}
          <Input maxLength={120} value={entry.note} onChange={e=>setEntry({...entry,note:e.target.value})}/>
        </label>
        <div className="flex flex-wrap items-end justify-end gap-2 sm:col-span-2">
          <Button type="button" disabled={saving} variant="outline" onClick={()=>setEntry(null)}>{t('Cancel','Soke')}</Button>
          <Button disabled={!valid||disabled}>{t('Save payment','Ajiye biyan kuɗi')}</Button>
        </div>
      </form>
    </Card>}
    <div className="grid grid-cols-1 gap-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="panel bg-forest text-white">
          <span className="text-sm text-lime-leaf">{t('Paid to date','An biya zuwa yau')}</span>
          <strong className="mt-2 text-2xl wrap-anywhere">{money(paid)}</strong>
          {!!budget?.planned && <>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/20">
              <div className={`h-full ${over?'bg-gold':'bg-lime-leaf'}`} style={{width:`${Math.min(100,paid/budget.planned*100)}%`}}/>
            </div>
            <span className="mt-2 text-xs">{(100*paid/budget.planned).toFixed(1)}% {t('of planned costs','na kuɗin da aka tsara')}</span>
          </>}
        </Card>
        {budget && <>
          <Card className="panel">
            <span className="text-sm">{over?t('Over planned costs','Ya wuce tsari'):t('Planned costs left','Sauran kuɗin da aka tsara')}</span>
            <strong className={`mt-2 text-2xl wrap-anywhere ${over?'text-destructive':''}`}>{money(Math.abs(budget.variance))}</strong>
            <p>{t('Planned','An tsara')}: {money(budget.planned)}</p>
          </Card>
          <Card className="panel">
            <span className="text-sm">{budget.cashLeft<0?t('Cash shortfall','Gibin kuɗi'):t('Cash remaining','Kuɗin da suka rage')}</span>
            <strong className={`mt-2 text-2xl wrap-anywhere ${budget.cashLeft<0?'text-destructive':''}`}>{money(Math.abs(budget.cashLeft))}</strong>
            <p>{t('After reserve and payments','Bayan ware kuɗi da biya')}</p>
          </Card>
        </>}
      </div>
      <Card className="panel">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2>{t('Planned vs actual','Tsari da abin da aka biya')}</h2>
          <Link className="text-sm font-bold text-primary underline" href="/planner/">{t('Review budget','Duba kasafi')}</Link>
        </div>
        {!budget?<p>{t('Correct and save the plan to compare costs.','Gyara tsarin sannan ka ajiye don kwatanta kuɗi.')}</p>:<>
          <p>{t('Variance is paid minus planned. A negative figure means less spent so far, not final savings. Payments do not change projected margins.',
            'Bambanci shi ne kuɗin da aka biya a cire abin da aka tsara. Alamar ragi tana nuna an kashe ƙasa da tsari zuwa yanzu. Biyan kuɗi ba ya sauya ƙiyasin ragowa.')}</p>
          <div className="mt-4 overflow-x-auto" role="region" aria-label={t('Budget comparison','Kwatanta kasafi')} tabIndex={0}>
            <table className="w-full text-right text-xs sm:text-sm [&_th]:py-2 [&_td]:p-2 [&_th]:px-2 [&_th:first-child]:text-left">
              <thead><tr className="bg-muted"><th>{t('Crop / category','Shuka / nau’i')}</th><th>{t('Planned','An tsara')}</th><th>{t('Paid','An biya')}</th><th>{t('Variance','Bambanci')}</th></tr></thead>
              {budget.rows.map(row=><tbody key={row.crop}>
                <tr className="border-t font-bold">
                  <th scope="row">{crops[row.crop]} · {+row.area.toFixed(4)} ha</th>
                  <td>{money(row.planned)}</td><td>{money(row.actual)}</td>
                  <td className={row.actual>row.planned?'text-destructive':''}>{difference(row.actual,row.planned)}</td>
                </tr>
                {row.lines.map(line=><tr key={line.category} className="text-muted-foreground">
                  <th scope="row" className="font-normal">{term(line.category)}</th>
                  <td>{line.planned===null?'—':money(line.planned)}</td><td>{money(line.actual)}</td>
                  <td className={line.planned!==null && line.actual>line.planned?'text-destructive':''}>{line.planned===null?'—':difference(line.actual,line.planned)}</td>
                </tr>)}
              </tbody>)}
              <tfoot><tr className="border-t bg-accent font-bold">
                <th scope="row">{t('Total','Jimilla')}</th><td>{money(budget.planned)}</td><td>{money(paid)}</td>
                <td className={over?'text-destructive':''}>{difference(paid,budget.planned)}</td>
              </tr></tfoot>
            </table>
          </div>
          <p className="hint">{t('A dash means the saved crop budget has no category breakdown. Itemise costs in the planner for a detailed comparison.',
            'Alamar dogon layi tana nuna babu rabe-raben kasafi. Jera kuɗaɗe a shafin tsara noma don kwatanta su.')}</p>
        </>}
      </Card>
      <Card className="panel">
        <h2><ReceiptText/>{t('Payment history','Tarihin biyan kuɗi')} ({entries.length})</h2>
        {!entries.length && <p>{t('No payments recorded for this season. Add the first bill when you pay it.','Ba a rubuta biyan kuɗi na wannan kaka ba. Ƙara na farko idan ka biya.')}</p>}
        {[...entries].sort((a,b)=>b.date.localeCompare(a.date)).map(p=><div key={p.id} className="mt-3 flex flex-wrap items-center gap-3 border-t pt-3">
          <div className="min-w-0 flex-1 basis-44 wrap-anywhere">
            <b>{term(p.category)} · {crops[p.crop]}</b>
            <p>{p.date}{p.note && ` · ${p.note}`}</p>
          </div>
          <strong className="wrap-anywhere">{money(p.amount)}</strong>
          <div className="flex print:hidden">
            <Button size="icon" variant="ghost" disabled={disabled||!!entry} aria-label={`${t('Edit payment','Gyara biyan kuɗi')} ${money(p.amount)}`}
              onClick={()=>{start(p);window.scrollTo(0,0)}}><Pencil/></Button>
            <Button size="icon" variant="ghost" disabled={disabled||!!entry} aria-label={`${t('Delete payment','Goge biyan kuɗi')} ${money(p.amount)}`} onClick={()=>remove(p)}><Trash2/></Button>
          </div>
        </div>)}
      </Card>
    </div>
  </>
}
