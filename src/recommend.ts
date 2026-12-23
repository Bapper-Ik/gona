import type { compare } from './model.ts'

export type Plan = ReturnType<typeof compare>['plans'][number]
export type Verdict = 'profitable' | 'affordable-loss' | 'unaffordable'
export type Recommendation = { plan: Plan; index: number; verdict: Verdict; gap: number }

const gapOf = (p: Plan) => Math.max(0, -p.buffer, -p.remaining)

/**
 * Deterministic ranking — no invented forecasts.
 * Affordable = both base and stressed costs fit cash after reserve.
 * Order: affordable first (highest stressed margin, tie-break base margin),
 * then unaffordable by smallest cash gap.
 */
export function rankPlans(plans: Plan[]): Recommendation[] {
  const all = plans.map((plan, index) => {
    const gap = gapOf(plan)
    const verdict: Verdict = gap > 0 ? 'unaffordable' : plan.stressed >= 0 ? 'profitable' : 'affordable-loss'
    return { plan, index, verdict, gap }
  })
  return all.sort((a, b) => {
    if (a.verdict !== b.verdict) {
      const rank: Record<Verdict, number> = { profitable: 0, 'affordable-loss': 1, unaffordable: 2 }
      return rank[a.verdict] - rank[b.verdict]
    }
    if (a.verdict === 'unaffordable' && a.gap !== b.gap) return a.gap - b.gap
    return b.plan.stressed - a.plan.stressed || b.plan.margin - a.plan.margin
  })
}
