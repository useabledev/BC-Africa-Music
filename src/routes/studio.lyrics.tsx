import { createFileRoute } from '@tanstack/react-router'
import {
  AlertTriangle,
  Copy,
  Download,
  Eye,
  Hand,
  Minus,
  Pause,
  PenLine,
  Play,
  Plus,
  RotateCcw,
  Timer,
  Undo2,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useStudioArtist } from '../components/StudioContext'
import { draftSong, tracksFor, type Artist, type LyricLine } from '../lib/fixtures'
import { duration as fmtDuration, lrcStamp } from '../lib/format'
import { activeLine, useSession } from '../lib/session'

export const Route = createFileRoute('/studio/lyrics')({ component: LyricsStudio })

interface Song {
  id: string
  title: string
  duration: number
  lines: LyricLine[]
}

function songsFor(artist: Artist): Song[] {
  const songs: Song[] = tracksFor(artist.slug).map((t) => ({
    id: t.id,
    title: t.title,
    duration: t.duration,
    lines: t.lyrics ? t.lyrics.map((l) => ({ ...l })) : [],
  }))
  if (artist.slug === draftSong.artistSlug)
    songs.unshift({
      id: draftSong.id,
      title: draftSong.title,
      duration: draftSong.duration,
      lines: draftSong.lyrics.map((text) => ({ text, time: null })),
    })
  return songs
}

function syncState(lines: LyricLine[]) {
  const real = lines.filter((l) => l.text.trim())
  const synced = real.filter((l) => l.time !== null).length
  if (!real.length) return { label: 'No lyrics', tone: 'text-dim' }
  if (synced === real.length) return { label: 'Synced', tone: 'text-good' }
  if (synced === 0) return { label: 'Not synced', tone: 'text-warn' }
  return { label: `${synced}/${real.length} synced`, tone: 'text-sky' }
}

function LyricsStudio() {
  const artist = useStudioArtist()
  return <Workspace key={artist.slug} artist={artist} />
}

function Workspace({ artist }: { artist: Artist }) {
  const [songs, setSongs] = useState(() => songsFor(artist))
  const [songId, setSongId] = useState(songs[0]?.id)
  const song = songs.find((s) => s.id === songId)

  const updateLines = useCallback(
    (fn: (lines: LyricLine[]) => LyricLine[]) =>
      setSongs((all) => all.map((s) => (s.id === songId ? { ...s, lines: fn(s.lines) } : s))),
    [songId],
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-wide font-extrabold uppercase text-2xl sm:text-3xl">Lyrics</h1>
        <p className="text-sm text-muted mt-1">
          Write lyrics, tap along to the track to time-stamp each line, then preview them the way listeners will see them.
        </p>
      </div>

      <div className="grid lg:grid-cols-[260px_1fr] gap-6 items-start">
        <ul className="flex lg:flex-col gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 lg:mx-0 lg:px-0">
          {songs.map((s) => {
            const st = syncState(s.lines)
            return (
              <li key={s.id} className="shrink-0 lg:shrink">
                <button
                  onClick={() => setSongId(s.id)}
                  className={`w-56 lg:w-full text-left panel p-3.5 transition ${s.id === songId ? '!border-sky/40 bg-ink-3' : 'hover:bg-ink-3'}`}
                >
                  <p className="font-semibold text-sm truncate">{s.title}</p>
                  <p className="text-xs mt-1 flex justify-between">
                    <span className={st.tone}>{st.label}</span>
                    <span className="num text-dim">{fmtDuration(s.duration)}</span>
                  </p>
                </button>
              </li>
            )
          })}
        </ul>

        {song ? <Editor key={song.id} song={song} artist={artist} updateLines={updateLines} /> : null}
      </div>
    </div>
  )
}

type Mode = 'write' | 'sync' | 'preview'

