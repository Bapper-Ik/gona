import test from 'node:test'
import assert from 'node:assert/strict'
import { comparison, initial, moderate, severe, swapStress, selectCrops } from '../src/season.ts'
import { emptyWorkspace, savePlan, currentCycle } from '../src/farms.ts'
import { makeBackup, readBackup } from '../src/backup.ts'

test('each test starts from base sales and cost; a reserve reduces cash, not margins',()=>{
  const plan = {...initial,values:{...initial.values,reserve:100000}}
  const {rows} = comparison(plan)
  assert.deepEqual(rows.map(r=>r.margin),[291250,-365600,-112087])
  assert.deepEqual(rows.map(r=>r.gap),[100000,220000,220000])
  const other = comparison({...plan,alternative:severe}).rows[2]
  assert.equal(other.sales,Math.round(1491250*0.7*0.75))
  assert.equal(other.cost,1440000)
  assert.equal(other.gap,340000)
  assert.equal(other.delta,-948344)
})

test('swap a historical replay into the current test, restore it and change crops',()=>{
  const plan = {...initial,alternative:{...moderate,scenario:'2018'}}
  const [base,current,alternative] = comparison(plan).rows
  assert.equal(alternative.cost,base.cost)
  assert.equal(alternative.sales,Math.round(1215000*0.73924051+276250*0.63489302))
  const swapped = swapStress(plan)
  assert.equal(swapped.scenario,'2018')
  assert.deepEqual(comparison(swapped).rows,[base,alternative,current])
  const saved = makeBackup(savePlan(emptyWorkspace,swapped))
  assert.deepEqual(swapStress(currentCycle(readBackup(saved).personal).plan),plan)
  assert.equal(selectCrops(plan,['rice']).alternative.scenario,'')
  const damaged = JSON.parse(saved)
  damaged.workspace.personal.cycles[0].plan.alternative.price=125
  assert.throws(()=>readBackup(JSON.stringify(damaged)))
})
