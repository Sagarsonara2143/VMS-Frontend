import { Eye, EyeOff, FilePenLine, Power, Star, StarOff } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import type { Plan } from '../client'

type Props = {
  plan: Plan
  busy: boolean
  revise: () => void
  update: (plan: Plan) => void
}

export function PlanActions({ plan, busy, revise, update }: Props) {
  return (
    <>
      {plan.is_available && (
        <Button size="sm" type="button" variant="outline" disabled={busy} onClick={revise}>
          <FilePenLine />Revise terms
        </Button>
      )}
      {plan.is_available && (
        <Button size="sm" type="button" variant="ghost" disabled={busy}
          onClick={() => update({ ...plan, is_visible: !plan.is_visible })}>
          {plan.is_visible ? <><EyeOff />Hide</> : <><Eye />Publish</>}
        </Button>
      )}
      {plan.is_available && (
        <Button size="sm" type="button" variant="ghost" disabled={busy}
          onClick={() => update({ ...plan, featured: !plan.featured })}>
          {plan.featured ? <><StarOff />Unfeature</> : <><Star />Feature</>}
        </Button>
      )}
      <Button type="button" size="sm" variant="ghost" disabled={busy}
        className={plan.is_available ? 'ml-auto text-destructive' : 'ml-auto text-primary'}
        onClick={() => update({ ...plan, is_available: !plan.is_available })}>
        <Power />{plan.is_available ? 'Disable' : 'Enable'}
      </Button>
    </>
  )
}
