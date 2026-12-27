'use client'

import { useLanguage } from './language'
import { createContext, Fragment, useContext, useEffect, useRef, type ReactNode } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { usePathname, useRouter } from 'next/navigation'
import { ChartNoAxesCombined, CircleHelp, FileText, LandPlot, LayoutDashboard, Map, Menu, Printer, ReceiptText, SlidersHorizontal, Sparkles, Sprout, Trophy, X } from 'lucide-react'
import { validationError } from '../season'
import { useFarms } from './useFarms'
import { SeasonSwitcher } from './SeasonSwitcher'
import { OfflineStatus } from './OfflineStatus'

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
  {href:'/expenses/', title:'Expenses', icon:ReceiptText},
  {href:'/reports/', title:'Reports', icon:FileText},
  {href:'/recommendations/', title:'Recommendations', icon:Trophy},
  {href:'/map/', title:'Crop map', icon:Map},
  {href:'/markets/', title:'Market intelligence', icon:ChartNoAxesCombined},
  {href:'/assistant/', title:'Season assistant', icon:Sparkles}
]

export function Shell({children}:{children:ReactNode}) {
  const {t,hausa,toggle,term} = useLanguage()
  const workspace = useFarms()
  const {plan,ready,farm,problem,drafts} = workspace
  const unsaved = Object.keys(drafts).length
  const pathname = usePathname()
  const current = pages.find(page => page.href === pathname || page.href === `${pathname}/`)
  const menu = useRef<HTMLDialogElement>(null)
  const router = useRouter()
  const help = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    window.dispatchEvent(new Event('gona:mounted'))
    const navigate = () => {
      if (location.hash === '#planner') router.replace('/planner/')
      if (location.hash === '#map') router.replace('/map/')
    }
    navigate()
    window.addEventListener('hashchange',navigate)
    return () => window.removeEventListener('hashchange',navigate)
  },[router])

  const navigation = <nav aria-label={t("Workspace","Wurin aiki")} className="flex h-full flex-col overflow-y-auto bg-forest px-4 py-6 text-white">
    <Link href="/" onClick={()=>menu.current?.close()} className="flex items-center gap-3 px-2 text-2xl font-extrabold tracking-tight"><Sprout className="size-10 rounded-xl bg-lime-leaf p-2 text-forest"/> Gona</Link>
    <p className="mx-2 mt-3 text-xs text-emerald-100/80">{t("Season planner for growers","Tsarin noma na manoma")}</p>
    <div className="mt-10 mb-3 px-3 text-[10px] font-bold tracking-[.2em] text-emerald-100/65">{t("WORKSPACE","WURIN AIKI")}</div>
    {pages.map(({href,title,icon:Icon})=><Link key={href} href={href} onClick={()=>menu.current?.close()}
      aria-current={current?.href===href?'page':undefined}
      className="mb-1 flex items-center gap-3 rounded-xl px-3 py-3.5 text-sm font-semibold text-emerald-50 hover:bg-white/10 aria-[current=page]:bg-lime-leaf aria-[current=page]:text-forest">
      <Icon className="size-5"/>{term(title)}
    </Link>)}
    <div className="mt-auto pt-10">
      <div className="mt-3 flex items-center gap-3 border-t border-white/15 px-3 pt-5 text-sm"></div>
      <button className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm hover:bg-white/10" onClick={()=>{menu.current?.close();help.current?.showModal()}}><CircleHelp className="size-5"/> {t("How it works","Yadda ake amfani")}</button>
    </div>
  </nav>
  return <SeasonContext.Provider value={workspace}>
    <aside className="fixed inset-y-0 left-0 hidden w-56 lg:block print:hidden">{navigation}</aside>
    <dialog ref={menu} aria-label={t("Navigation","Zaɓuɓɓuka")} className="m-0 h-dvh max-h-none w-64 bg-forest backdrop:bg-black/40" onClick={e=>{if(e.target===menu.current) menu.current.close()}}>
      <button className="absolute top-6 right-3 p-2 text-white" aria-label={t("Close menu","Rufe jerin zaɓuɓɓuka")} onClick={()=>menu.current?.close()}><X/></button>
      {navigation}
    </dialog>
    <div className="lg:pl-56 print:pl-0">
    <header className="border-b bg-card print:hidden"><div className="mx-auto flex h-16 max-w-[1280px] items-center gap-2 px-4 sm:px-7">
      <Button variant="ghost" size="icon" aria-label={t("Open menu","Buɗe jerin zaɓuɓɓuka")} className="lg:hidden" onClick={()=>menu.current?.showModal()}><Menu/></Button>
      <Link href="/" className="flex items-center gap-1 font-extrabold lg:hidden"><Sprout className="size-5"/> Gona</Link>
      <span className="hidden text-sm text-muted-foreground lg:block">{t("Workspace","Wurin aiki")}</span>
      <span className="hidden text-border sm:inline">/</span><strong className="hidden min-w-0 truncate text-sm sm:block">{term(current?.title || '')}</strong>
      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <button type="button" onClick={toggle} lang={hausa?'en':'ha'} className="rounded-lg border px-2.5 py-2 text-sm font-bold text-primary hover:bg-accent">{hausa?'English':'Hausa'}</button>
        <Link href="/farms/" className="hidden max-w-60 truncate rounded-lg bg-accent px-3 py-2 text-sm font-bold text-primary md:block">{farm?.name || t("Personal plan","Tsarina")} {t("· Switch","· Sauya")}</Link>
        <Button variant="ghost" id="help" aria-label={t("How it works","Yadda ake amfani")} onClick={()=>help.current?.showModal()}><CircleHelp/><span className="hidden sm:inline">{t("How it works","Yadda ake amfani")}</span></Button>
        {current?.href==='/planner/' && <Button variant="outline" id="print" aria-label={t("Print plan","Buga tsari")} disabled={!ready || !!validationError(plan)} onClick={()=>window.print()}><Printer/><span className="hidden sm:inline">{t("Print plan","Buga tsari")}</span></Button>}
      </div>
    </div></header>
    <main className="mx-auto max-w-[1280px] px-3 sm:px-7 print:px-0">
      <div className="mt-2 print:hidden"><OfflineStatus/></div>
      {!ready && <p className="startup-help mt-3 rounded-lg bg-amber-100 p-3 text-amber-900" role="status">
        {t('Interactive tools are taking longer to open. Check that JavaScript is enabled.','Ana jinkirin buɗe kayan aiki. Tabbatar an kunna JavaScript.')} <a className="underline font-bold" href={pathname}>{t('Try again','Sake gwadawa')}</a>
      </p>}
      {problem && <p role="alert" className="mt-3 rounded-lg bg-amber-100 p-3 text-amber-900">{term(problem)}{' '}
        {workspace.blocked && <a className="font-bold underline" href={pathname}>{t('Reload saved farms','Sake buɗe gonaki')}</a>}
      </p>}
      {unsaved>0 && <p className="mt-3 text-xs print:hidden">{t(`${unsaved===1?'One plan has':`${unsaved} plans have`} unsaved changes. Save in the planner before reloading.`,`Tsare-tsaren da ba a ajiye ba: ${unsaved}. Ajiye kafin sake loda shafin.`)}</p>}
      {ready && pathname.replace(/\/$/,'')!=='/farms' && <SeasonSwitcher key={workspace.key}/>}
      <Fragment key={current?.href==='/farms/'?'farms':`${workspace.key}:${workspace.cycle.label}`}>{children}</Fragment>
      <footer className="my-7 flex flex-wrap justify-between gap-2 text-sm text-muted-foreground print:hidden">Gona · {t('Nigeria pilot','Gwaji a Najeriya')} <span>{t("Scenarios are examples, not price forecasts.","Waɗannan misalai ne, ba hasashen farashi ba.")}</span></footer>
    </main>
    </div>
    <dialog ref={help} className="m-auto max-h-[90dvh] w-[94vw] max-w-lg rounded-2xl bg-card p-6 text-foreground shadow-lg backdrop:bg-forest/70">
      <form method="dialog"><Button className="float-right" variant="ghost" size="icon" aria-label={t("Close","Rufe")}><X/></Button></form>
      <h2>{t("How to read your plan","Yadda za a fahimci tsarin noma")}</h2>
      <h3>{t("Use Gona offline","Amfani da Gona ba tare da intanet ba")}</h3>
      <p>{t("Wait for “Ready offline” while connected. Use your browser’s Install option, or Share → Add to Home Screen on iPhone. Open the installed app online first. Use My farms to transfer a backup if it opens with separate storage. Clearing browser data can erase saved plans.","Jira saƙon “A shirye ba tare da intanet ba”. Zaɓi Install a burauza ko Share → Add to Home Screen a iPhone. Da farko buɗe manhajar da intanet. Idan ma’ajiyar ta bambanta, yi amfani da Gonakina don dawo da kwafi. Goge bayanan burauza na iya goge tsare-tsarenka.")}</p>
      <p>{t("Start with your own costs and a dated buyer offer. Enter only the kilograms you expect to sell after losses, seed and home use. Weigh a bag rather than assuming its size.","Yi amfani da kuɗin nomanka da farashin mai saye mai kwanan wata. Rubuta nauyin abin da za ka sayar kawai bayan cire ɓarna, iri da abin amfani a gida. Auna buhu.")}</p>
      <h3>{t("Break-even offer per bag","Farashin buhu da zai rufe kuɗin noma")}</h3>
      <p>{t("Divide costs per hectare by saleable kg, add selling fees per kg and multiply by bag weight. Round up to the next naira. Each crop covers its own costs.","Raba kuɗin noma na hekta ɗaya da kilogiram na abin sayarwa. Ƙara kuɗin sayarwa na kilo ɗaya, sannan ninka da nauyin buhu. Idan akwai kobo, ɗaga zuwa naira ta gaba. Ana lissafa kowace shuka dabam.")}</p>
      <h3>{t("Cash margin and funding","Ragowar kuɗi da kuɗin gudanar da noma")}</h3>
      <p>{t("Sales after fees minus cash costs, rounded to naira. All bills are due before sale. Exclude selling fees from your per-hectare costs to avoid double counting. This excludes unpaid labour and the value of land you own.","Cire kuɗin sayarwa da kuɗin noma daga kuɗin da za a samu. Ana biyan kuɗin noma kafin sayarwa. Kada a ƙara kuɗin sayarwa cikin kuɗin noma. Ba a haɗa aikin da ba a biya ba ko darajar ƙasar da ka mallaka ba.")}</p>
      <h3>{t("Historical replays","Gwaji da bayanan baya")}</h3>
      {hausa?<p>Gwajin NAERLS yana sauya kuɗin noman shinkafa mai ɓawo da waken soya bisa bayanan jiha na 2023–24. Gwajin FEWS NET yana sauya farashin farar masara da farin wake bisa sauyin farashin jumla daga Yuni zuwa Oktoba. Ba a sauya nauyin abin sayarwa a gwaje-gwajen nan.</p>:<>
      <p>Cost replays apply 2023–24 changes in state production costs per hectare to rice and soya beans only. Prices and quantity stay fixed. Source: <a href="https://naerls.gov.ng/wp-content/uploads/2025/04/Agricultural-Performance-Survey-of-2024-Wet-Season-in-Nigeria.pdf">NAERLS 2024, chapter 10</a>.</p>
      <p>Price replays apply June-to-October changes in local wholesale prices to white maize and white cowpea net offers only. Rice and soya offers stay fixed because we lack verified comparable prices. The replay location can differ from your state reference.</p>
      <p>Source: FEWS NET, Giwa monthly <a href="https://fdw.fews.net/api/marketprice/?dataseries=15069&format=json">{t("maize","masara")}</a> {t("and","da")} <a href="https://fdw.fews.net/api/marketprice/?dataseries=15067&format=json">{t("cowpea","wake")}</a>; other markets use monthly means calculated from <a href="https://data.humdata.org/dataset/fewsnet_staple_food_price_data_for_nigeria_weekly_282">weekly Nigerian prices (CC BY)</a>.</p>
      </>}
      <h3>{t("Season assistant","Mai taimakon noma")}</h3>
      <p>{t('The assistant explains the numbers already in your plan using the same calculator and compiled historical data. It cannot see live prices and does not forecast prices or yields, schedule loans or give agronomic prescriptions. When you ask online in English, your question, up to six recent messages and your current plan summary are sent to Amazon Bedrock. The Hausa guide works entirely on this device.','Jagorar Hausa tana bayyana lissafin tsarinka a wannan na’ura kawai. Ba ta ba da farashin yau ko hasashen girbi ba. Idan ka yi tambaya a Turanci da intanet, ana tura tambayarka da saƙonni har shida da taƙaitaccen tsarinka zuwa Amazon Bedrock.')}</p>
      <h3>{t("Wet and dry seasons","Damina da rani")}</h3>
      <p>{t("Use the year planting starts, even if harvest falls in the next year. Each season has a separate budget. Cash, profits and costs do not roll over. Switching farms or seasons keeps unsaved edits until reload. Save in the planner before leaving.","Yi amfani da shekarar fara shuka ko da girbi zai shiga shekara mai zuwa. Kowace kaka tana da kasafinta. Ba a tura kuɗi ko riba zuwa wata kaka kai tsaye. Ana riƙe gyare-gyare har sai an sake loda shafin. Ajiye kafin fita.")}</p>
    </dialog>
  </SeasonContext.Provider>
}
