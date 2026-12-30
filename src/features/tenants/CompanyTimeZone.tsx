import { FormSelect } from '@/shared/components/forms/FormSelect'
import { useEffect, useState } from 'react'
import { loadTimeZones, matchTimeZone, timeZoneLabel } from './timeZones'

type Options = { selected: string; choices: { value: string; label: string }[] }

export function CompanyTimeZone({ error }: { error?: string }) {
  const [options, setOptions] = useState<Options | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    loadTimeZones(controller.signal)
      .then((zones) => {
        if (controller.signal.aborted) return
        const selected = matchTimeZone(zones, Intl.DateTimeFormat().resolvedOptions().timeZone)
        const choices = zones.map((value) => ({ value, label: timeZoneLabel(value) }))
        choices.sort((a, b) => a.label.localeCompare(b.label))
        setOptions({ selected, choices })
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })
    return () => controller.abort()
  }, [attempt])

  return (
    <div className="grid min-w-0 gap-2">
      <label htmlFor="timezone" className="text-sm font-semibold text-foreground">
        Company time zone
      </label>
      <FormSelect id="timezone" name="timezone" label="Company time zone" required
        error={error} errorId="timezone-error"
        key={options ? 'ready' : 'loading'} defaultValue={options?.selected ?? ''}
        disabled={!options}
        placeholder={failed ? 'Time zones unavailable' : options ? 'Choose a time zone' : 'Loading time zones…'}
        options={options?.choices ?? []}
        className="border-border bg-background text-base shadow-xs data-[size=default]:h-12" />

      {error && (
        <small className="text-xs font-medium text-destructive" id="timezone-error">
          {error}
        </small>
      )}
      {failed && (
        <button
          type="button"
          onClick={() => {
            setFailed(false)
            setAttempt((previous) => previous + 1)
          }}
          className="w-fit text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          Retry loading time zones
        </button>
      )}
    </div>
  )
}
