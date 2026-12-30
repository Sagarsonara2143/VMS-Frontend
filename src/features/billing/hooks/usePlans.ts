import { useEffect, useState } from 'react'
import { readCatalog } from '../plans'
import { errorText } from './useBillingAction'

type Result = Awaited<ReturnType<typeof readCatalog>>
type Load = { key: string; data?: Result; failure?: string }

export function usePlans(page?: number) {
  const [revision, setRevision] = useState(0)
  const [load, setLoad] = useState<Load>()
  const key = [page, revision].join(':')
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    readCatalog(signal, page).then(
      (data) => { if (!signal.aborted) setLoad({ key, data }) },
      (cause) => { if (!signal.aborted) setLoad({ key, failure: errorText(cause) }) },
    )
    return () => controller.abort()
  }, [key, page])
  const current = load?.key === key ? load : undefined
  return {
    plans: current?.data?.results,
    hasNext: current?.data?.has_next,
    failure: current?.failure,
    retry: () => setRevision((value) => value + 1),
  }
}
