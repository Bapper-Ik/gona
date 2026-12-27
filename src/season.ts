import { compare, costPairs, cropNames, example, names, places, scenarioFactors, type Crop, type Inputs, type Place } from './model.ts'

export type Stress = Pick<Inputs,'price'|'harvest'|'expenses'> & {scenario:string}
export const moderate:Stress = {price:-10,harvest:-10,expenses:10,scenario:''}
export const severe:Stress = {price:-30,harvest:-25,expenses:20,scenario:''}

export type Season = {
  values: Inputs
  selected: number
  active: Crop[]
  scenario: string
  alternative?: Stress
  state: Place | ''
  edited: boolean
  costs?: Partial<Record<Crop, Expenses>>
}

export const categories = [
  'Land preparation','Seeds','Fertilizer','Crop protection','Labour',
  'Irrigation','Harvesting','Transport','Land rent','Other costs'
] as const
export type Expenses = Partial<Record<typeof categories[number],number>>

export function itemize(plan:Season,crop:Crop,items:Expenses):Season {
  const total = categories.reduce((sum,key)=>sum+(items[key]??0),0)
  return {...plan,edited:true,costs:{...plan.costs,[crop]:items},
    values:{...plan.values,[`${crop}Cost`]:total}}
}

export const storageKey = 'gona:season:v1'
export const legacyStorageKey = 'atn:season:v1'
export const initial: Season = {
  values: example, selected: 3, active: ['maize','cowpea'], scenario: '', state: '', edited: false
}

export type Field = {key:keyof Inputs; label:string; min?:number; max?:number; step?:number}
export function farmFields(cash:number):Field[] {
  return [
    {key:'area',label:'Land (ha)',min:0.01,max:10000,step:0.01},
    {key:'cash',label:'Available cash (₦)'},
    {key:'reserve',label:'Protected reserve (₦)',max:cash}
  ]
}
export function cropFields(crop:Crop):Field[] {
  return [
    {key:`${crop}Cost`,label:'Cash costs (₦)'},
    {key:`${crop}Kg`,label:'Saleable kg',max:100000},
    {key:`${crop}Quote`,label:'Offer per bag (₦)'},
    {key:`${crop}Bag`,label:'Bag weight (kg)',min:0.1,max:1000,step:0.1},
    {key:`${crop}Fee`,label:'Selling fees (₦/kg)',max:100000,step:0.01}
  ]
}
export function validationError({values,active}:Season) {
  function check(fields:Field[]) {
    for (const {key,label,min=0,max=1e9,step=1} of fields) {
      const value = values[key]
      if (!Number.isFinite(value) || value<min || value>max) return `${label}: enter a value from ${min} to ${max}.`
      if (Math.abs(value/step-Math.round(value/step))>1e-6) return `${label}: use increments of ${step}.`
    }
  }
  const error = check([...farmFields(values.cash),
    {key:'price',label:'Net selling price (%)',min:-100,max:100,step:5},
    {key:'harvest',label:'Saleable harvest (%)',min:-100,max:100,step:5},
    {key:'expenses',label:'Cash costs (%)',min:-100,max:100,step:5}
  ])
  if (error) return error
  for (const crop of names) {
    if (!active.includes(crop) && cropFields(crop).some(({key})=>!Number.isFinite(values[key]))) {
      return `${cropNames[crop]} · Reselect this crop and fill in the missing input.`
    }
  }
  for (const crop of active) {
    const problem = check(cropFields(crop))
    if (problem) return `${cropNames[crop]} · ${problem}`
    if (Math.round(values[`${crop}Fee`]*100)*Math.round(values[`${crop}Bag`]*10) > values[`${crop}Quote`]*1000) {
      return `${cropNames[crop]} · Fees exceed the offer. Check the bag weight and price.`
    }
  }
  return ''
}

function compatible(replay:string,active:Crop[]) {
  const factors = scenarioFactors(replay)
  return active.some(crop=>factors?.changes[crop]!==undefined)
}

export function otherStress(plan:Season):Stress {
  return plan.alternative ?? moderate
}

export function swapStress(plan:Season):Season {
  const {price,harvest,expenses} = plan.values
  const {scenario,...changes} = otherStress(plan)
  return {...plan,values:{...plan.values,...changes},scenario,alternative:{price,harvest,expenses,scenario:plan.scenario}}
}

export function comparison(plan:Season,current=compare(plan.values,plan.scenario,plan.active)) {
  const {scenario,...changes} = otherStress(plan)
  const alternate = compare({...plan.values,...changes},scenario,plan.active)
  const base = current.plans[plan.selected]
  function row(cost:number,margin:number) {
    const remaining = plan.values.cash-plan.values.reserve-cost
    return {cost,margin,sales:cost+margin,remaining,gap:Math.max(0,-remaining),delta:margin-base.margin}
  }
  const other = alternate.plans[plan.selected]
  return {
    rows:[row(base.cost,base.margin),row(base.stressedCost,base.stressed),row(other.stressedCost,other.stressed)],
    factors:alternate.factors
  }
}

export function selectCrops(plan: Season, active: Crop[]): Season {
  const next = {...plan, active, selected: active.length === 2 ? 2 : 0, scenario: compatible(plan.scenario,active) ? plan.scenario : ''}
  if (plan.alternative?.scenario && !compatible(plan.alternative.scenario,active)) {
    next.alternative = {...plan.alternative,scenario:''}
  }
  return next
}

export function launchPlan(plan: Season, state: Place, crop: Crop): Season {
  return {...selectCrops(plan,[crop]), state, scenario:costPairs[state]?.[crop] ? `cost:${state}` : ''}
}

export function restoreSeason(raw: string | null): Season {
  if (!raw) return initial
  const saved = JSON.parse(raw)
  if (!saved?.values) return initial
  const values = {...example}
  for (const key of Object.keys(example) as (keyof Inputs)[]) {
    if (Number.isFinite(saved.values[key])) values[key] = saved.values[key]
  }
  // Out-of-range saved sliders would hide the very controls needed to repair them.
  for (const key of ['price','harvest','expenses'] as const) {
    if (Math.abs(values[key]) > 100 || values[key] % 5 !== 0) values[key] = example[key]
  }
  const active = names.filter(name => Array.isArray(saved.active) && saved.active.includes(name))
  const plan = selectCrops({
    ...initial, values, state: places.includes(saved.state) ? saved.state : '',
    edited: saved.edited === true, scenario: typeof saved.scenario === 'string' ? saved.scenario : ''
  },active.length ? active : initial.active)
  if (saved.alternative) {
    const {scenario,price,harvest,expenses} = saved.alternative
    if (typeof scenario==='string' && (!scenario || compatible(scenario,plan.active)) &&
        [price,harvest,expenses].every(n=>Number.isInteger(n) && Math.abs(n)<=100 && n%5===0)) {
      plan.alternative = {scenario,price,harvest,expenses}
    }
  }
  const count = [0,1,5,15,35][plan.active.length]
  if (Number.isInteger(saved.selected) && saved.selected >= 0 && saved.selected < count) plan.selected = saved.selected
  return names.reduce((draft,crop)=>{
    const items = saved.costs?.[crop]
    if (!items || typeof items!=='object') return draft
    const expenses:Expenses = {}
    for (const key of categories) {
      const value = items[key]
      if (value === undefined) continue
      if (!Number.isSafeInteger(value) || value<0) return draft
      expenses[key] = value
    }
    return itemize(draft,crop,expenses)
  },plan)
}
