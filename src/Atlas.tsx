import { useLanguage } from './app/language'
import { memo, useState } from 'react'
import { ArrowRight, MapPin, Sprout } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import boundaries from './boundaries.json'
import { costPairs, stateYields, places, type Crop, type Place } from './model'

const labels = {rice:'Rice', soya:'Soya beans', maize:'Maize', cowpea:'Cowpea'}
const crops = Object.keys(labels) as Crop[]
const supportsCosts = (crop: Crop) => Object.values(costPairs).some(pair => pair[crop])
const palette = ['#e4edbd','#b5d98c','#74b97a','#378864','#135643']
const thresholds = {
  rice:[1600,1800,2100,2400], soya:[600,800,1000,1200],
  maize:[1800,2100,2400,2700], cowpea:[600,800,1000,1300],
  cost:[300000,450000,600000,750000]
}
const number = (n:number) => n.toLocaleString('en-NG')
const compact = new Set(['Abia','Akwa Ibom','Anambra','Bayelsa','Cross River','Ebonyi','Enugu','Lagos','Rivers'])
const maxYield = Math.max(...Object.values(stateYields).flatMap(row => Object.values(row)))
const report = 'https://naerls.gov.ng/wp-content/uploads/2025/04/Agricultural-Performance-Survey-of-2024-Wet-Season-in-Nigeria.pdf'

type Selection = {place: Place; second: Place; choose: (name:Place) => void}

function MapCard({place,second,choose,crop,onCrop}:Selection & {crop:Crop; onCrop:(crop:Crop)=>void}) {
  const {t,term} = useLanguage()
  const [costs,setCosts] = useState(false)
  const [tip,setTip] = useState<Place|null>(null)
  const value = (s:Place) => costs ? costPairs[s]?.[crop]?.[1] : stateYields[s][crop]
  const format = (s:Place) => {
    const n = value(s)
    return n == null ? t("No data","Babu bayani") : costs ? `₦${number(n)}/ha` : `${number(n)} kg/ha`
  }
  const breaks = thresholds[costs ? 'cost' : crop]
  const tick = (n:number) => costs ? `${n/1000}k` : number(n)
  const [tipX,tipY] = tip ? boundaries[tip].center : [0,0]

  return <Card className="panel min-w-0">
    <div id="crop-tabs" className="grid grid-cols-2 rounded-xl bg-muted p-1 sm:grid-cols-4" role="group" aria-label={t("Map crop","Shukar taswira")}>
      {crops.map(key => <Button className="h-10 px-0 text-xs font-bold sm:text-sm" variant={key===crop?'default':'ghost'} key={key} data-crop={key} aria-pressed={key===crop} onClick={() => {
        onCrop(key)
        if (!supportsCosts(key)) setCosts(false)
      }}>{term(labels[key])}</Button>)}
    </div>
    <div className="mt-4 mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
      <select id="metric" aria-label={t("Map measure","Abin da taswira take nunawa")} value={costs?'cost':'yield'} onChange={e=>setCosts(e.target.value==='cost')}>
        <option value="yield">{t("Harvest yield · kg/ha","Yawan girbi · kg/ha")}</option>
        <option value="cost" disabled={!supportsCosts(crop)}>{t("Production cost · ₦/ha","Kuɗin noma · ₦/ha")}</option>
      </select>
      <span id="count">{places.filter(s=>value(s)!=null).length} {t("of","cikin")} {places.length} {t("areas reported","yankunan da aka samu bayani")}</span>
    </div>
    <div className="relative rounded-xl bg-[#fafbf7] bg-[radial-gradient(#dce5d7_1px,transparent_1px)] bg-size-[15px_15px]">
      <svg className="h-auto w-full" id="nigeria" viewBox="0 0 744 614" role="group" aria-label={t("Nigeria state map. Choose a state to inspect.","Taswirar jihohin Najeriya. Zaɓi jiha don dubawa.")}>
        <defs>
          <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
            <rect width="7" height="7" fill="#ecefe9"/><path d="M0 0V7" stroke="#c8d2c7" strokeWidth="2"/>
          </pattern>
        </defs>
        <g id="regions">
          {places.map(name => {
            const {center:[x,y],path,code} = boundaries[name]
            const n = value(name)
            const level = breaks.filter(t => n!=null && n>=t).length
            const select = () => { setTip(null); choose(name) }
            return <g key={name} className="cursor-pointer focus-visible:outline-2 focus-visible:outline-dashed focus-visible:outline-amber-700 [&_text]:pointer-events-none [&_text]:fill-current [&_text]:font-extrabold [&_text]:[text-anchor:middle] [&_text]:[dominant-baseline:central]" data-place={name} role="button" tabIndex={0}
              fill={n==null?'url(#hatch)':palette[level]} color={level>=3?'white':'#163b2d'}
              aria-label={`${name} · ${format(name)}`} aria-pressed={name===place}
              onPointerEnter={()=>setTip(name)} onPointerLeave={()=>setTip(null)}
              onFocus={()=>setTip(name)} onBlur={()=>setTip(null)} onClick={select}
              onKeyDown={e=>{if (e.key==='Enter'||e.key===' ') {e.preventDefault(); select()}}}>
              <path className="stroke-white stroke-2 hover:stroke-forest hover:stroke-4" strokeLinejoin="round" d={path} fillRule="evenodd"/>
              <text x={x} y={y} className="hidden text-[12.5px] lg:block">{compact.has(name)?code:name}</text>
              <text x={x} y={y} className="text-xl lg:hidden">{name==='FCT'?'FCT':code}</text>
            </g>
          })}
        </g>
        <g strokeLinejoin="round" fill="none" pointerEvents="none" aria-hidden="true">
          <path id="secondary-outline" d={boundaries[second].path} stroke="#c07612" strokeWidth="4" strokeDasharray="7 3"/>
          <path id="primary-outline" d={boundaries[place].path} stroke="#092e22" strokeWidth="5"/>
        </g>
      </svg>
      {tip && <div id="tip" className="pointer-events-none absolute -translate-x-1/2 -translate-y-full rounded-lg bg-forest px-3 py-2 text-xs font-bold whitespace-nowrap text-white" style={{left:`${Math.max(30,Math.min(70,tipX/744*100))}%`,top:`${tipY/614*100}%`}}>
        {tip} · {format(tip)}
      </div>}
    </div>
    <div id="legend" className="mt-4 grid grid-cols-5 gap-1 text-center text-[10px] font-semibold text-muted-foreground lg:text-[11px]">{palette.map((background,i) =>
      <span key={background}><i className="mb-1.5 block h-2.5 rounded-xs" style={{background}}/>{i===0 ? `<${tick(breaks[0])}` :
        i===breaks.length ? `${tick(breaks[i-1])}+` : <>{tick(breaks[i-1])}–<wbr/>{`<${tick(breaks[i])}`}</>}</span>)}</div>
    <div id="readout" className="mt-4 flex flex-wrap justify-between gap-1 rounded-lg bg-accent p-3 text-sm" aria-live="polite"><span>{place} · {term(labels[crop])}</span><b>{format(place)}</b></div>
    <p className="hint">{t("Select a state on the map or use the state list. Stripes mean no figure in this dataset.","Zaɓi jiha a taswira ko a jerin jihohi. Layuka suna nuna babu bayani.")}</p>
  </Card>
}

