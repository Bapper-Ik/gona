import test from 'node:test'
import assert from 'node:assert/strict'
import { makeBackup, readBackup } from '../src/backup.ts'
import { emptyWorkspace, newBook } from '../src/farms.ts'
import { initial, itemize } from '../src/season.ts'

const book = newBook(initial,'Wet 2026')
book.cycles.push({id:'second',label:'Dry 2026',plan:itemize(initial,'maize',{Irrigation:165000})})
book.active='second'
const workspace = {...emptyWorkspace,current:'a',farms:[{name:'Farm A',id:'a',location:'Kano',locality:'',book}]}

test('backup preserves the active farm, season and itemised costs',()=>{
  assert.deepEqual(readBackup(makeBackup(workspace)),workspace)
})
test('restore rejects damaged data instead of silently substituting example figures',()=>{
  for (const corrupt of [
    data=>delete data.farms[0].book.cycles[0].plan.values.cash,
    data=>data.farms[0].book.cycles[1].plan.values.maizeCost++,
    data=>data.farms.push(data.farms[0]),
    data=>data.current='missing',
    data=>data.personal.cycles[0].plan.values.reserve=-1
  ]) {
    const file = JSON.parse(makeBackup(workspace))
    corrupt(file.workspace)
    assert.throws(()=>readBackup(JSON.stringify(file)))
  }
})
