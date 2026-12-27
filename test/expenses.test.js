import test from 'node:test'
import assert from 'node:assert/strict'
import { spending } from '../src/expenses.ts'
import { initial, itemize } from '../src/season.ts'
import { makeBackup, readBackup } from '../src/backup.ts'
import { emptyWorkspace, newBook, savePlan } from '../src/farms.ts'

const payment = {id:'one',date:'2026-12-01',crop:'maize',category:'Seeds',amount:80000,note:'First batch'}
const plan = itemize(initial,'maize',{Seeds:50000,Labour:600000})

test('half-naira costs reconcile across plots, categories and funding at 0.57 ha',()=>{
  const p = itemize({...initial,active:['maize'],selected:0,
    values:{...initial.values,area:0.57,cash:370528,expenses:0}},'maize',{Seeds:50,Labour:650000})
  const {budget} = spending(p,[])
  assert.equal(budget.planned,370529)
  assert.equal(budget.rows[0].planned,budget.planned)
  assert.equal(budget.rows[0].lines[0].planned,29)
  assert.equal(budget.rows[0].lines.reduce((sum,l)=>sum+l.planned,0),370529)
})

test('payments are whole-plot amounts and do not inflate planned costs',()=>{
  const reserved = {...plan,values:{...plan.values,reserve:100000}}
  const {paid,budget} = spending(reserved,[payment,{...payment,id:'two',amount:25000}])
  assert.equal(paid,105000)
  assert.equal(budget.planned,1200000)
  assert.equal(budget.cashLeft,995000)
  assert.equal(budget.variance,-1095000)
  assert.deepEqual(budget.rows[0].lines[0],{category:'Seeds',planned:75000,actual:105000})
  assert.equal(budget.rows[0].lines[1].actual,0)
})

test('manual budgets have no invented category limit; out-of-plan crops still count',()=>{
  const {budget} = spending(initial,[payment,{...payment,id:'two',crop:'rice',amount:1150000}])
  assert.equal(budget.rows[0].lines[0].planned,null)
  assert.equal(budget.rows.at(-1).planned,0)
  assert.equal(budget.variance,30000)
  assert.equal(budget.cashLeft,-30000)
})

test('a new plan preserves the history of the original season only, including on restore',()=>{
  const personal = newBook(initial,'Wet 2026')
  personal.cycles[0].payments=[payment]
  personal.cycles.push({id:'dry',label:'Dry 2026',plan:initial})
  const snapshot = makeBackup(savePlan({...emptyWorkspace,personal},plan))
  const [wet,dry] = readBackup(snapshot).personal.cycles
  assert.deepEqual(wet.payments,[payment])
  assert.equal(dry.payments,undefined)
  for (const invalid of [{date:'2026-02-29'},{crop:'wheat'},{amount:0},{amount:-1},{amount:1.5},{category:'Other'}]) {
    const file = JSON.parse(snapshot)
    Object.assign(file.workspace.personal.cycles[0].payments[0],invalid)
    assert.throws(()=>readBackup(JSON.stringify(file)))
  }
})
