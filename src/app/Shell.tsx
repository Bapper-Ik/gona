'use client'

import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { usePathname, useRouter } from 'next/navigation'
import { ChartNoAxesCombined, CircleHelp, LandPlot, LayoutDashboard, Map, Menu, Printer, SlidersHorizontal, Sparkles, Sprout, Trophy, X } from 'lucide-react'
import { validationError } from '../season'
import { useFarms } from './useFarms'

const SeasonContext = createContext<ReturnType<typeof useFarms>|null>(null)
export function useSeason() {
  const context = useContext(SeasonContext)
  if (!context) throw new Error('Season provider is missing')
  return context
}

const pages = [
  {href:'/', title:'Overview', icon:LayoutDashboard},
  {href:'/farms/', title:'My farms', icon:LandPlot},
  {href:'/planner/', title:'Season planner', icon:SlidersHorizontal},
  {href:'/recommendations/', title:'Recommendations', icon:Trophy},
  {href:'/map/', title:'Crop map', icon:Map},
  {href:'/markets/', title:'Market intelligence', icon:ChartNoAxesCombined},
  {href:'/assistant/', title:'Season assistant', icon:Sparkles}
]

export function Shell({children}:{children:ReactNode}) {
  const workspace = useFarms()
  const {plan,ready,farm,problem,drafts} = workspace
  const unsaved = Object.keys(drafts).length
  const pathname = usePathname()
  const current = pages.find(page => page.href === pathname || page.href === `${pathname}/`)
  const menu = useRef<HTMLDialogElement>(null)
  const router = useRouter()
  const help = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const navigate = () => {
      if (location.hash === '#planner') router.replace('/planner/')
      if (location.hash === '#map') router.replace('/map/')
    }
    navigate()
    window.addEventListener('hashchange',navigate)
    return () => window.removeEventListener('hashchange',navigate)
  },[router])

  const navigation = <nav aria-label="Workspace" className="flex h-full flex-col overflow-y-auto bg-forest px-4 py-6 text-white">
    <Link href="/" onClick={()=>menu.current?.close()} className="flex items-center gap-3 px-2 text-2xl font-extrabold tracking-tight"><Sprout className="size-10 rounded-xl bg-lime-leaf p-2 text-forest"/> Gona</Link>
    <p className="mx-2 mt-3 text-xs text-emerald-100/80">Season planner for growers</p>
    <div className="mt-10 mb-3 px-3 text-[10px] font-bold tracking-[.2em] text-emerald-100/65">WORKSPACE</div>
    {pages.map(({href,title,icon:Icon})=><Link key={href} href={href} onClick={()=>menu.current?.close()}
      aria-current={current?.href===href?'page':undefined}
      className="mb-1 flex items-center gap-3 rounded-xl px-3 py-3.5 text-sm font-semibold text-emerald-50 hover:bg-white/10 aria-[current=page]:bg-lime-leaf aria-[current=page]:text-forest">
      <Icon className="size-5"/>{title}
    </Link>)}
    <div className="mt-auto pt-10">
      <div className="mt-3 flex items-center gap-3 border-t border-white/15 px-3 pt-5 text-sm"></div>
      <button className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm hover:bg-white/10" onClick={()=>{menu.current?.close();help.current?.showModal()}}><CircleHelp className="size-5"/> How it works</button>
    </div>
  </nav>
  return <SeasonContext.Provider value={workspace}>
    <aside className="fixed inset-y-0 left-0 hidden w-56 lg:block print:hidden">{navigation}</aside>
    <dialog ref={menu} aria-label="Navigation" className="m-0 h-dvh max-h-none w-64 bg-forest backdrop:bg-black/40" onClick={e=>{if(e.target===menu.current) menu.current.close()}}>
      <button className="absolute top-6 right-3 p-2 text-white" aria-label="Close menu" onClick={()=>menu.current?.close()}><X/></button>
      {navigation}
    </dialog>
    <div className="lg:pl-56 print:pl-0">
    <header className="border-b bg-card print:hidden"><div className="mx-auto flex h-16 max-w-[1280px] items-center gap-2 px-4 sm:px-7">
      <Button variant="ghost" size="icon" aria-label="Open menu" className="lg:hidden" onClick={()=>menu.current?.showModal()}><Menu/></Button>
      <Link href="/" className="flex items-center gap-1 font-extrabold lg:hidden"><Sprout className="size-5"/> Gona</Link>
      <span className="hidden text-sm text-muted-foreground lg:block">Workspace</span>
      <span className="text-border">/</span><strong className="text-sm">{current?.title}</strong>
      <div className="ml-auto flex items-center gap-2">
        <Link href="/farms/" className="hidden max-w-60 truncate rounded-lg bg-accent px-3 py-2 text-sm font-bold text-primary md:block">{farm?.name || 'Personal plan'} · Switch</Link>
        <Button variant="ghost" id="help" aria-label="How it works" onClick={()=>help.current?.showModal()}><CircleHelp/><span className="hidden sm:inline">How it works</span></Button>
        {current?.href==='/planner/' && <Button variant="outline" id="print" aria-label="Print plan" disabled={!ready || !!validationError(plan)} onClick={()=>window.print()}><Printer/><span className="hidden sm:inline">Print plan</span></Button>}
      </div>
    </div></header>
    <main className="mx-auto max-w-[1280px] px-3 sm:px-7 print:px-0">
      {problem && <p role="alert" className="mt-3 rounded-lg bg-amber-100 p-3 text-amber-900">{problem}</p>}
      {unsaved>0 && <p className="mt-3 text-xs print:hidden">{unsaved===1?'One plan has':`${unsaved} plans have`} unsaved changes. Save in the planner before reloading.</p>}
      {children}
      <footer className="my-7 flex flex-wrap justify-between gap-2 text-sm text-muted-foreground print:hidden">Gona · Nigeria pilot <span>Scenarios are examples, not price forecasts.</span></footer>
    </main>
    </div>
    <dialog ref={help} className="m-auto max-h-[90dvh] w-[94vw] max-w-lg rounded-2xl bg-card p-6 text-foreground shadow-lg backdrop:bg-forest/70">
      <form method="dialog"><Button className="float-right" variant="ghost" size="icon" aria-label="Close"><X/></Button></form>
      <h2>How to read your plan</h2>
      <p>Start with your own costs and a dated buyer offer. Enter only the kilograms you expect to sell after losses, seed and home use. Weigh a bag rather than assuming its size.</p>
      <h3>Break-even offer per bag</h3>
      <p>Divide costs per hectare by saleable kg, add selling fees per kg and multiply by bag weight. Round up to the next naira. Each crop covers its own costs.</p>
      <h3>Cash margin and funding</h3>
      <p>Sales after fees minus cash costs, rounded to naira. All bills are due before sale. Exclude selling fees from your per-hectare costs to avoid double counting. This excludes unpaid labour and the value of land you own.</p>
      <h3>Historical replays</h3>
      <p>Cost replays apply 2023–24 changes in state production costs per hectare to rice and soya beans only. Prices and quantity stay fixed. Source: <a href="https://naerls.gov.ng/wp-content/uploads/2025/04/Agricultural-Performance-Survey-of-2024-Wet-Season-in-Nigeria.pdf">NAERLS 2024, chapter 10</a>.</p>
      <p>Price replays apply June-to-October changes in local wholesale prices to white maize and white cowpea net offers only. Rice and soya offers stay fixed because we lack verified comparable prices. The replay location can differ from your state reference.</p>
      <p>Source: FEWS NET, Giwa monthly <a href="https://fdw.fews.net/api/marketprice/?dataseries=15069&format=json">maize</a> and <a href="https://fdw.fews.net/api/marketprice/?dataseries=15067&format=json">cowpea</a>; other markets use monthly means calculated from <a href="https://data.humdata.org/dataset/fewsnet_staple_food_price_data_for_nigeria_weekly_282">weekly Nigerian prices (CC BY)</a>.</p>
      <h3>Season assistant</h3>
      <p>The assistant explains the numbers already in your plan using the same calculator and compiled historical data. It cannot see live prices and does not forecast prices or yields, schedule loans or give agronomic prescriptions. When you ask, your question, up to six recent messages and your current plan snapshot are sent to Amazon Bedrock; chat stays in this tab and is not saved. The public endpoint is rate-limited and capped at 300 output tokens. If Bedrock is unavailable, a local guide answers in your browser from the same plan snapshot.</p>
      <p>My farms keeps a separate plan for each profile in this browser. Save in the planner before reloading. Switching farms keeps unsaved edits until reload. Reset discards a farm’s edits or restores the personal example.</p>
    </dialog>
  </SeasonContext.Provider>
}
