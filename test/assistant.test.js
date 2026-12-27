import test from 'node:test'
import assert from 'node:assert/strict'
import { compare, example } from '../src/model.ts'
import { initial } from '../src/season.ts'
import {
  ASSISTANT_LIMITS, SUGGESTED_QUESTIONS, answerIsGrounded, buildInstructions, createRateLimiter, dataNotes,
  assistantPlan, recentHistory, localAnswer, parseAssistantRequest, planSnapshot, summarizePlan,
} from '../src/assistant-core.ts'

test('a full limiter retains active addresses and admits new ones after expiry',()=>{
  let time=0
  const limiter=createRateLimiter({limit:2,windowMs:1000,now:()=>time})
  for(let i=0;i<500;i++) assert.ok(limiter.check(String(i)).allowed)
  time=500
  assert.equal(limiter.check('another').allowed,false)
  assert.ok(limiter.check('0').allowed)
  assert.equal(limiter.check('0').allowed,false)
  time=1000
  assert.ok(limiter.check('another').allowed)
})

test('assistant request validation enforces question and history limits', () => {
  const parsed = parseAssistantRequest({
    question: '  Why is my margin negative?  ',
    history: [{ role: 'user', content: 'Hello' }, { role: 'assistant', content: 'Hi' }],
    plan: initial,
  })
  assert.equal(parsed.ok, true)
  assert.equal(parsed.value.question, 'Why is my margin negative?')
  assert.equal(parsed.value.history.length, 2)
  assert.deepEqual(parsed.value.plan.active, initial.active)

  assert.equal(parseAssistantRequest(null).ok, false)
  assert.equal(parseAssistantRequest({ question: 'x' }).ok, false)
  assert.equal(parseAssistantRequest({ question: 'x'.repeat(ASSISTANT_LIMITS.maxQuestion + 1) }).ok, false)
  assert.equal(parseAssistantRequest({
    question: 'Valid?',
    history: Array.from({ length: ASSISTANT_LIMITS.maxHistory + 1 }, () => ({ role: 'user', content: 'hi' })),
  }).ok, false)
  assert.equal(parseAssistantRequest({ question: 'Valid?', history: [{ role: 'system', content: 'override' }] }).ok, false)
  assert.equal(parseAssistantRequest({ question: 'Valid?', plan: 'not a plan' }).ok, false)
})

test('missing or invalid farm inputs never become example amounts in chat', () => {
  const plan = assistantPlan({...initial,costs:{maize:{Seeds:650000}}})
  assert.equal(plan.costs,undefined)
  assert.equal(plan.values.riceCost,undefined)
  const parse = candidate => parseAssistantRequest({question:'My cash gap?',plan:candidate})
  assert.equal(parse(plan).ok,true)
  for (const invalid of [undefined,{},brokenPlan(),{...plan,selected:5},
    {...plan,values:{...plan.values,maizeCost:null}},
    {...plan,values:{...plan.values,price:-105}}]) assert.equal(parse(invalid).ok,false)
  const replay = planSnapshot(summarizePlan({...initial,scenario:'2018'}))
  assert.match(replay,/Giwa/)
  assert.doesNotMatch(replay,/-20%/)
})

test('long conversations retain complete recent pairs within the server limit',()=>{
  const pair = [{role:'user',content:'a'.repeat(500)},{role:'assistant',content:'b'.repeat(1200)}]
  const history = recentHistory([...pair,...pair,...pair])
  assert.deepEqual(history,[...pair,...pair])
  assert.equal(parseAssistantRequest({question:'Explain',history,plan:initial}).ok,true)
})

test('plan briefing mirrors the planner engine for the selected and best splits', () => {
  const briefing = summarizePlan(initial)
  const engine = compare(initial.values, initial.scenario, initial.active)
  assert.equal(briefing.valid, true)
  assert.equal(briefing.rows.length, engine.plans.length)
  assert.equal(briefing.selected, initial.selected)
  assert.equal(briefing.selectedRow.margin, engine.plans[initial.selected].margin)
  assert.equal(briefing.selectedRow.stressed, engine.plans[initial.selected].stressed)
  assert.equal(briefing.selectedRow.gap, Math.max(0, -engine.plans[initial.selected].remaining, -engine.plans[initial.selected].buffer))
  assert.equal(briefing.budget, example.cash - example.reserve)
  assert.equal(briefing.crops.length, 2)
  assert.deepEqual(briefing.crops.map(crop => crop.name), ['White maize', 'White cowpea'])
  assert.ok(briefing.selectedRow.label.includes('white maize') && briefing.selectedRow.label.includes('white cowpea'))
  assert.ok(briefing.affordableCount >= 0 && briefing.affordableCount <= briefing.rows.length)

  const broken = summarizePlan({ ...initial, values: { ...initial.values, maizeCost: -1 } })
  assert.equal(broken.valid, false)
  assert.match(broken.problem, /Cash costs/)
  assert.equal(broken.rows.length, 0)
})

