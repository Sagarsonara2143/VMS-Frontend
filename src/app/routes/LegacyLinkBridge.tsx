import { useEffect } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { getResetProof } from '@/features/auth/resetLink'
import { readSubscribeHash } from './paymentLink'

/**
 * Preserves legacy backend-generated hash links without backend changes.
 * Sensitive tokens are captured into memory and stripped from the visible URL
 * before redirecting to the matching React Router path.
 */
export function LegacyLinkBridge() {
  const navigate = useNavigate()

  useEffect(() => {
    function handleHash() {
      const hash = location.hash

      if (hash === '#billing/return') {
        history.replaceState(null, '', location.pathname + location.search)
        navigate('/billing/return', { replace: true })
        return
      }
      if (hash === '#billing/cancel') {
        history.replaceState(null, '', location.pathname + location.search)
        navigate('/billing/cancel', { replace: true })
        return
      }
      if (hash === '#register') {
        history.replaceState(null, '', location.pathname + location.search)
        navigate('/register', { replace: true })
        return
      }
      if (readSubscribeHash()) {
        navigate('/subscribe', { replace: true })
        return
      }
      const proof = getResetProof()
      if (proof && (location.pathname === '/' || location.pathname === '/login')) {
        navigate(proof.invitation ? '/invite' : '/reset-password', { replace: true })
      }
    }

    handleHash()
    window.addEventListener('hashchange', handleHash)
    return () => window.removeEventListener('hashchange', handleHash)
  }, [navigate])

  return <Outlet />
}
