import regional from './regional.json' with {type:'json'}

// FEWS NET, Giwa: October / June wholesale prices, white maize and white cowpea.
export const historyRatios = {
  2015: [1.02549889, 0.91764706],
  2016: [1.03991597, 1.03540066],
  2018: [0.73924051, 0.63489302],
  2019: [1.29615385, 1.31818182],
  2020: [0.98058252, 1.36567164],
  2021: [0.95132743, 1.12755102],
  2022: [1.05820106, 0.96754808],
  2023: [0.92987854, 1.39835165],
  2024: [0.87140696, 1.05944673]
}

export const cropNames = {
  maize: 'White maize', cowpea: 'White cowpea', rice: 'Paddy rice', soya: 'Soya beans'
}

export type Crop = keyof typeof cropNames
export type Place = keyof typeof regional.kgPerHa
export const names = Object.keys(cropNames) as Crop[]
export const places = Object.keys(regional.kgPerHa) as Place[]
export const stateYields: Record<Place, Partial<Record<Crop, number>>> = regional.kgPerHa
export const markets: Record<string, Record<string, number[]>> = {Giwa: historyRatios, ...regional.replays}

// NAERLS 2024 wet-season tables 10.1a/b, 10.2a/b, 10.3a/b, 10.7.
// State-level production costs, NGN/ha [2023, 2024]. No imputed values.
export const costPairs: Partial<Record<Place, Partial<Record<Crop, [number,number]>>>> = {
  Benue: {rice:[480000,684475], soya:[415000,666500]},
  FCT: {rice:[580000,600730], soya:[495000,540000]},
  Gombe: {rice:[300000,450000], soya:[150000,200000]},
  Kano: {rice:[324000,847000], soya:[170000,350000]},
  Nasarawa: {rice:[472000,800000], soya:[182000,230000]},
  Oyo: {rice:[450000,600000], soya:[360000,420000]},
  Plateau: {rice:[340000,544000], soya:[120000,268000]},
  Taraba: {rice:[370000,400000], soya:[300000,330000]}
}

export type Factors = {
  kind: 'cost' | 'price'
  label: string
  changes: Partial<Record<Crop, number>>
}

export function scenarioFactors(replay: string): Factors | null {
  if (!replay) return null
  const [market, year] = replay.includes(':') ? replay.split(':') : ['Giwa', replay]
  if (market === 'cost') {
    const pairs = costPairs[year as Place]
    if (!pairs || !Object.hasOwn(costPairs, year)) return null
    const changes = Object.entries(pairs).map(([crop,[before,after]]) => [crop,after/before])
    return {kind:'cost',label:`${year} · 2023 to 2024`,changes:Object.fromEntries(changes)}
  }
  const pair = markets[market]?.[year]
  if (!Array.isArray(pair)) return null
  const [maize,cowpea] = pair
  return {kind:'price',label:`${market} · June to October ${year}`,changes:{maize,cowpea}}
}

// Illustrative budgets only. Rice yield and buyer offer both refer to unmilled paddy.
export const example = {
  area: 2, cash: 1200000, reserve: 0,
  maizeCost: 650000, maizeKg: 1800, maizeQuote: 47000, maizeBag: 100, maizeFee: 20,
  cowpeaCost: 450000, cowpeaKg: 650, cowpeaQuote: 85000, cowpeaBag: 100, cowpeaFee: 0,
  riceCost: 800000, riceKg: 2200, riceQuote: 48000, riceBag: 100, riceFee: 20,
  soyaCost: 500000, soyaKg: 1000, soyaQuote: 70000, soyaBag: 100, soyaFee: 10,
  price: -20, harvest: -20, expenses: 10
}

export type Inputs = typeof example
export type Land = Partial<Record<Crop,number>>

// Divide four equal plots among the selected crops, including single-crop plans.
function splits(names: Crop[], remaining = 4): Land[] {
  const [first, ...rest] = names
  if (!rest.length) return [{[first]: remaining}]
  const result: Land[] = []
  for (let i = 0; i <= remaining; i++) {
    for (const other of splits(rest, remaining-i)) result.push({[first]: i, ...other})
  }
  return result
}

export function compare(input: Inputs, replay = '', names: Crop[] = ['maize','cowpea']) {
  const {area, cash, reserve, price, harvest, expenses} = input
  const factors = scenarioFactors(replay)
  const crops = names.map(name => {
    const cost = input[`${name}Cost`]
    const kg = input[`${name}Kg`]
    const weight = input[`${name}Bag`]
    const fee = input[`${name}Fee`]
    const net = input[`${name}Quote`]/weight - fee
    // Integer kobo and tenths of a kg keep exact whole-naira offers from rounding up twice.
    const breakEven = kg ? Math.ceil(
      (cost * 100 + Math.round(fee * 100) * kg) * Math.round(weight * 10) / (kg * 1000)
    ) : null
    const change = factors?.changes[name] ?? 1
    const salesFactor = !factors ? (100+price)*(100+harvest)/10000 : factors.kind === 'price' ? change : 1
    const costFactor = !factors ? (100+expenses)/100 : factors.kind === 'cost' ? change : 1
    return {name, cost, breakEven, sales: kg*net, stressed: kg*net*salesFactor, stressedCost: cost*costFactor}
  })
  // Input hectares have two decimal places; a quarter plot is a multiple of 1/400 ha.
  // Sum the whole plot units before dividing so half-naira ties round consistently.
  const hundredths = Math.round(area*100)
  const plans = splits(names).map(parts => {
    const units = (name:Crop)=>hundredths*(parts[name]??0)
    const land: Land = Object.fromEntries(names.map(name => [name, units(name)/400]))
    const total = (key: 'cost'|'stressedCost'|'sales'|'stressed') =>
      crops.reduce((sum,crop) => sum + crop[key]*units(crop.name), 0)
    const rawCost = total('cost')
    const cost = Math.round(rawCost/400)
    const stressedCost = Math.round(factors?total('stressedCost')/400:rawCost*(100+expenses)/40000)
    const rawSales = total('sales')
    const stressedSales = Math.round(factors?total('stressed')/400:rawSales*(100+price)*(100+harvest)/4000000)
    return {land, cost, stressedCost,
      margin: Math.round(rawSales/400)-cost, stressed: stressedSales-stressedCost,
      buffer: cash-reserve-cost, remaining: cash-reserve-stressedCost}
  })
  if (names.length > 2) {
    const diversity = (land: Land) => Object.values(land).filter(Boolean).length
    plans.sort((a,b) => diversity(b.land)-diversity(a.land))
  }
  return {plans, crops, factors}
}
