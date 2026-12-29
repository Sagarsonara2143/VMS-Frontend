import { Link } from 'react-router-dom'
import { Button } from '@/shared/components/ui/button'

export function UnauthorizedPage() {
  return (
    <section className="mx-auto my-auto w-full max-w-md space-y-4 text-center">
      <h1 className="text-3xl font-semibold tracking-tight text-foreground">Access denied</h1>
      <p className="text-sm text-muted-foreground">
        You do not have permission to view this page.
      </p>
      <Button asChild className="h-11 rounded-lg bg-primary px-6 text-primary-foreground hover:bg-primary/90">
        <Link to="/">Go to home</Link>
      </Button>
    </section>
  )
}
