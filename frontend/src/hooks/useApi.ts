import { useEffect, useState } from 'react'

export type ApiState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: Error }

/**
 * 컴포넌트가 화면에 나타날 때 API를 한 번 호출하고 상태(loading/success/error)를 돌려줍니다.
 * 화면을 벗어나면 요청을 취소(AbortController)해서, 끝난 화면의 상태를 바꾸지 않게 합니다.
 */
export function useApi<T>(fetcher: (signal: AbortSignal) => Promise<T>): ApiState<T> {
  const [state, setState] = useState<ApiState<T>>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()

    fetcher(controller.signal)
      .then((data) => setState({ status: 'success', data }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setState({ status: 'error', error: error instanceof Error ? error : new Error(String(error)) })
      })

    return () => controller.abort()
  }, [fetcher])

  return state
}
