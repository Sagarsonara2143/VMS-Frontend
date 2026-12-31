import { Button } from '@/shared/components/ui/button'

/** Shown when a page fails to download or render. Only a full reload retries a failed download. */
export function RouteErrorPage() {
  return (
    <main className="grid min-h-svh place-items-center bg-background p-6">
      <section role="alert" className="w-full max-w-md space-y-4 text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">This page could not be loaded</h1>
        <p className="text-sm text-muted-foreground">
          Check your connection, then reload. If you came from an email link, open that link again.
        </p>
        <Button type="button" variant="primaryAction" onClick={() => window.location.reload()}>
          Reload page
        </Button>
      </section>
    </main>
  )
}
