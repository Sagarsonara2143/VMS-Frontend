import type { ComponentPropsWithoutRef } from 'react'

type TextFieldProps = ComponentPropsWithoutRef<'input'> & {
  id: string
  label: string
}

export function TextField({ label, id, ...props }: TextFieldProps) {
  return (
    <label className="field" htmlFor={id}>
      {label}
      <input id={id} {...props} />
    </label>
  )
}
