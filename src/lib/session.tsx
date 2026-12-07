import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { tracks, type Role, type Track } from './fixtures'

/**
 * Client-side session for the preview: the active role, the shared player
 * and toasts. The role switcher stands in for real sign-in until the
 * authentication milestone lands (see PLAN.md).
 */

interface Toast {
  id: number
  message: string
}

interface SessionValue {
  role: Role
  setRole: (role: Role) => void
  toast: (message: string) => void
  toasts: Toast[]
  player: {
    track: Track | null
    playing: boolean
    position: number
    lyricsOpen: boolean
    play: (trackId: string) => void
    toggle: () => void
    seek: (seconds: number) => void
    setLyricsOpen: (open: boolean) => void
    close: () => void
  }
}

const SessionContext = createContext<SessionValue | null>(null)

export function SessionProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<Role>('listener')
  const [toasts, setToasts] = useState<Toast[]>([])
  const [trackId, setTrackId] = useState<string | null>(null)
  const [playing, setPlaying] = useState(false)
  const [position, setPosition] = useState(0)
  const [lyricsOpen, setLyricsOpen] = useState(false)
  const [epoch, setEpoch] = useState(0)
  const nextToast = useRef(1)

  const track = useMemo(() => tracks.find((t) => t.id === trackId) ?? null, [trackId])

  // restore the role chosen earlier in this browser
  useEffect(() => {
    const saved = window.localStorage.getItem('bcam-role')
    if (saved === 'artist' || saved === 'admin' || saved === 'listener') setRoleState(saved)
  }, [])

  const setRole = useCallback((next: Role) => {
    setRoleState(next)
    window.localStorage.setItem('bcam-role', next)
  }, [])

  const toast = useCallback((message: string) => {
    const id = nextToast.current++
    setToasts((t) => [...t, { id, message }])
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200)
  }, [])

  // simulated playback clock — audio streaming arrives with the media milestone
  useEffect(() => {
    if (!playing || !track) return
    const started = performance.now()
    const from = position
    const timer = window.setInterval(() => {
      const next = from + (performance.now() - started) / 1000
      if (next >= track.duration) {
        setPosition(track.duration)
        setPlaying(false)
      } else setPosition(next)
    }, 100)
    return () => window.clearInterval(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, track, epoch])

  const player = useMemo(
    () => ({
      track,
      playing,
      position,
      lyricsOpen,
      setLyricsOpen,
      play: (id: string) => {
        if (id === trackId) {
          setPlaying((p) => !p)
          return
        }
        setTrackId(id)
        setPosition(0)
        setPlaying(true)
      },
      toggle: () => {
        if (track && position >= track.duration) setPosition(0)
        setPlaying((p) => !p)
      },
      seek: (s: number) => {
        setPosition(Math.max(0, Math.min(s, track?.duration ?? 0)))
        setEpoch((e) => e + 1)
      },
      close: () => {
        setPlaying(false)
        setTrackId(null)
        setLyricsOpen(false)
      },
    }),
    [track, trackId, playing, position, lyricsOpen],
  )

  return (
    <SessionContext.Provider value={{ role, setRole, toast, toasts, player }}>
      {children}
    </SessionContext.Provider>
  )
}

export function useSession() {
  const ctx = useContext(SessionContext)
  if (!ctx) throw new Error('useSession must be used inside SessionProvider')
  return ctx
}

/** Index of the lyric line active at `position`. */
export function activeLine(lines: { time: number | null }[], position: number) {
  let idx = -1
  lines.forEach((l, i) => {
    if (l.time !== null && l.time <= position) idx = i
  })
  return idx
}

export function useMounted() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted
}
