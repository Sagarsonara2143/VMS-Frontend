import { Link } from 'react-router-dom'
import { ChoosePlan } from '../ChoosePlan'

type ChoosePlanPageProps = {
  token: string | null
  justVerified?: boolean
}

export function ChoosePlanPage({ token, justVerified = false }: ChoosePlanPageProps) {
  if (!token) {
    return (
      <section className="mx-auto my-auto w-full max-w-md space-y-4 text-center">
        <h1 className="text-2xl font-semibold text-foreground">Payment link required</h1>
        <p className="text-sm text-muted-foreground">
          Open the latest payment link in your registration email to choose a plan.
        </p>
        <Link to="/login" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
          Back to sign in
        </Link>
      </section>
    )
  }

  return <ChoosePlan token={token} justVerified={justVerified} />
}
