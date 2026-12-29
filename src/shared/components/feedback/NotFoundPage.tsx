import { Link } from 'react-router-dom'
import { Button } from '@/shared/components/ui/button'

export function NotFoundPage() {
  return (
    <section className="mx-auto my-auto w-full max-w-md space-y-4 text-center">
      <h1 className="text-3xl font-semibold tracking-tight text-foreground">Page not found</h1>
      <p className="text-sm text-muted-foreground">
        The page you requested does not exist or has moved.
      </p>
      <Button asChild className="h-11 rounded-lg bg-primary px-6 text-primary-foreground hover:bg-primary/90">
        <Link to="/">Return to VMS</Link>
      </Button>
    </section>
  )
}
