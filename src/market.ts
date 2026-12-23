import { costPairs, markets, type Place } from './model.ts'

export const priceCrops = ['maize', 'cowpea'] as const
export type PriceCrop = (typeof priceCrops)[number]

export const priceCropNames: Record<PriceCrop, string> = {
  maize: 'White maize',
  cowpea: 'White cowpea'
}

export const marketNames = Object.keys(markets).sort((a, b) =>
  a === 'Giwa' ? -1 : b === 'Giwa' ? 1 : a.localeCompare(b))
export const marketYears = [...new Set(marketNames.flatMap(market => Object.keys(markets[market])))]
  .sort((a, b) => Number(b) - Number(a))
export const observationCount = marketNames.reduce((sum, market) => sum + Object.keys(markets[market]).length, 0)

export function marketYearList(market: string): string[] {
  return Object.keys(markets[market] ?? {}).sort((a, b) => Number(b) - Number(a))
}

export type MarketMove = { market: string; ratio: number }

// Markets paired for one crop and June-to-October year, largest seasonal rise first.
export function marketMoves(crop: PriceCrop, year: string): MarketMove[] {
  const index = crop === 'maize' ? 0 : 1
  return marketNames.flatMap(market => {
    const pair = markets[market][year]
    return Array.isArray(pair) ? [{ market, ratio: pair[index] }] : []
  }).sort((a, b) => b.ratio - a.ratio || a.market.localeCompare(b.market))
}

// Year with the widest market coverage; ties go to the more recent year.
export function bestCoverageYear(crop: PriceCrop): string {
  return marketYears.reduce((best, year) =>
    marketMoves(crop, year).length > marketMoves(crop, best).length ? year : best, marketYears[0] ?? '')
}

export function marketSummary(market: string, crop: PriceCrop) {
  const index = crop === 'maize' ? 0 : 1
  const moves = Object.entries(markets[market] ?? {}).map(([year, pair]) => ({ year, ratio: pair[index] }))
    .sort((a, b) => Number(a.year) - Number(b.year))
  if (!moves.length) return null
  return {
    count: moves.length,
    average: moves.reduce((sum, move) => sum + move.ratio, 0) / moves.length,
    best: moves.reduce((top, move) => move.ratio > top.ratio ? move : top),
    worst: moves.reduce((low, move) => move.ratio < low.ratio ? move : low),
    latest: moves[moves.length - 1]
  }
}

export type CostShock = {
  state: Place
  rice: { before: number; after: number; ratio: number }
  soya: { before: number; after: number; ratio: number }
}

export const costShocks: CostShock[] = (Object.keys(costPairs) as Place[]).flatMap(state => {
  const pair = costPairs[state]
  const rice = pair?.rice
  const soya = pair?.soya
  if (!rice || !soya) return []
  return [{
    state,
    rice: { before: rice[0], after: rice[1], ratio: rice[1] / rice[0] },
    soya: { before: soya[0], after: soya[1], ratio: soya[1] / soya[0] }
  }]
}).sort((a, b) => a.state.localeCompare(b.state))
