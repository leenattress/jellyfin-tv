import { useState, useEffect } from 'react'

export function useNowMs(active) {
  const [nowMs, setNowMs] = useState(() => Date.now())
  useEffect(() => {
    if (!active) return
    // Deferred first tick: sync setState in an effect causes a
    // redundant render (and lint warning); the interval covers the rest.
    const initial = setTimeout(() => setNowMs(Date.now()), 0)
    const t = setInterval(() => setNowMs(Date.now()), 1000)
    return () => { clearTimeout(initial); clearInterval(t) }
  }, [active])
  return nowMs
}
