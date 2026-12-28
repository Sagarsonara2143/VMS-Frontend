import { useState, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { Icon } from '../Icon'

type TextFieldProps = ComponentPropsWithoutRef<'input'> & {
  id: string
  label: string
  labelAction?: ReactNode
  error?: string
}

export function TextField({ label, labelAction, error, id, type, ...props }: TextFieldProps) {
  const [visible, setVisible] = useState(false)
  const password = type === 'password'
  const icon = password ? 'lock' : type === 'email' ? 'email' : null
  return <div className="field">
    <div className="field-title"><label htmlFor={id}>{label}</label>{labelAction}</div>
    <div className="control">
      {icon && <Icon name={icon} />}
      <input id={id} {...props} aria-invalid={error ? true : undefined}
        aria-describedby={error ? id + '-error' : props['aria-describedby']} type={password && visible ? 'text' : type} />
      {password && <button type="button" className="reveal" disabled={props.disabled}
        aria-label={visible ? 'Hide password' : 'Show password'} aria-controls={id}
        onClick={() => setVisible(!visible)}>
        <Icon name={visible ? 'hidden' : 'eye'} />
      </button>}
    </div>
    {error && <small className="field-error" id={id + '-error'}>{error}</small>}
  </div>
}
