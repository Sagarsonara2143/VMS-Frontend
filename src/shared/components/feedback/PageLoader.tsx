export function PageLoader({ label = 'Loading…' }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[16rem] items-center justify-center p-6 text-sm text-muted-foreground"
    >
      {label}
    </div>
  )
}
