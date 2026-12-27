import type { ResetProof } from './session'

function readProof(): ResetProof | null {
  const invitation = location.hash.startsWith('#invite?')
  if (!invitation && !location.hash.startsWith('#reset?')) return null
  const values = new URLSearchParams(location.hash.slice(invitation ? 8 : 7))
  history.replaceState(null, '', location.pathname + location.search)
  return { invitation, uid: values.get('uid') ?? '', token: values.get('token') ?? '' }
}

let resetProof = readProof()

export function getResetProof() {
  return resetProof
}

export function clearResetProof() {
  resetProof = null
}

