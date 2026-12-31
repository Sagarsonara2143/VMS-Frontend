import { useEffect, useEffectEvent, useId, type ComponentProps } from 'react'
import { SearchInput } from './SearchInput'

type Props = Omit<ComponentProps<typeof SearchInput>, 'value' | 'onChange'> & {
  value: string
  appliedValue: string
  onValueChange: (value: string) => void
  onSearch: (value: string) => void
}

export function SearchForm({ value, appliedValue, onValueChange, onSearch, disabled, ...input }: Props) {
  const hintId = useId()
  const term = value.trim()
  const needsMore = term.length === 1 && term !== appliedValue
  const search = useEffectEvent(() => onSearch(term))

  useEffect(() => {
    if (disabled || needsMore || term === appliedValue) return
    const timer = window.setTimeout(search, term ? 500 : 0)
    return () => window.clearTimeout(timer)
  }, [disabled, needsMore, term, appliedValue])

  return <form role="search" className="min-w-0 basis-full @xl:max-w-96 @xl:flex-1"
    onSubmit={event => { event.preventDefault(); if (!disabled) onSearch(term) }}>
    <SearchInput {...input} disabled={disabled} value={value} onChange={event => onValueChange(event.target.value)}
      aria-describedby={needsMore ? hintId : undefined} />
    {needsMore && <p id={hintId} role="status" className="mt-2 text-xs text-muted-foreground">Type another character or press Enter to search.</p>}
  </form>
}
