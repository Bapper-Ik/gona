'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { markets } from '../../model'
import { selectCrops } from '../../season'
import { useSeason } from '../Shell'

export default function MarketHistory() {
  const {plan,setPlan,ready} = useSeason()
  const router = useRouter()
  const [market,setMarket] = useState('Giwa')
  const years = Object.keys(markets[market]).reverse()
  const compatible = plan.active.some(c=>c==='maize'||c==='cowpea')
  function replay(year:string) {
    const draft = compatible ? plan : selectCrops(plan,['maize','cowpea'])
    setPlan({...draft,scenario:market==='Giwa'?year:`${market}:${year}`})
    router.push('/planner/#scenario')
  }
  return <>
    <div className="heading">
      <div><h1>Market history</h1><p>June to October change in local wholesale prices, by year.</p></div>
      <label>Market<select value={market} onChange={e=>setMarket(e.target.value)}>
        {Object.keys(markets).sort().map(name=><option key={name}>{name}</option>)}
      </select></label>
    </div>
    <Card className="panel">
      <h2>{market} · {years.length} seasons</h2>
      <p>Replay a year to apply its price movements to your net offers. These are historical changes, not current buyer quotes.</p>
      <p className="my-4 rounded-lg bg-accent p-3 text-sm text-foreground">{compatible?
        'Only selected maize and cowpea offers change. Costs and saleable weights stay fixed.':
        'Replay opens a maize and cowpea plan using your existing inputs. Your saved plan stays on this device until you save again.'}</p>
      <Table className="text-xs sm:text-sm [&_th]:whitespace-normal [&_th]:px-1 [&_td]:px-1">
        <TableHeader><TableRow><TableHead>Year</TableHead><TableHead>White maize</TableHead><TableHead>White cowpea</TableHead><TableHead><span className="sr-only">Simulation</span></TableHead></TableRow></TableHeader>
        <TableBody>{years.map(year=><TableRow key={year}>
          <TableCell className="font-bold">{year}</TableCell>
          {markets[market][year].map((ratio,i)=><TableCell key={i} className={ratio<1?'text-destructive':'text-primary'}>
            {ratio>1?'+':''}{((ratio-1)*100).toFixed(1)}%
          </TableCell>)}
          <TableCell className="text-right"><Button disabled={!ready} size="sm" variant="secondary" onClick={()=>replay(year)} aria-label={`Replay ${market} ${year}`}>Replay <ArrowRight className="max-sm:hidden"/></Button></TableCell>
        </TableRow>)}</TableBody>
      </Table>
      <p className="hint">Source: FEWS NET. {market==='Giwa'? 'Giwa uses monthly prices.' : 'Monthly averages use at least three weekly observations per crop and month.'} Only years with both crops in both months are shown. See How it works for sources.</p>
    </Card>
  </>
}
