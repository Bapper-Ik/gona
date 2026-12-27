import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {compare, example, historyRatios, cropNames, markets, stateYields} from '../src/model.ts'
import {restoreSeason, launchPlan, selectCrops, itemize, initial, validationError} from '../src/season.ts'
import {rankPlans} from '../src/recommend.ts'

test('exactly covered costs and fees do not gain a phantom naira',()=>{
  const inputs = {...example,maizeCost:1005,maizeKg:100,maizeFee:0}
  assert.equal(compare(inputs).crops[0].breakEven,1005)
  assert.equal(validationError({...initial,values:{...inputs,maizeFee:10.05,maizeQuote:1005}}),'')
  assert.equal(compare({...inputs,maizeKg:99}).crops[0].breakEven,1016)
})

test('recommendations rank affordable profitable splits first, then smallest cash gap',()=>{
  const {plans} = compare(example,'', ['maize','cowpea'])
  const ranked = rankPlans(plans)
  assert.equal(ranked.length, 5)
  const verdicts = ranked.map(r=>r.verdict)
  // Default example: top of ranking must be affordable (gap 0)
  assert.equal(ranked[0].gap, 0)
  assert.ok(verdicts.indexOf('unaffordable') >= verdicts.lastIndexOf('profitable'))
  const unaffordable = ranked.filter(r=>r.verdict==='unaffordable')
  for (let i=1;i<unaffordable.length;i++) assert.ok(unaffordable[i].gap >= unaffordable[i-1].gap)
})
import {currentCycle, restoreWorkspace, saveBook, savePlan, updateCycle} from '../src/farms.ts'

test('hiding an empty crop field cannot silently replace a budget on reload',()=>{
  const draft = selectCrops({...initial,values:{...initial.values,maizeCost:NaN}},['cowpea'])
  assert.match(validationError(draft),/White maize · Reselect/)
  assert.equal(validationError({...draft,values:{...draft.values,maizeCost:550000}}),'')
})

test('itemized per-hectare costs replace the manual budget and scale with the selected split',()=>{
  const draft = itemize(initial,'maize',{Seeds:45000,Labour:120000})
  const {plans,crops} = compare(draft.values,'',draft.active)
  assert.equal(crops[0].breakEven,11167)
  assert.equal(plans[3].cost,1.5*165000+0.5*450000)
  assert.equal(plans[3].stressedCost,519750)
  assert.equal(plans[3].margin,1491250-472500)
  assert.equal(initial.values.maizeCost,650000)
})

test('legacy personal plan and farm budgets remain isolated through save and reload',()=>{
  const personal = restoreWorkspace(null,JSON.stringify({values:{cash:950000}}))
  const farms = ['A','B'].map(id=>({id,name:id,location:'Kano',locality:'',plan:initial}))
  const migrated = restoreWorkspace(JSON.stringify({personal:currentCycle(personal.personal).plan,current:'A',farms}),null)
  assert.equal(currentCycle(migrated.farms[0].book).label,'')
  const next = savePlan(migrated,itemize(initial,'rice',{Irrigation:70000,Seeds:10000}))
  const loaded = restoreWorkspace(JSON.stringify(next),null)
  assert.equal(currentCycle(loaded.personal).plan.values.cash,950000)
  assert.equal(loaded.current,'A')
  const [a,b] = loaded.farms.map(f=>currentCycle(f.book).plan)
  assert.equal(a.costs.rice.Irrigation,70000)
  assert.equal(a.values.riceCost,80000)
  assert.equal(b.values.riceCost,800000)
  assert.equal(b.costs,undefined)
})

test('wet and dry budgets, expenses and replays survive independently across years',()=>{
  const workspace = restoreWorkspace(null,null)
  const wet = updateCycle(workspace.personal,{label:'Wet 2026',plan:{...initial,scenario:'2018'}})
  const dry = {id:'dry',label:'Dry 2026',plan:initial}
  const next = {id:'next',label:'Wet 2027',plan:initial}
  const both = saveBook(workspace,{active:'dry',cycles:[...wet.cycles,dry,next]})
  const saved = savePlan(both,itemize(initial,'maize',{Irrigation:45000}))
  const book = restoreWorkspace(JSON.stringify(saved),null).personal
  assert.equal(currentCycle(book).plan.costs.maize.Irrigation,45000)
  assert.equal(book.cycles[0].plan.scenario,'2018')
  assert.equal(book.cycles[0].plan.costs,undefined)
  assert.deepEqual(book.cycles[2].plan,initial)
  book.cycles[2].label='Wet 2026'
  assert.throws(()=>restoreWorkspace(JSON.stringify({farms:[],personal:book}),null))
})

