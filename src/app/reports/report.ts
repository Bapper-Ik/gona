import type { useLanguage } from '../language'
import type { Cycle } from '../../farms'
import { compare, type Factors } from '../../model'
import { comparison, otherStress, type Stress } from '../../season'
import { spending } from '../../expenses'
import { rankPlans } from '../../recommend'
import { documentLayout } from './document'

type Report = {
  cycle:Cycle
  language:ReturnType<typeof useLanguage>
  name:string
  season:string
  location:string
  date:string
  notes:boolean
}

const number = (n:number)=>n.toLocaleString('en-NG',{maximumFractionDigits:4})
const money = (n:number)=>`${n<0?'-':''}₦${number(Math.abs(n))}`
const diff = (n:number)=>`${n>0?'+':''}${money(n)}`
const pct = (n:number)=>`${n>0?'+':''}${number(n)}%`

export async function downloadReport({cycle,language,name,season,location,date,notes}:Report) {
  const {t,term,crops,hausa} = language
  const {plan,payments=[]} = cycle
  const {values:v,active,selected} = plan
  const {budget,paid} = spending(plan,payments)
  if (!budget) throw Error('Invalid plan')
  const result = compare(v,plan.scenario,active)
  const {rows,factors} = comparison(plan,result)
  const [base] = rows
  const best = rankPlans(result.plans)[0]
  const title = t('Season financial report','Rahoton kuɗin kaka')
  const pdf = await documentLayout(`${name} · ${title}`,date,
    `Gona   /   ${season}   /   ${t('Private financial information','Bayanan kuɗi na sirri')}   /   NGN`,hausa?'ha':'en')
  const crop = t('Crop','Shuka')
  const gap = t('Funding gap','Gibin kuɗi')
  const margin = t('Cash margin','Ragowar kuɗi')
  const costs = t('Costs','Kuɗin noma')
  const tests = [t('Base','Na farko'),t('Current test','Gwajin yanzu'),t('Alternative','Na biyu')]
  const identity = [name,location,season].filter(Boolean).join('  ·  ')
  pdf.start(title)
  pdf.paragraph(name,'title')
  pdf.paragraph([location,season,`${number(v.area)} ha`,t('Saved plan','Tsarin da aka ajiye')].filter(Boolean).join('   /   '))
  pdf.metrics([
    [t('Usable budget','Kasafin gona'),money(v.cash-v.reserve)],
    [t('Base cash margin','Ragowar farko'),money(base.margin),base.margin<0],
    [t('Largest funding gap','Gibi mafi girma'),money(Math.max(...rows.map(r=>r.gap))),rows.some(r=>r.gap>0)]
  ])
  pdf.paragraph(`${t('Available cash','Kuɗin da ake da su')}: ${money(v.cash)}    /    ${t('Protected reserve','Kuɗin da aka ware')}: ${money(v.reserve)}`)
  pdf.heading(t('01   Land allocation and buyer offers','01   Rabon ƙasa da farashin mai saye'))
  pdf.table([crop,'ha',t('Cost / ha','Kuɗi / ha'),t('Saleable kg / ha','Kg na sayarwa / ha'),t('Bag kg','Kg / buhu'),t('Fee / kg','Caji / kg'),t('Offer / bag','Farashi / buhu'),t('Break-even / bag','Rufe kuɗi / buhu')],
    [88,40,70,60,43,51,74,80],result.crops.map(({name:c,cost,breakEven})=>{
      const offer=v[`${c}Quote`]
      return {cells:[crops[c],number(result.plans[selected].land[c]??0),money(cost),number(v[`${c}Kg`]),number(v[`${c}Bag`]),money(v[`${c}Fee`]),money(offer),breakEven===null?'—':money(breakEven)],
        warning:breakEven!==null && offer<breakEven?[6]:[]}
    }))
  pdf.paragraph(t('Break-even is the minimum gross offer per bag that covers each crop’s costs and selling fees. A dash means no saleable harvest.',
    'Farashin rufe kuɗi shi ne mafi ƙarancin farashin buhu da zai biya kuɗin noma da caji. Alamar layi tana nuna babu abin sayarwa.'))
  pdf.heading(t('02   Scenario comparison','02   Kwatanta gwaje-gwaje'))
  pdf.table([t('Scenario','Yanayi'),t('Net sales','Kuɗin sayarwa'),costs,margin,t('vs base','Bambanci'),gap],
    [90,86,84,86,86,82],rows.map((r,i)=>({
      cells:[tests[i],money(r.sales),money(r.cost),money(r.margin),diff(r.delta),money(r.gap)],
      strong:i===0,warning:[...(r.margin<0?[3]:[]),...(r.gap?[5]:[])]
    })))
  function describe(f:Factors|null,s:Omit<Stress,'scenario'>) {
    if (!f) return `${t('Net price','Farashi')} ${pct(s.price)}  /  ${t('Saleable harvest','Girbin sayarwa')} ${pct(s.harvest)}  /  ${costs} ${pct(s.expenses)}`
    const source=f.kind==='price'?t('FEWS NET net prices','Farashin FEWS NET'):t('NAERLS costs','Kuɗin NAERLS')
    const changes=active.map(c=>{
      const factor=f.changes[c]
      return `${crops[c]} ${factor===undefined?t('fixed','babu canji'):pct(Math.round((factor-1)*1000)/10)}`
    })
    return `${source} · ${term(f.label)}: ${changes.join(', ')}`
  }
  pdf.paragraph(`${tests[1]}: ${describe(result.factors,v)}`)
  pdf.paragraph(`${tests[2]}: ${describe(factors,otherStress(plan))}`)
  pdf.paragraph(t('Each test uses the same plots and reserve. Net sales deduct selling fees. Margin assumes all production costs can be paid before sale. The gap is the extra cash needed to do so.',
    'An yi amfani da filaye da kuɗin da aka ware iri ɗaya. An cire cajin sayarwa. An ɗauka za a biya duk kuɗin noma kafin sayarwa. Gibi shi ne ƙarin kuɗin da ake buƙata.'))
  pdf.heading(t('03   Highest-ranked allocation','03   Rabon ƙasa na farko a jeri'))
  pdf.paragraph(active.filter(c=>best.plan.land[c]).map(c=>`${crops[c]}  ${number(best.plan.land[c]!)} ha`).join('    /    '),'highlight')
  pdf.paragraph(best.verdict==='unaffordable'?
    t(`No split fits both base and current budgets. This one has the smallest shortfall (${money(best.gap)}). Review planted area and costs.`,
      `Babu rabon da kuɗi suka isa a kasafin farko da na yanzu. Wannan ne mafi ƙarancin gibi (${money(best.gap)}). Duba filin shuka da kuɗin noma.`):
    best.verdict==='affordable-loss'?
      t(`All affordable splits lose money under the current test. This split has the smallest loss (${money(-best.plan.stressed)}).`,
        `Duk rabon da kuɗi suka isa ya nuna asara a gwajin yanzu. Wannan ne mafi ƙarancin asara (${money(-best.plan.stressed)}).`):
      t(`Highest current-test margin (${money(best.plan.stressed)}) among splits affordable in both the base and current test. The alternative does not affect this ranking.`,
        `Ragowa mafi yawa a gwajin yanzu (${money(best.plan.stressed)}) cikin rabon da kuɗi suka isa a kasafin farko da na yanzu. Gwaji na biyu bai shafi jeri ba.`))
  pdf.paragraph(t('Planning estimates only. Inputs may include fictional examples. Verify costs, saleable weights and buyer offers locally. These figures are not price forecasts or audited earnings.',
    'Ƙiyasin tsari kawai. Ana iya samun bayanan misali. Tabbatar da kuɗi, nauyi da farashin mai saye. Ba hasashen farashi ko tabbatacciyar riba ba ne.'))

  pdf.start(t('Expenses and payments','Kuɗaɗe da biyan kuɗi'))
  pdf.paragraph(identity,'highlight')
  const planned=t('Planned','An tsara')
  const actual=t('Paid','An biya')
  const variance=t('Variance','Bambanci')
  const category=t('Category','Nau’i')
  pdf.metrics([
    [t('Paid to date','An biya zuwa yau'),money(paid)],
    [variance,diff(budget.variance),budget.variance>0],
    [t('Cash remaining','Ragowar kuɗi'),money(budget.cashLeft),budget.cashLeft<0]
  ])
  pdf.paragraph(t('Remaining cash is available cash less reserve and recorded payments. Variance is paid minus planned. Negative variance means less spent so far, not final savings. Payments are not added to projected costs.',
    'Ragowar kuɗi shi ne bayan cire kuɗin da aka ware da abin da aka biya. Bambanci shi ne an biya a cire an tsara. Ragi ba yana nufin an samu riba ba. Ba a sake haɗa abin da aka biya da kasafi ba.'))
  pdf.heading(t('04   Planned versus actual costs','04   Kasafi da kuɗin da aka biya'))
  function expense(label:string,cost:number|null,amount:number,strong=false) {
    return {cells:[label,cost===null?'—':money(cost),money(amount),cost===null?'—':diff(amount-cost)],strong,warning:cost!==null&&amount>cost?[3]:[]}
  }
  pdf.table([`${crop} / ${category}`,planned,actual,variance],[190,108,108,108],[
    ...budget.rows.flatMap(r=>[
      expense(`${crops[r.crop]} · ${number(r.area)} ha`,r.planned,r.actual,true),
      ...r.lines.map(line=>expense(term(line.category),line.planned,line.actual))
    ]),
    expense(t('Season total','Jimillar kaka'),budget.planned,paid,true)
  ])
  pdf.paragraph(t('Category lines are included in the crop totals. A dash means the saved crop budget has no itemised breakdown.',
    'An haɗa rabe-raben kuɗi a jimillar kowace shuka. Alamar layi tana nuna babu jerin kuɗaɗe a kasafin shukar.'))
  pdf.heading(`${t('05   Payment history','05   Tarihin biyan kuɗi')} (${payments.length})`)
  if (!payments.length) pdf.paragraph(t('No payments recorded for this season.','Ba a rubuta biyan kuɗi na wannan kaka ba.'))
  else {
    const headers=[t('Date','Rana'),crop,category,...(notes?[t('Note','Bayani')]:[]),actual]
    pdf.table(headers,notes?[70,88,95,175,90]:[88,140,150,140],
      [...payments].sort((a,b)=>b.date.localeCompare(a.date)).map(p=>({
        cells:[p.date,crops[p.crop],term(p.category),...(notes?[p.note]:[]),money(p.amount)]
      })),notes?[0,1,2,3]:[0,1,2])
  }
  const bytes = await pdf.finish()
  const link = document.createElement('a')
  link.href=URL.createObjectURL(new Blob([new Uint8Array(bytes)],{type:'application/pdf'}))
  link.download=`Gona-${name.replace(/[^\p{L}\p{N}]+/gu,'-')}-${season.replaceAll(' ','-')}-${date}-${hausa?'ha':'en'}.pdf`
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
