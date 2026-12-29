import { useState, type FormEvent } from 'react'
import { TextField } from '@/shared/components/forms/TextField'
import { resumePayment } from './registration'

export function ResumePayment({ code }: { code: string }) {
  const [state, setState] = useState<'ready' | 'sending' | 'sent' | 'failed'>('ready')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (state === 'sending') return
    const email = String(new FormData(event.currentTarget).get('admin_email'))
    setState('sending')
    try {
      await resumePayment(code, email)
      setState('sent')
    } catch {
      setState('failed')
    }
  }
  return <details className="resume-payment">
    <summary>Already registered? Resume payment</summary>
    {state === 'sent' ? <p role="status">If the details match a pending registration, check your inbox for a payment link.</p>
      : <form onSubmit={submit} method="post">
        <TextField type="email" id="resume-email" label="Administrator email" name="admin_email" required maxLength={254} />
        {state === 'failed' && <p role="alert">We couldn’t process the request. Please try again later.</p>}
        <button className="text-action" disabled={state === 'sending'}>{state === 'sending' ? 'Requesting…' : 'Email a new payment link'}</button>
      </form>}
  </details>
}
