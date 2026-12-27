import { compare, names, type Crop } from './model.ts'
import { categories, validationError, type Season } from './season.ts'

export type Payment = {
  id:string
  date:string
  crop:Crop
  category:typeof categories[number]
  amount:number
  note:string
}

export function localDate(now=new Date()) {
  return new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
}

export function validPayment(p:Payment) {
  return !!p && typeof p.id==='string' && !!p.id.trim() &&
    typeof p.date==='string' && /^(19|20|21)\d\d-\d\d-\d\d$/.test(p.date) &&
    Number.isFinite(Date.parse(p.date)) && new Date(p.date).toISOString().startsWith(p.date) &&
    names.includes(p.crop) && categories.includes(p.category) &&
    Number.isSafeInteger(p.amount) && p.amount>0 && p.amount<=1e9 &&
    typeof p.note==='string' && p.note.length<=120
}

export function validatePayments(entries:Payment[]) {
  if (!Array.isArray(entries) || !entries.every(validPayment) ||
      new Set(entries.map(p=>p.id)).size!==entries.length ||
      !Number.isSafeInteger(entries.reduce((sum,p)=>sum+p.amount,0))) {
    throw Error('Invalid expense records')
  }
}

export function spending(plan:Season,entries:Payment[]) {
  const paid = entries.reduce((sum,p)=>sum+p.amount,0)
  if (validationError(plan)) return {paid,budget:null}
  const {values,active,selected,scenario,costs} = plan
  const {land,cost} = compare(values,scenario,active).plans[selected]
  // Allocate rounding differences cumulatively so every line reconciles to the plan.
  let raw = 0
  const rows = names.filter(c=>land[c] || entries.some(p=>p.crop===c)).map(crop=>{
    const area = land[crop] ?? 0
    const units = Math.round(area*400)
    const start = Math.round(raw/400)
    let subtotal = raw
    raw += units * values[`${crop}Cost`]
    const planned = Math.round(raw/400)-start
    const payments = entries.filter(p=>p.crop===crop)
    const actual = payments.reduce((sum,p)=>sum+p.amount,0)
    const items = costs?.[crop]
    const last = categories.findLast(category=>items?.[category])
    const lines = categories.flatMap(category=>{
      const amount = payments.reduce((sum,p)=>p.category===category?sum+p.amount:sum,0)
      const rate = items?.[category] ?? 0
      if (!amount && !(rate && area)) return []
      const before = Math.round(subtotal/400)
      subtotal += rate*units
      if (category===last) subtotal = raw
      return [{category,actual:amount,planned:items?Math.round(subtotal/400)-before:null}]
    })
    return {crop,area,planned,actual,lines}
  })
  const cash = values.cash-values.reserve
  return {paid,budget:{planned:cost,variance:paid-cost,cashLeft:cash-paid,rows}}
}
