import { currencies, limitKeys, modules } from '../plans'

export function validatePlan(data: FormData, previousCode?: string) {
  const errors: Record<string, string> = {}
  const value = (key: string) => String(data.get(key) ?? '').trim()
  if (!value('name') || value('name').length > 100) errors.name = 'Enter a plan name of 1–100 characters.'
  if (!/^[a-z0-9][a-z0-9_-]{0,39}$/.test(value('code'))) errors.code = 'Use up to 40 lowercase letters, digits, hyphens or underscores.'
  else if (value('code') === previousCode) errors.code = 'Choose a new code for the revised terms.'
  const price = Number(value('price'))
  if (!value('price') || !Number.isFinite(price) || price < 0.01 || price > 999999.99 || !/^\d+(\.\d{1,2})?$/.test(value('price'))) {
    errors.price = 'Enter a price between 0.01 and 999999.99, with up to 2 decimal places.'
  }
  if (!currencies.includes(value('currency'))) errors.currency = 'Select a supported currency.'
  if (!['monthly', 'annual'].includes(value('cycle'))) errors.cycle = 'Select a billing cycle.'
  for (const field of limitKeys) {
    const number = Number(value(field))
    const min = field === 'grace_days' ? 0 : 1
    const max = field === 'grace_days' ? 30 : 2147483647
    if (!value(field) || !Number.isSafeInteger(number) || number < min || number > max) errors[field] = 'Enter a whole number between ' + min + ' and ' + max + '.'
  }
  const selected = data.getAll('modules')
  if (!selected.length || selected.some((key) => !Object.hasOwn(modules, String(key)))) errors.modules = 'Select at least one supported module.'
  return errors
}