function CostHistory({place}:{place:Place}) {
  const {t,term} = useLanguage()
  const pairs = costPairs[place]
  if (!pairs) return <p><b>{place}</b> {t("· No cost pair available","· Babu kuɗin shekaru biyu")}</p>
  return <div className="my-3 space-y-1.5 text-right text-xs [&>div]:grid [&>div]:grid-cols-[1.25fr_1fr_1fr_1fr] [&>div>:first-child]:text-left [&>div:first-child]:text-muted-foreground [&_strong]:text-amber-800">
    <div><b>{place}</b><span>2023</span><span>2024</span><span>{t("Change","Canji")}</span></div>
    {crops.map(key => {
      const pair = pairs[key]
      if (!pair) return null
      const [start,end] = pair
      return <div key={key}><span>{term(labels[key])}</span><span>{number(start)}</span><span>{number(end)}</span>
        <strong>+{((end/start-1)*100).toFixed(1)}%</strong></div>
    })}
  </div>
}

function Comparison({place,second,choose,onSecond}:Selection & {onSecond:(value:Place)=>void}) {
  const {t,term} = useLanguage()
  return <Card className="panel [&_h3]:border-t [&_h3]:pt-3 [&_h3_span]:float-right [&_h3_span]:text-xs [&_h3_span]:font-medium [&_h3_span]:text-muted-foreground">
    <h2><MapPin/> {t("State comparison","Kwatanta jihohi")}</h2>
    <div className="mt-4 grid grid-cols-2 gap-3">
      <label>{t("Selected state","Jihar da aka zaɓa")}<select id="primary-state" value={place} onChange={e=>choose(e.target.value as Place)}>
        {places.map(s=><option key={s}>{s}</option>)}
      </select></label>
      <label>{t("Compare with","Kwatanta da")}<select id="second-state" value={second} onChange={e=>onSecond(e.target.value as Place)}>
        {places.map(s=><option key={s} disabled={s===place}>{s}</option>)}
      </select></label>
    </div>
    <div id="comparison" aria-live="polite">
      <h3>{t("Harvest yield","Yawan girbi")} <span>kg/ha</span></h3>
      <div className="my-3 flex gap-4 text-xs font-bold"><span className="crop-dot [--crop:var(--color-primary)]">{place}</span><span className="crop-dot [--crop:var(--color-gold)]">{second}</span></div>
      {crops.map(key=><div className="mt-2 grid grid-cols-[82px_1fr] items-center text-xs" key={key}><b>{term(labels[key])}</b><div>
        {[place,second].map(s=>{
          const amount = stateYields[s][key]
          const text = amount == null ? t("No data","Babu bayani") : number(amount)
          return <div key={s} className="grid grid-cols-[1fr_55px] items-center text-right text-xs" aria-label={`${s}: ${text}`}>
            <span className="h-2 rounded-full bg-muted"><i className={`block h-full rounded-full ${s===place?'bg-primary':'bg-gold'}`} style={{width:`${100*(amount??0)/maxYield}%`}}/></span><b>{text}</b>
          </div>
        })}
      </div></div>)}
    </div>
    <h3>{t("Production costs","Kuɗin noma")} <span>₦/ha</span></h3>
    <div id="cost-history"><CostHistory place={place}/><CostHistory place={second}/></div>
    <p className="hint">{t("Cost history covers rice and soya beans in eight areas. State averages are not farm quotes.","An tattara kuɗin noman shinkafa da waken soya a yankuna takwas. Matsakaicin jiha ba farashin gonarka ba ne.")}</p>
  </Card>
}

