import { useRef, useState } from 'react'
import { Input } from '../ui/input'

export function VerificationCodeInput({ error }: { error?: string }) {
  const [digits, setDigits] = useState<string[]>(Array(6).fill(''))
  const refs = useRef<Array<HTMLInputElement | null>>([])
  function update(index: number, text: string) {
    const incoming = text.replace(/\D/g, '').slice(0, 6 - index).split('')
    setDigits((previous) => {
      const next = [...previous]
      next[index] = ''
      incoming.forEach((digit, offset) => { next[index + offset] = digit })
      return next
    })
    if (incoming.length) refs.current[Math.min(index + incoming.length, 5)]?.focus()
  }
  return (
    <div className="space-y-2">
      <input type="hidden" name="verification_code" value={digits.join('')} />
      <div className="flex gap-2 sm:gap-3" role="group" aria-label="Six-digit verification code">
        {digits.map((digit, index) => (
          <Input key={index} ref={(element) => { refs.current[index] = element }}
            id={index === 0 ? 'verification_code' : undefined} aria-label={'Digit ' + (index + 1)}
            aria-invalid={!!error} aria-describedby={error ? 'verification-code-error' : undefined}
            inputMode="numeric" autoComplete={index === 0 ? 'one-time-code' : 'off'}
            value={digit} onFocus={(event) => event.target.select()}
            onChange={(event) => update(index, event.target.value)}
            onPaste={(event) => { event.preventDefault(); update(index, event.clipboardData.getData('text')) }}
            onKeyDown={(event) => {
              if (event.key === 'Backspace' && !digit && index) refs.current[index - 1]?.focus()
              if (event.key === 'ArrowLeft' && index) refs.current[index - 1]?.focus()
              if (event.key === 'ArrowRight' && index < 5) refs.current[index + 1]?.focus()
            }}
            className="h-12 w-0 min-w-0 flex-1 rounded-md text-center text-xl font-semibold tabular-nums sm:h-14" />
        ))}
      </div>
      {error && <p id="verification-code-error" className="text-xs text-destructive">{error}</p>}
    </div>
  )
}
