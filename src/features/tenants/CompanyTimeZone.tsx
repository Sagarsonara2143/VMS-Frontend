import { useEffect, useState } from 'react'
import { loadTimeZones, matchTimeZone, timeZoneLabel } from './timeZones'

type Options = { selected: string; choices: { value: string; label: string }[] }

export function CompanyTimeZone({ error }: { error?: string }) {
  const [options, setOptions] = useState<Options | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    loadTimeZones(controller.signal).then(zones => {
      if (controller.signal.aborted) return
      const selected = matchTimeZone(zones, Intl.DateTimeFormat().resolvedOptions().timeZone)
      const choices = zones.map(value => ({ value, label: timeZoneLabel(value) }))
      choices.sort((a, b) => a.label.localeCompare(b.label))
      setOptions({ selected, choices })
    }).catch(() => {
      if (!controller.signal.aborted) setFailed(true)
    })
    return () => controller.abort()
  }, [attempt])

  return <div className="field">
    <label htmlFor="timezone">Company time zone</label>
    <select aria-invalid={!!error} aria-describedby={error ? 'timezone-error' : undefined} id="timezone" name="timezone" required key={options ? 'ready' : 'loading'}
      defaultValue={options?.selected ?? ''}>
      <option value="" disabled>{failed ? 'Time zones unavailable' : options ? 'Choose a time zone' : 'Loading time zones…'}</option>
      {options?.choices.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
    </select>
    {error && <small className="field-error" id="timezone-error">{error}</small>}
    {failed && <button type="button" className="text-action" onClick={() => {
      setFailed(false)
      setAttempt(previous => previous + 1)
    }}>Retry loading time zones</button>}
  </div>
}
