import { Pause, Play, Quote } from 'lucide-react'
import { artistBySlug, type Track } from '../lib/fixtures'
import { compact, duration } from '../lib/format'
import { cdn } from '../lib/image'
import { useSession } from '../lib/session'

export function TrackRow({
  track,
  index,
  showArtist = true,
}: {
  track: Track
  index: number
  showArtist?: boolean
}) {
  const { player } = useSession()
  const artist = artistBySlug(track.artistSlug)
  const isCurrent = player.track?.id === track.id
  const isPlaying = isCurrent && player.playing

  return (
    <li
      className={`group grid grid-cols-[2rem_auto_1fr_auto] sm:grid-cols-[2rem_auto_1fr_auto_auto_auto] items-center gap-3 sm:gap-4 rounded-xl px-2 sm:px-3 py-2.5 transition ${
        isCurrent ? 'bg-ink-3' : 'hover:bg-ink-2'
      }`}
    >
      <button
        onClick={() => player.play(track.id)}
        className="grid place-items-center size-8 rounded-full text-muted group-hover:bg-sky group-hover:text-ink transition"
        aria-label={isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
      >
        {isPlaying ? (
          <Pause className="size-3.5" fill="currentColor" />
        ) : (
          <>
            <span className="num text-xs group-hover:hidden">{(index + 1).toString().padStart(2, '0')}</span>
            <Play className="size-3.5 ml-0.5 hidden group-hover:block" fill="currentColor" />
          </>
        )}
      </button>
      {artist && (
        <img src={cdn(artist.image, 80, 80)} alt="" className="size-10 rounded-md object-cover" loading="lazy" />
      )}
      <div className="min-w-0">
        <p className={`truncate text-sm font-semibold ${isCurrent ? 'text-sky' : ''}`}>{track.title}</p>
        {showArtist && <p className="truncate text-xs text-muted">{artist?.name}</p>}
        {!showArtist && <p className="truncate text-xs text-dim">{track.writers.join(', ')}</p>}
      </div>
      <span className="hidden sm:inline-flex">
        {track.lyrics ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-line px-2 py-0.5 text-[10px] uppercase tracking-wider text-sky">
            <Quote className="size-2.5" /> Synced
          </span>
        ) : null}
      </span>
      <span className="hidden sm:block num text-xs text-dim w-16 text-right">{compact(track.lifetimeStreams)}</span>
      <span className="num text-xs text-muted w-10 text-right">{duration(track.duration)}</span>
    </li>
  )
}