test('legacy drafts keep budgets through map launches and crop switches', () => {
  const draft = restoreSeason(JSON.stringify({values:{cash:999000},selected:3,scenario:'2018'}))
  assert.deepEqual(draft.active,['maize','cowpea'])
  assert.equal(draft.scenario,'2018')
  const launched = launchPlan(draft,'Kano','soya')
  assert.equal(launched.values.cash,999000)
  assert.equal(launched.scenario,'cost:Kano')
  assert.equal(selectCrops(launched,['maize']).scenario,'')
  assert.deepEqual(restoreSeason(JSON.stringify(launched)),launched)
})

test('all four crops share the same land and budget without duplicate allocations', () => {
  const {plans} = compare(example,'',Object.keys(cropNames))
  assert.equal(new Set(plans.map(p => JSON.stringify(p.land))).size,35)
  for (const p of plans) assert.equal(Object.values(p.land).reduce((a,b)=>a+b),2)
  const mixed = plans.find(p => Object.values(p.land).every(v => v===0.5))
  assert.equal(mixed.cost,1200000)
  assert.equal(mixed.margin,332250)
  assert.equal(mixed.remaining,-120000)
})

test('rice and soya: independent budget, selling deductions and historical cost shock', () => {
  const {plans,crops} = compare(example,'cost:Benue',['rice','soya'])
  assert.deepEqual(crops.map(c=>c.breakEven),[38364,51000])
  assert.equal(plans[2].margin,402000)
  assert.equal(plans[2].stressedCost,Math.round(800000*684475/480000+500000*666500/415000))
  assert.equal(plans[2].stressed,-241804)
  assert.equal(compare(example,'2018',['rice']).plans[0].stressed,424000)
  assert.equal(compare(example,'cost:Benue',['maize']).plans[0].stressed,320000)
})

test('state reference coverage and non-Giwa market changes', () => {
  assert.equal(Object.keys(stateYields).length,37)
  assert.equal(Object.values(stateYields).filter(row=>row.soya).length,20)
  assert.equal(stateYields.Lagos.soya,undefined)
  assert.equal(stateYields.Benue.soya,2450)
  assert.equal(stateYields.Kano.rice,3580)
  assert.equal(Object.keys(markets).length,16)
  const {plans} = compare(example,'Lagos, Mile 12:2023',['maize'])
  assert.equal(plans[0].stressed,Math.round(1620000*1.404329)-1300000)
})

test('matches independent Python allocation study, including the infeasible split', () => {
  const {plans, crops} = compare(example)
  assert.deepEqual(plans.map(p => p.margin), [205000,233750,262500,291250,320000])
  assert.deepEqual(plans.map(p => p.stressed), [-282800,-310400,-338000,-365600,-393200])
  assert.equal(plans[3].remaining,-120000)
  assert.equal(plans[4].buffer,-100000)
  assert.equal(crops[0].breakEven,38112)
})

test('same per-kg offer, protected cash and no harvest', () => {
  const {plans, crops} = compare({...example, maizeBag:50, maizeQuote:23500, reserve:200000, cowpeaKg:0})
  assert.equal(plans[4].margin,320000)
  assert.equal(plans[1].buffer,0)
  assert.equal(crops[1].breakEven,null)
  assert.equal(plans[0].margin,-900000)
})

test('replay uses paired Giwa changes and overrides manual shocks', () => {
  const raw = readFileSync(new URL('../research/giwa.csv', import.meta.url),'utf8')
  const prices = new Map(raw.trim().split('\n').slice(1).map(line => {
    const [id,date,,price] = line.split(',')
    return [id+date.slice(0,7),Number(price)]
  }))
  for (const [year, ratios] of Object.entries(historyRatios)) {
    for (const [i,id] of ['15069','15067'].entries()) {
      assert.ok(Math.abs(prices.get(id+year+'-10')/prices.get(id+year+'-06')-ratios[i]) < 1e-8)
    }
  }
  const {plans} = compare(example,'2018')
  assert.equal(plans[3].stressed,-126434)
  assert.equal(plans[3].remaining,0)
})
