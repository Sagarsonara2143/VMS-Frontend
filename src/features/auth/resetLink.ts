import type { ResetProof } from './session'

function readProof(): ResetProof | null {
  if (!location.hash.startsWith('#reset?')) return null
  const values = new URLSearchParams(location.hash.slice(7))
  history.replaceState(null, '', location.pathname + location.search)
  return { uid: values.get('uid') ?? '', token: values.get('token') ?? '' }
}

let resetProof = readProof()

export function getResetProof() {
  return resetProof
}

export function clearResetProof() {
  resetProof = null
}

