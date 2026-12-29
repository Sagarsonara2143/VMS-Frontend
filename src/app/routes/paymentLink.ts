let capturedToken: string | null = null

export function readSubscribeHash(): string | null {
  if (!location.hash.startsWith('#subscribe?')) return null
  const token = new URLSearchParams(location.hash.slice(11)).get('token')
  if (token) {
    capturedToken = token
    history.replaceState(null, '', location.pathname + location.search)
  }
  return token
}

export function getPaymentToken(): string | null {
  return capturedToken
}

export function clearPaymentToken(): void {
  capturedToken = null
}