export const Atlas = memo(function Atlas({initial,launch}:{initial:Place; launch:(state:Place,crop:Crop)=>void}) {
  const {t,crops:cropNames} = useLanguage()
  const [place,setPlace] = useState(initial)
  const [second,setSecond] = useState<Place>(initial==='Kano'?'Niger':'Kano')
  const [crop,setCrop] = useState<Crop>('rice')
  function choose(name:Place) {
    if (name===second) setSecond(place)
    setPlace(name)
  }
  return <>
    <div className="heading">
      <div><h1>{t("Nigeria crop map","Taswirar amfanin gona ta Najeriya")}</h1><p>{t("Explore state harvests and production costs before planning your season.","Duba girbi da kuɗin noma na jihohi kafin tsara kakarka.")}</p></div>
      <Badge variant="secondary" className="gap-2 px-3 py-2 font-bold"><Sprout/> {t("2024 wet season","Daminar 2024")}</Badge>
    </div>
    <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1.8fr)_minmax(345px,1fr)] xl:gap-5 print:block">
      <MapCard place={place} second={second} choose={choose} crop={crop} onCrop={setCrop}/>
      <aside className="min-w-0 space-y-4">
        <Comparison place={place} second={second} choose={choose} onSecond={setSecond}/>
        <Card className="panel bg-forest text-white [&_p]:text-emerald-50 print:hidden">
          <h2 id="launch-title">{t("Plan","Tsara noman")} {cropNames[crop].toLowerCase()} {t("in","a")} {place}</h2>
          <p id="launch-note">{costPairs[place]?.[crop] ? t("Replay the local 2023–24 cost change.","Gwada sauyin kuɗin noma na yankin a 2023–24.") : t("Try a custom stress test.","Gwada canjin da ka saita.")} {t("Opens a single-crop plan using your existing inputs. Check saleable weight and buyer prices.","Za a buɗe tsarin shuka ɗaya da bayananka. Duba nauyin abin sayarwa da farashin mai saye.")}</p>
          <Button id="simulate" className="mt-4 h-11 justify-between bg-lime-leaf font-bold text-forest hover:bg-lime-100" onClick={()=>launch(place,crop)}>{t("Open season planner","Buɗe shafin tsara noma")} <ArrowRight/></Button>
        </Card>
      </aside>
    </div>
    <p className="hint sources">{t("Harvest before losses or home use. Survey yields are crop averages, not variety-specific forecasts.","Girbi kafin cire ɓarna ko amfanin gida. Matsakaicin girbi ne, ba hasashen girbin wani irin shuka ba.")}{' '}
      <a href={report} target="_blank" rel="noopener">NAERLS 2024, {t('chapters 10 & 12','babi 10 da 12')}</a>.{' '}
      {t("Boundaries:","Iyakoki:")} <a href="https://www.geoboundaries.org/api/current/gbOpen/NGA/ADM1/">GRID3 · geoBoundaries</a>, 2022, {t('simplified and projected under','an sauƙaƙa taswirar bisa lasisin')} <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p>
  </>
})
