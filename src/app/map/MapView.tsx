'use client'

import { useRouter } from 'next/navigation'
import { Atlas } from '../../Atlas'
import { launchPlan } from '../../season'
import { useSeason } from '../Shell'

export default function MapPage() {
  const router = useRouter()
  const {plan,setPlan,ready} = useSeason()
  return <div id="atlas">
    <Atlas key={ready ? 'local':'default'} initial={plan.state || 'Benue'} launch={(state,crop) => {
      setPlan(launchPlan(plan,state,crop))
      router.push('/planner/')
    }}/>
  </div>
}
