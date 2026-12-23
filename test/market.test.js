import test from 'node:test'
import assert from 'node:assert/strict'
import { bestCoverageYear, costShocks, marketMoves, marketNames, marketSummary, marketYears, observationCount } from '../src/market.ts'
import { markets } from '../src/model.ts'

test('market intelligence exposes every paired market observation and selects the widest comparison year', () => {
  assert.equal(marketNames.length, 16)
  assert.equal(observationCount, 129)
  assert.equal(marketYears[0], '2024')
  assert.equal(marketYears.at(-1), '2015')
  assert.equal(bestCoverageYear('maize'), '2022')
  const moves = marketMoves('maize', '2022')
  assert.equal(moves.length, 16)
  for (let i = 1; i < moves.length; i++) assert.ok(moves[i - 1].ratio >= moves[i].ratio)
  assert.equal(moves[0].market, 'Giwa')
  assert.equal(moves[0].ratio, markets.Giwa['2022'][0])
  assert.equal(moves.at(-1).market, 'Ibadan, Bodija')
  assert.equal(marketMoves('maize', '2023').length, 15)
  assert.equal(marketMoves('cowpea', '2024').length, 1)
  assert.equal(marketMoves('maize', '2017').length, 13)
})

test('market summary covers the available years for one crop', () => {
  const giwa = marketSummary('Giwa', 'maize')
  assert.ok(giwa)
  assert.equal(giwa.count, 9)
  assert.equal(giwa.latest.year, '2024')
  assert.equal(giwa.latest.ratio, markets.Giwa['2024'][0])
  assert.equal(giwa.best.year, '2019')
  assert.equal(giwa.worst.year, '2018')
  assert.ok(Math.abs(giwa.average - 8.89220573 / 9) < 1e-12)
  assert.equal(marketSummary('Missing', 'maize'), null)
})

test('rice and soya cost shocks preserve the audited 2023 to 2024 state pairs', () => {
  assert.equal(costShocks.length, 8)
  const benue = costShocks.find(row => row.state === 'Benue')
  assert.ok(benue)
  assert.deepEqual(benue.rice, { before: 480000, after: 684475, ratio: 684475 / 480000 })
  assert.deepEqual(benue.soya, { before: 415000, after: 666500, ratio: 666500 / 415000 })
  const kano = costShocks.find(row => row.state === 'Kano')
  assert.ok(kano)
  assert.ok(kano.rice.ratio > 2)
  for (const row of costShocks) {
    assert.ok(Number.isFinite(row.rice.ratio) && row.rice.ratio > 1)
    assert.ok(Number.isFinite(row.soya.ratio) && row.soya.ratio > 1)
  }
})