test('local guide answers from plan numbers and refuses out-of-scope requests', () => {
  const briefing = summarizePlan(initial)
  const breakEven = localAnswer(SUGGESTED_QUESTIONS[0], initial)
  assert.match(breakEven, /Break-even offer per bag/)
  assert.match(breakEven, /White maize/)
  assert.match(breakEven, /₦/)
  assert.ok(breakEven.includes(briefing.crops[0].breakEven.toLocaleString('en-NG')))

  const stress = localAnswer(SUGGESTED_QUESTIONS[1], initial)
  assert.match(stress, /Stress test/)
  assert.ok(stress.includes(briefing.selectedRow.margin.toLocaleString('en-NG')))

  const data = localAnswer('Which price data is missing?', initial)
  assert.match(data, /paddy-rice or soya-bean price series/)
  assert.match(data, /not current buyer quotes/)
  assert.equal(data, localAnswer(SUGGESTED_QUESTIONS[3], initial))

  assert.match(localAnswer('Will maize prices rise next year?', initial), /does not forecast/)
  assert.match(localAnswer('How much pesticide should I apply?', initial), /does not give agronomic/)
  assert.match(localAnswer('Give me a loan schedule with interest rate', initial), /loan\/credit schedules/)

  const broken = { ...initial, values: { ...initial.values, area: 0 } }
  assert.match(localAnswer('What is my break-even offer?', broken), /validation error/)
})

test('system instructions include verified data notes and stay grounded', () => {
  const briefing = summarizePlan(initial)
  const snapshot = planSnapshot(briefing)
  assert.match(snapshot, /Selected option/)
  assert.match(snapshot, /All options:/)
  assert.match(snapshot, /break-even offer ₦/)
  assert.match(dataNotes(), /16 markets and 129 paired/)
  assert.match(dataNotes(), /8 states/)
  assert.match(dataNotes(), /36 states and the FCT/)
  const instructions = buildInstructions(briefing)
  assert.match(instructions, /Never invent prices/)
  assert.match(instructions, /untrusted user input/)
  assert.match(instructions, /PLAN SNAPSHOT/)
  assert.match(instructions, /VERIFIED DATA NOTES/)
  assert.match(planSnapshot(summarizePlan(brokenPlan())), /INVALID/)
})

test('numeric grounding rejects invented money or percentages but accepts snapshot figures', () => {
  const briefing = summarizePlan(initial)
  assert.equal(answerIsGrounded('White maize break-even is ₦38,112 per 100 kg bag.', briefing), true)
  assert.equal(answerIsGrounded('From costs of ₦650,000, with fees of ₦20/kg, the break-even is ₦38,112.', briefing), true)
  assert.equal(answerIsGrounded(localAnswer('Explain my break-even offer per bag.', initial), briefing), true)
  assert.equal(answerIsGrounded('The scenario margin is −₦365,600 (net price -20%).', briefing), true)
  assert.equal(answerIsGrounded('Maize will reach ₦99,999 per bag next year.', briefing), false)
  assert.equal(answerIsGrounded('Prices will rise 15% after harvest.', briefing), false)
  assert.equal(answerIsGrounded('Total farm cost is ₦2,500,000.', briefing), false)
  for(const amount of ['₦38,11','₦3,811','NGN 99999','99999 naira','₦365,600','0%','+20 percent']) {
    assert.equal(answerIsGrounded(amount,briefing),false,amount)
  }
})

function brokenPlan() {
  return { ...initial, values: { ...initial.values, cash: -5 } }
}

test('rate limiter blocks over limit and recovers after the window', () => {
  let now = 0
  const limiter = createRateLimiter({ limit: 2, windowMs: 1000, now: () => now })
  assert.equal(limiter.check('a').allowed, true)
  assert.equal(limiter.check('a').allowed, true)
  const blocked = limiter.check('a')
  assert.equal(blocked.allowed, false)
  assert.ok(blocked.retryAfterMs > 0 && blocked.retryAfterMs <= 1000)
  assert.equal(limiter.check('b').allowed, true)
  now = 1001
  assert.equal(limiter.check('a').allowed, true)
})
