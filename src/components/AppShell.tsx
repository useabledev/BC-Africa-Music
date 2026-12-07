import { Link, useRouterState } from '@tanstack/react-router'
import {
  Disc3,
  Home,
  LayoutDashboard,
  Mic2,
  Pause,
  Play,
  ShieldCheck,
  Users,
  X,
  ChevronDown,
  Quote,
} from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { artistBySlug, type Role } from '../lib/fixtures'
import { duration } from '../lib/format'
import { cdn } from '../lib/image'
import { SessionProvider, activeLine, useSession } from '../lib/session'

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <div className="min-h-dvh flex flex-col">
        <Header />
        <main className="flex-1 pb-36 md:pb-28">{children}</main>
        <Footer />
        <PlayerBar />
        <MobileNav />
        <Toasts />
      </div>
    </SessionProvider>
  )
}

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-baseline gap-1.5 leading-none ${className}`}>
      <span className="font-serif italic text-[1.35em] chrome-text">BC</span>
      <span className="font-wide font-extrabold text-[1em] chrome-text tracking-tight">
        AFRICA
      </span>
      <span className="font-serif italic text-[1.2em] chrome-text">Music</span>
    </span>
  )
}

const roleLabels: Record<Role, { label: string; hint: string }> = {
  listener: { label: 'Listener', hint: 'Stream, follow artists, read lyrics' },
  artist: { label: 'Artist', hint: 'Royalties, payouts, contracts, lyrics' },
  admin: { label: 'Admin', hint: 'Run the label, approve payouts, manage roles' },
}

function RoleSwitcher() {
  const { role, setRole, toast } = useSession()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('mousedown', close)
    return () => window.removeEventListener('mousedown', close)
  }, [open])

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full border border-line bg-ink-2 pl-3 pr-2 py-1.5 text-xs hover:border-sky/40 transition focus-visible:outline-2 focus-visible:outline-sky"
      >
        <span className="text-muted hidden sm:inline">Viewing as</span>
        <span className="font-semibold text-sky">{roleLabels[role].label}</span>
        <ChevronDown className="size-3.5 text-muted" />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-72 panel bg-ink-2 p-1.5 shadow-2xl shadow-black/40 z-50 rise"
          style={{ animationDuration: '0.25s' }}
        >
          <p className="px-3 pt-2 pb-1 text-[11px] text-dim">
            Preview the app as each role. Sign-in arrives in a later release.
          </p>
          {(Object.keys(roleLabels) as Role[]).map((r) => (
            <button
              key={r}
              role="menuitemradio"
              aria-checked={role === r}
              onClick={() => {
                setRole(r)
                setOpen(false)
                toast(`Now viewing as ${roleLabels[r].label}`)
              }}
              className={`w-full text-left rounded-xl px-3 py-2.5 transition ${
                role === r ? 'bg-ink-4' : 'hover:bg-ink-3'
              }`}
            >
              <span className="flex items-center justify-between text-sm font-semibold">
                {roleLabels[r].label}
                {role === r && <span className="size-1.5 rounded-full bg-sky" />}
              </span>
              <span className="block text-xs text-muted">{roleLabels[r].hint}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function useNavItems() {
  const { role } = useSession()
  return [
    { to: '/', label: 'Home', icon: Home, show: true },
    { to: '/artists', label: 'Artists', icon: Users, show: true },
    { to: '/studio', label: 'Studio', icon: LayoutDashboard, show: role !== 'listener' },
    { to: '/studio/lyrics', label: 'Lyrics', icon: Mic2, show: role !== 'listener' },
    { to: '/admin', label: 'Admin', icon: ShieldCheck, show: role === 'admin' },
  ].filter((i) => i.show)
}

function Header() {
  const items = useNavItems()
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/75 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center gap-6">
        <Link to="/" className="text-lg sm:text-xl shrink-0" aria-label="BC Africa Music home">
          <Wordmark />
        </Link>
        <nav className="hidden md:flex items-center gap-1 text-sm">
          {items
            .filter((i) => i.to !== '/studio/lyrics')
            .map((i) => (
              <Link
                key={i.to}
                to={i.to}
                activeOptions={{ exact: i.to === '/' }}
                className="rounded-full px-3.5 py-1.5 text-muted hover:text-chrome transition data-[status=active]:text-chrome data-[status=active]:bg-ink-3"
              >
                {i.label}
              </Link>
            ))}
        </nav>
        <div className="ml-auto">
          <RoleSwitcher />
        </div>
      </div>
    </header>
  )
}

function MobileNav() {
  const items = useNavItems()
  return (
    <nav
      aria-label="Primary"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-line bg-ink/90 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="flex justify-around">
        {items.map((i) => (
          <li key={i.to} className="flex-1">
            <Link
              to={i.to}
              activeOptions={{ exact: i.to === '/' || i.to === '/studio' }}
              className="flex flex-col items-center gap-1 py-2.5 text-[10px] text-dim data-[status=active]:text-sky"
            >
              <i.icon className="size-5" strokeWidth={1.6} />
              {i.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function PlayerBar() {
  const { player } = useSession()
  const { track, playing, position } = player
  if (!track) return null
  const artist = artistBySlug(track.artistSlug)
  const progress = (position / track.duration) * 100

  return (
    <>
      <div className="fixed inset-x-0 bottom-[60px] md:bottom-0 z-40 px-2 md:px-4 pb-2 md:pb-4 pointer-events-none">
        <div className="mx-auto max-w-5xl panel bg-ink-3/95 backdrop-blur-xl shadow-2xl shadow-black/50 pointer-events-auto overflow-hidden">
          <input
            type="range"
            min={0}
            max={track.duration}
            step={0.1}
            value={position}
            onChange={(e) => player.seek(Number(e.target.value))}
            aria-label="Seek"
            className="block w-full h-1 appearance-none bg-ink-4 cursor-pointer accent-sky"
            style={{
              background: `linear-gradient(90deg, var(--color-sky) ${progress}%, var(--color-ink-4) ${progress}%)`,
            }}
          />
          <div className="flex items-center gap-3 p-2.5 pr-3">
            {artist && (
              <img
                src={cdn(artist.image, 96, 96)}
                alt=""
                className="size-11 rounded-lg object-cover"
              />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold flex items-center gap-2">
                {playing && (
                  <span className="eq hidden sm:inline-flex items-end" aria-hidden>
                    <span />
                    <span />
                    <span />
                  </span>
                )}
                {track.title}
              </p>
              <p className="truncate text-xs text-muted">
                {artist?.name} ·{' '}
                <span className="num">
                  {duration(position)} / {duration(track.duration)}
                </span>
              </p>
            </div>
            <button
              onClick={() => player.setLyricsOpen(!player.lyricsOpen)}
              className={`hidden sm:inline-flex btn-ghost !px-3 !py-1.5 text-xs ${player.lyricsOpen ? '!bg-ink-4 !border-sky/40' : ''}`}
              aria-pressed={player.lyricsOpen}
            >
              <Quote className="size-3.5" /> Lyrics
            </button>
            <button
              onClick={() => player.setLyricsOpen(!player.lyricsOpen)}
              className="sm:hidden p-2 text-muted"
              aria-label="Show lyrics"
            >
              <Quote className="size-4" />
            </button>
            <button
              onClick={player.toggle}
              className="grid place-items-center size-10 rounded-full bg-sky text-ink hover:scale-105 transition"
              aria-label={playing ? 'Pause' : 'Play'}
            >
              {playing ? <Pause className="size-4" fill="currentColor" /> : <Play className="size-4 ml-0.5" fill="currentColor" />}
            </button>
            <button onClick={player.close} className="p-2 text-dim hover:text-chrome" aria-label="Close player">
              <X className="size-4" />
            </button>
          </div>
        </div>
      </div>
      {player.lyricsOpen && <LyricsSheet />}
    </>
  )
}

function LyricsSheet() {
  const { player } = useSession()
  const { track, position } = player
  const listRef = useRef<HTMLOListElement>(null)
  const lines = track?.lyrics ?? []
  const idx = activeLine(lines, position)

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-line="${idx}"]`)
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [idx])

  if (!track) return null
  const artist = artistBySlug(track.artistSlug)

  return (
    <div
      className="fixed inset-x-0 top-16 bottom-[136px] md:bottom-[92px] z-30 bg-ink/95 backdrop-blur-2xl rise"
      style={{ animationDuration: '0.35s' }}
      role="dialog"
      aria-label={`Lyrics for ${track.title}`}
    >
      {artist && (
        <img
          src={cdn(artist.image, 900)}
          alt=""
          className="absolute inset-0 size-full object-cover opacity-[0.12] blur-2xl"
        />
      )}
      <div className="relative mx-auto max-w-3xl h-full flex flex-col px-6">
        <div className="flex items-center justify-between py-5">
          <div>
            <p className="eyebrow">Synced lyrics</p>
            <p className="text-sm text-muted mt-1">
              {track.title} — {artist?.name}
            </p>
          </div>
          <button onClick={() => player.setLyricsOpen(false)} className="btn-ghost !px-3 !py-1.5 text-xs">
            <X className="size-3.5" /> Close
          </button>
        </div>
        {lines.length ? (
          <ol ref={listRef} className="flex-1 overflow-y-auto no-scrollbar py-[30vh] space-y-5">
            {lines.map((l, i) => (
              <li key={i} data-line={i}>
                <button
                  onClick={() => l.time !== null && player.seek(l.time)}
                  className={`text-left font-wide font-bold text-2xl sm:text-4xl leading-tight transition duration-300 ${
                    i === idx
                      ? 'text-chrome scale-100'
                      : i < idx
                        ? 'text-dim/70'
                        : 'text-muted/50 hover:text-muted'
                  }`}
                  style={{ transformOrigin: 'left center' }}
                >
                  {l.text}
                </button>
              </li>
            ))}
          </ol>
        ) : (
          <div className="flex-1 grid place-items-center text-center">
            <div>
              <Disc3 className="size-10 text-sky mx-auto mb-4" strokeWidth={1.2} />
              <p className="font-serif italic text-3xl">No lyrics for this one yet</p>
              <p className="text-muted text-sm mt-2 max-w-sm">
                {artist?.name.split(' ')[0]} hasn’t synced lyrics for “{track.title}”. They appear here line by line once published from the Studio.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function Toasts() {
  const { toasts } = useSession()
  return (
    <div
      aria-live="polite"
      className="fixed top-20 right-4 z-50 flex flex-col gap-2 items-end pointer-events-none"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="rise panel bg-ink-3 px-4 py-3 text-sm shadow-xl shadow-black/40 border-sky/30"
          style={{ animationDuration: '0.3s' }}
        >
          {t.message}
        </div>
      ))}
    </div>
  )
}

function Footer() {
  const { pathname } = useRouterState({ select: (s) => s.location })
  if (pathname.startsWith('/studio') || pathname.startsWith('/admin')) return null
  return (
    <footer className="border-t border-line mt-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 pb-40 md:pb-32 grid gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Wordmark className="text-2xl" />
          <p className="text-sm text-muted mt-4 max-w-sm">
            A pan-African record label. Recorded in Lagos, Kumasi, Durban, Nairobi, Bamako and Dar es Salaam — heard everywhere.
          </p>
        </div>
        <div className="text-sm space-y-2">
          <p className="eyebrow mb-3">Label</p>
          <Link to="/artists" className="block text-muted hover:text-chrome">Artist catalog</Link>
          <Link to="/studio" className="block text-muted hover:text-chrome">Artist studio</Link>
          <Link to="/admin" className="block text-muted hover:text-chrome">Label admin</Link>
        </div>
        <div className="text-sm space-y-2">
          <p className="eyebrow mb-3">Contact</p>
          <p className="text-muted">demos@bcafricamusic.com</p>
          <p className="text-muted">Victoria Island, Lagos</p>
          <p className="text-dim text-xs pt-4">© 2026 BC Africa Music</p>
        </div>
      </div>
    </footer>
  )
}
