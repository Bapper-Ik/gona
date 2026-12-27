import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { useLanguage } from '../language'
import { useSeason } from '../Shell'
import { summarizePlan } from '../../assistant-core'

const money = (n:number)=>`${n<0?'−':''}₦${Math.abs(n).toLocaleString('en-NG')}`
const margin = (n:number)=>n<0?`asara ${money(-n)}`:n>0?`rarar kuɗi ${money(n)}`:'an rufe kuɗin noma daidai'

export function HausaGuide() {
  const {plan,ready,farm,cycle} = useSeason()
  const {crops,feedback,seasonName} = useLanguage()
  if (!ready) return <p role="status">Ana buɗe kakarka…</p>
  const report = summarizePlan(plan)
  const row = report.selectedRow
  return <>
    <div className="heading">
      <div className="min-w-0 wrap-anywhere"><h1>Mai taimakon noma</h1>
        <p>{[farm?.name||'Tsarina',seasonName(cycle.label)].filter(Boolean).join(' · ')}</p>
      </div>
      <Link className="font-bold text-primary underline" href="/planner/">Duba tsari</Link>
    </div>
    <Card className="panel gap-4">
      <h2>Jagorar Hausa</h2>
      <p>Zaɓi tambaya don ganin bayanin lissafin tsarinka. Ana yin lissafi a na’urarka ba tare da aika bayananka ba. Ba hasashen farashi ko girbi ba ne.</p>
      {!row?<p role="alert">{feedback(report.problem)}</p>:<>
        <p className="rounded-xl bg-secondary p-4">Kuɗin da ake da su: <b>{money(report.cash)}</b>. Bayan ware {money(report.reserve)}, kasafin gona shi ne <b>{money(report.budget)}</b>.</p>
        <details open>
          <summary className="cursor-pointer font-bold">Kuɗina sun isa kafin sayarwa?</summary>
          <p className="mt-2">Kuɗin noma na farko: {money(row.cost)}. Bayan canji: {money(row.stressedCost)}. {row.gap>0?`Ana buƙatar ƙarin ${money(row.gap)} don kuɗi su isa a kowane yanayi.`:'Kuɗi sun isa a kasafin biyu.'}</p>
        </details>
        <details className="border-t pt-4">
          <summary className="cursor-pointer font-bold">A nawa zan sayar da buhu don in rufe kuɗin noma?</summary>
          <p className="my-2">Mafi ƙarancin farashin buhu bayan la’akari da kuɗin sayarwa:</p>
          <ul>{report.crops.map(c=><li key={c.crop}>{crops[c.crop]} ({c.bag} kg): <b>{c.breakEven===null?'Babu abin sayarwa':money(c.breakEven)}</b></li>)}</ul>
        </details>
        <details className="border-t pt-4">
          <summary className="cursor-pointer font-bold">Me zai rage bayan sayarwa?</summary>
          <p className="mt-2">An cire kuɗin sayarwa da kuɗin noma. A tsarin farko: {margin(row.margin)}. Bayan canji: {margin(row.stressed)}. An ɗauka za a iya biyan duk kuɗin noma kafin sayarwa.</p>
        </details>
        <details className="border-t pt-4">
          <summary className="cursor-pointer font-bold">Wane rabon ƙasa kuɗina za su iya ɗauka?</summary>
          <p className="mt-2">Kuɗi sun isa ga rabo {report.affordableCount} cikin {report.rows.length} a kasafin biyu. Ko da kuɗi sun isa, ana iya yin asara.</p>
          <Link className="font-bold text-primary underline" href="/recommendations/">Kwatanta rabon ƙasa</Link>
        </details>
      </>}
    </Card>
  </>
}