function useClock(length: number) {
  const [position, setPosition] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [epoch, setEpoch] = useState(0)
  const posRef = useRef(0)
  posRef.current = position

  useEffect(() => {
    if (!playing) return
    const start = performance.now()
    const from = posRef.current
    let raf = 0
    const tick = () => {
      const next = from + (performance.now() - start) / 1000
      if (next >= length) {
        setPosition(length)
        setPlaying(false)
        return
      }
      setPosition(next)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing, length, epoch])

  return {
    position,
    playing,
    toggle: () => {
      if (posRef.current >= length) setPosition(0)
      setPlaying((p) => !p)
    },
    seek: (s: number) => {
      setPosition(Math.max(0, Math.min(length, s)))
      setEpoch((e) => e + 1)
    },
    pause: () => setPlaying(false),
  }
}

function Editor({
  song,
  artist,
  updateLines,
}: {
  song: Song
  artist: Artist
  updateLines: (fn: (lines: LyricLine[]) => LyricLine[]) => void
}) {
  const { toast } = useSession()
  const [mode, setMode] = useState<Mode>(song.lines.length ? 'sync' : 'write')
  const clock = useClock(song.duration)
  const lines = song.lines
  const syncable = useMemo(
    () => lines.map((l, i) => ({ ...l, index: i })).filter((l) => l.text.trim()),
    [lines],
  )
  const firstUnsynced = syncable.findIndex((l) => l.time === null)
  const [cursor, setCursor] = useState(firstUnsynced === -1 ? 0 : firstUnsynced)
  const history = useRef<LyricLine[][]>([])

  const stamp = useCallback(() => {
    const target = syncable[cursor]
    if (!target) return
    history.current.push(lines)
    const t = Math.round(clock.position * 10) / 10
    updateLines((ls) => ls.map((l, i) => (i === target.index ? { ...l, time: t } : l)))
    setCursor((c) => Math.min(c + 1, syncable.length))
  }, [syncable, cursor, lines, clock.position, updateLines])

  const undo = () => {
    const prev = history.current.pop()
    if (!prev) return
    updateLines(() => prev)
    setCursor((c) => Math.max(0, c - 1))
  }

  // Space stamps the next line while syncing
  useEffect(() => {
    if (mode !== 'sync') return
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return
      if (e.code === 'Space') {
        e.preventDefault()
        if (!clock.playing) clock.toggle()
        else stamp()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mode, stamp, clock])

  const onWrite = (value: string) => {
    const texts = value.split('\n')
    updateLines((old) => {
      const pool = [...old]
      return texts.map((text) => {
        const k = pool.findIndex((o) => o.text === text)
        if (k >= 0) {
          const [hit] = pool.splice(k, 1)
          return { text, time: hit.time }
        }
        return { text, time: null }
      })
    })
  }

  const nudge = (index: number, delta: number) =>
    updateLines((ls) =>
      ls.map((l, i) => (i === index && l.time !== null ? { ...l, time: Math.max(0, Math.round((l.time + delta) * 10) / 10) } : l)),
    )
  const clearTime = (index: number) =>
    updateLines((ls) => ls.map((l, i) => (i === index ? { ...l, time: null } : l)))

  const lrc = useMemo(() => {
    const head = [`[ar:${artist.name}]`, `[ti:${song.title.replace(/ \(demo\)$/, '')}]`, `[al:BC Africa Music]`, `[length:${fmtDuration(song.duration)}]`]
    const body = syncable
      .filter((l) => l.time !== null)
      .sort((a, b) => a.time! - b.time!)
      .map((l) => `${lrcStamp(l.time!)}${l.text === '♪' ? '' : l.text}`)
    return [...head, ...body].join('\n')
  }, [syncable, artist.name, song])

  const outOfOrder = new Set<number>()
  let lastT = -1
  for (const l of syncable) {
    if (l.time === null) continue
    if (l.time < lastT) outOfOrder.add(l.index)
    lastT = Math.max(lastT, l.time)
  }
  const unsyncedCount = syncable.filter((l) => l.time === null).length

  const download = () => {
    const url = URL.createObjectURL(new Blob([lrc], { type: 'text/plain' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `${song.title.replace(/\W+/g, '-')}.lrc`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="panel p-4 sm:p-6 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-full border border-line p-0.5 text-sm" role="tablist" aria-label="Lyrics mode">
          {([
            ['write', 'Write', PenLine],
            ['sync', 'Sync', Timer],
            ['preview', 'Preview', Eye],
          ] as const).map(([m, label, Icon]) => (
            <button
              key={m}
              role="tab"
              aria-selected={mode === m}
              onClick={() => setMode(m)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 transition ${mode === m ? 'bg-sky text-ink font-semibold' : 'text-muted hover:text-chrome'}`}
            >
              <Icon className="size-3.5" /> {label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button
            className="btn-ghost !px-3 !py-1.5 !text-xs"
            onClick={() => {
              void navigator.clipboard?.writeText(lrc)
              toast('LRC copied to clipboard')
            }}
          >
            <Copy className="size-3.5" /> Copy LRC
          </button>
          <button className="btn-ghost !px-3 !py-1.5 !text-xs" onClick={download}>
            <Download className="size-3.5" /> .lrc
          </button>
        </div>
      </div>

      {mode !== 'write' && <Transport song={song} clock={clock} lines={syncable} />}

      {mode === 'write' && (
        <div className="mt-5 grid md:grid-cols-[1fr_200px] gap-5">
          <label className="block">
            <span className="sr-only">Lyrics</span>
            <textarea
              value={lines.map((l) => l.text).join('\n')}
              onChange={(e) => onWrite(e.target.value)}
              placeholder={'Write one line per row.\nUse ♪ for instrumental breaks.'}
              className="field min-h-[420px] !text-base leading-8 font-medium resize-y"
              spellCheck
            />
          </label>
          <aside className="space-y-3 text-sm">
            <div className="rounded-xl border border-line bg-ink p-4">
              <p className="text-xs text-dim">Lines</p>
              <p className="num text-xl font-semibold">{syncable.length}</p>
              <p className="text-xs text-dim mt-2">Words</p>
              <p className="num text-xl font-semibold">{syncable.reduce((t, l) => t + (l.text === '♪' ? 0 : l.text.trim().split(/\s+/).length), 0)}</p>
            </div>
            <button
              className="btn-ghost w-full !text-xs"
              onClick={() => updateLines((ls) => [...ls, { text: '♪', time: null }])}
            >
              <Plus className="size-3.5" /> Add instrumental break
            </button>
            <p className="text-xs text-dim leading-relaxed">
              Timings stay attached to a line while you edit other lines. Rewording a line clears its timing so you can re-sync it.
            </p>
          </aside>
        </div>
      )}

      {mode === 'sync' && (
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-sky/25 bg-ink p-3 sm:p-4">
            <button
              onClick={() => (clock.playing ? stamp() : clock.toggle())}
              disabled={cursor >= syncable.length}
              className="btn-primary !py-3 !px-6 disabled:opacity-40 flex-1 sm:flex-none"
            >
              <Hand className="size-4" />
              {clock.playing ? 'Stamp line' : 'Start & stamp'}
              <kbd className="hidden sm:inline ml-1 rounded bg-ink/20 px-1.5 text-[10px] num">Space</kbd>
            </button>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-dim">Next line</p>
              <p className="truncate font-semibold">{syncable[cursor]?.text ?? 'All lines stamped'}</p>
            </div>
            <button className="btn-ghost !px-3 !py-2 !text-xs" onClick={undo} disabled={!history.current.length}>
              <Undo2 className="size-3.5" /> Undo
            </button>
            <button
              className="btn-ghost !px-3 !py-2 !text-xs"
              onClick={() => {
                history.current.push(lines)
                updateLines((ls) => ls.map((l) => ({ ...l, time: null })))
                setCursor(0)
                clock.seek(0)
                clock.pause()
              }}
            >
              <RotateCcw className="size-3.5" /> Start over
            </button>
          </div>

          {(unsyncedCount > 0 || outOfOrder.size > 0) && (
            <p className="text-xs flex items-center gap-2 text-warn">
              <AlertTriangle className="size-3.5" />
              {unsyncedCount > 0 && `${unsyncedCount} line${unsyncedCount > 1 ? 's' : ''} not stamped yet. `}
              {outOfOrder.size > 0 && `${outOfOrder.size} line${outOfOrder.size > 1 ? 's are' : ' is'} out of order.`}
            </p>
          )}

          <ol className="divide-y divide-line rounded-2xl border border-line overflow-hidden">
            {syncable.map((l, i) => {
              const active = activeLine(syncable, clock.position) === i
              return (
                <li
                  key={l.index}
                  className={`grid grid-cols-[5.5rem_1fr_auto] items-center gap-3 px-3 py-2.5 text-sm transition ${
                    i === cursor ? 'bg-sky/10' : active ? 'bg-ink-3' : ''
                  }`}
                >
                  <button
                    onClick={() => {
                      setCursor(i)
                      if (l.time !== null) clock.seek(l.time)
                    }}
                    className={`num text-xs text-left ${l.time === null ? 'text-dim' : outOfOrder.has(l.index) ? 'text-warn' : 'text-sky'}`}
                    title="Jump here"
                  >
                    {l.time === null ? '--:--.--' : lrcStamp(l.time).slice(1, -1)}
                  </button>
                  <span className={`truncate ${active ? 'text-chrome font-semibold' : 'text-muted'}`}>{l.text}</span>
                  <span className="flex items-center gap-0.5">
                    {l.time !== null && (
                      <>
                        <button onClick={() => nudge(l.index, -0.1)} className="p-1.5 rounded-md text-dim hover:text-chrome hover:bg-ink-3" aria-label="Nudge earlier"><Minus className="size-3" /></button>
                        <button onClick={() => nudge(l.index, 0.1)} className="p-1.5 rounded-md text-dim hover:text-chrome hover:bg-ink-3" aria-label="Nudge later"><Plus className="size-3" /></button>
                        <button onClick={() => clearTime(l.index)} className="p-1.5 rounded-md text-dim hover:text-bad hover:bg-ink-3 text-xs" aria-label="Clear timing">×</button>
                      </>
                    )}
                  </span>
                </li>
              )
            })}
          </ol>
          {!syncable.length && (
            <p className="text-sm text-muted text-center py-10">Write some lyrics first, then come back to sync them.</p>
          )}
        </div>
      )}

      {mode === 'preview' && <Preview lines={syncable} clock={clock} />}
    </section>
  )
}

function Transport({
  song,
  clock,
  lines,
}: {
  song: Song
  clock: ReturnType<typeof useClock>
  lines: (LyricLine & { index: number })[]
}) {
  const bars = useMemo(
    () =>
      Array.from({ length: 96 }, (_, i) => {
        const x = i / 96
        const env = 0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, x * 1.15))
        const n = Math.abs(Math.sin(i * 12.9898 + song.duration) * 43758.5453) % 1
        return Math.max(0.12, env * (0.45 + n * 0.55))
      }),
    [song.duration],
  )
  const progress = clock.position / song.duration

  return (
    <div className="mt-5 rounded-2xl bg-ink border border-line p-3 sm:p-4">
      <div className="flex items-center gap-3">
        <button
          onClick={clock.toggle}
          className="grid place-items-center size-11 shrink-0 rounded-full bg-sky text-ink hover:scale-105 transition"
          aria-label={clock.playing ? 'Pause' : 'Play'}
        >
          {clock.playing ? <Pause className="size-4" fill="currentColor" /> : <Play className="size-4 ml-0.5" fill="currentColor" />}
        </button>
        <div
          className="relative flex-1 h-14 cursor-pointer"
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            clock.seek(((e.clientX - r.left) / r.width) * song.duration)
          }}
          role="slider"
          aria-label="Track position"
          aria-valuemin={0}
          aria-valuemax={song.duration}
          aria-valuenow={Math.round(clock.position)}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') clock.seek(clock.position + 5)
            if (e.key === 'ArrowLeft') clock.seek(clock.position - 5)
          }}
        >
          <div className="absolute inset-0 flex items-center gap-[2px]">
            {bars.map((h, i) => (
              <span
                key={i}
                className={`flex-1 rounded-full ${i / bars.length <= progress ? 'bg-sky' : 'bg-ink-4'}`}
                style={{ height: `${h * 100}%` }}
              />
            ))}
          </div>
          {lines.map((l) =>
            l.time !== null ? (
              <span
                key={l.index}
                className="absolute -bottom-1 w-px h-2 bg-sky-soft/70"
                style={{ left: `${(l.time / song.duration) * 100}%` }}
              />
            ) : null,
          )}
        </div>
        <span className="num text-xs text-muted w-24 text-right shrink-0">
          {fmtDuration(clock.position)} / {fmtDuration(song.duration)}
        </span>
      </div>
      <p className="text-[11px] text-dim mt-2 pl-14">Practice clock — ticks marks show stamped lines. Click the waveform to jump.</p>
    </div>
  )
}

function Preview({ lines, clock }: { lines: (LyricLine & { index: number })[]; clock: ReturnType<typeof useClock> }) {
  const idx = activeLine(lines, clock.position)
  const ref = useRef<HTMLOListElement>(null)
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>(`[data-i="${idx}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [idx])

  return (
    <ol ref={ref} className="mt-5 h-[440px] overflow-y-auto no-scrollbar rounded-2xl bg-gradient-to-b from-ink-3 to-ink p-6 sm:p-10 space-y-4 [mask-image:linear-gradient(transparent,black_18%,black_82%,transparent)]">
      <li className="h-40" aria-hidden />
      {lines.map((l, i) => (
        <li key={l.index} data-i={i}>
          <button
            onClick={() => l.time !== null && clock.seek(l.time)}
            className={`text-left font-wide font-bold text-2xl sm:text-3xl leading-tight transition duration-300 ${
              i === idx ? 'text-chrome' : i < idx ? 'text-dim/60' : 'text-muted/40'
            } ${l.time === null ? 'italic' : ''}`}
          >
            {l.text}
          </button>
        </li>
      ))}
      <li className="h-40" aria-hidden />
    </ol>
  )
}
