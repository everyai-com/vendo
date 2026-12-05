"use client"
// Posthorse product analytics (https://posthorse.everyai-com.workers.dev),
// loaded lazily from the Posthorse host so it stays out of the bundle.
// Privacy: users are identified by their opaque session subject only (never
// email or name). Recordings mask all text and inputs (SDK default), and
// forms, tables, dialogs and grids are blocked outright.
import { useEffect } from "react"

const HOST = "https://posthorse.everyai-com.workers.dev"
const KEY = process.env.NEXT_PUBLIC_POSTHORSE_KEY ?? "phi_130226a1e4a038d35cb05700e2fa6bf2"
const BLOCK_SELECTOR = "form,input,select,textarea,table,[role=dialog],[role=grid]"
const IDENTIFIED = "ph_identified"

interface Posthorse {
  init(o: Record<string, unknown>): void
  identify(id: string): void
  reset(): void
}
type PosthorseWindow = Window & { posthorse?: Posthorse; __posthorse?: Promise<Posthorse | undefined> }

function load(): Promise<Posthorse | undefined> {
  const w = window as PosthorseWindow
  w.__posthorse ??= new Promise((resolve) => {
    const s = document.createElement("script")
    s.src = `${HOST}/sdk/posthorse.min.js`
    s.async = true
    s.onload = () => {
      w.posthorse?.init({ host: HOST, key: KEY, record: { blockSelector: BLOCK_SELECTOR } })
      resolve(w.posthorse)
    }
    s.onerror = () => resolve(undefined)
    document.head.appendChild(s)
  })
  return w.__posthorse
}

/** Loads Posthorse; identifies the signed-in user, resets after sign-out. */
export function Analytics({ userId }: { userId?: string }) {
  useEffect(() => {
    if (!KEY.startsWith("phi_")) return
    void load().then((ph) => {
      if (!ph) return
      const previous = localStorage.getItem(IDENTIFIED)
      if (userId) {
        if (previous && previous !== userId) ph.reset()
        ph.identify(userId)
        localStorage.setItem(IDENTIFIED, userId)
      } else if (previous) {
        ph.reset()
        localStorage.removeItem(IDENTIFIED)
      }
    })
  }, [userId])
  return null
}
