import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { ArrowLeft, Heart, Play } from 'lucide-react'
import { useState } from 'react'
import { BrandKitView } from '../components/BrandKitView'
import { TrackRow } from '../components/TrackRow'
import { artistBySlug, releasesFor, tracksFor } from '../lib/fixtures'
import { compact, date } from '../lib/format'
import { cdn } from '../lib/image'
import { useSession } from '../lib/session'

export const Route = createFileRoute('/artists/$slug')({
  loader: ({ params }) => {
    const artist = artistBySlug(params.slug)
    if (!artist) throw notFound()
    return { artist }
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.artist.name} — BC Africa Music` },
          { name: 'description', content: loaderData.artist.brand.bioShort },
        ]
      : [],
  }),
  component: ArtistPage,
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-6 py-24 text-center">
      <p className="font-serif italic text-4xl">We couldn’t find that artist</p>
      <Link to="/artists" className="btn-ghost mt-8">Back to the roster</Link>
    </div>
  ),
})

function ArtistPage() {
  const { artist } = Route.useLoaderData()
  const { player, toast } = useSession()
  const [following, setFollowing] = useState(false)
  const releases = releasesFor(artist.slug)
  const artistTracks = tracksFor(artist.slug)

  return (
    <div>
      <section className="relative overflow-hidden">
        <img
          src={cdn(artist.image, 1600)}
          alt=""
          className="absolute inset-0 size-full object-cover object-top opacity-40 blur-[2px] scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/30" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 pt-8 pb-12 sm:pt-12 sm:pb-16">
          <Link to="/artists" className="inline-flex items-center gap-2 text-sm text-muted hover:text-chrome">
            <ArrowLeft className="size-4" /> Roster
          </Link>
          <div className="mt-8 grid md:grid-cols-[auto_1fr] gap-8 items-end">
            <img
              src={cdn(artist.image, 520, 520)}
              alt={`Portrait of ${artist.name}`}
              className="size-44 sm:size-60 rounded-3xl object-cover border border-line shadow-2xl shadow-black/50 rise"
            />
            <div className="rise" style={{ animationDelay: '100ms' }}>
              <p className="eyebrow">{artist.city}, {artist.country} · {artist.genre}</p>
              <h1 className="font-wide font-black uppercase text-[clamp(2.4rem,7vw,5.5rem)] leading-[0.88] mt-3 chrome-text">
                {artist.name}
              </h1>
              <p className="font-serif italic text-xl sm:text-2xl text-sky-soft mt-3">{artist.brand.tagline}</p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {artistTracks[0] && (
                  <button className="btn-primary" onClick={() => player.play(artistTracks[0].id)}>
                    <Play className="size-4" fill="currentColor" /> Play top track
                  </button>
                )}
                <button
                  className={`btn-ghost ${following ? '!border-sky/50 !text-sky' : ''}`}
                  onClick={() => {
                    setFollowing((f) => !f)
                    toast(following ? `Unfollowed ${artist.name}` : `Following ${artist.name}`)
                  }}
                  aria-pressed={following}
                >
                  <Heart className="size-4" fill={following ? 'currentColor' : 'none'} />
                  {following ? 'Following' : 'Follow'}
                </button>
                <span className="text-sm text-muted ml-1">
                  <span className="num text-chrome">{compact(artist.monthlyListeners)}</span> monthly listeners ·{' '}
                  <span className="num text-chrome">{compact(artist.followers + (following ? 1 : 0))}</span> followers
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 grid lg:grid-cols-[1.5fr_1fr] gap-10 mt-6">
        <section>
          <h2 className="font-wide font-extrabold uppercase text-xl">Releases</h2>
          <div className="mt-5 space-y-6">
            {releases.map((r) => (
              <div key={r.id} className="panel p-3 sm:p-4">
                <div className="flex items-center justify-between gap-3 px-2 pb-3 border-b border-line mb-2">
                  <div>
                    <p className="font-semibold">{r.title}</p>
                    <p className="text-xs text-dim">{r.type} · {date(r.released)}</p>
                  </div>
                  <span className="num text-[11px] text-dim">UPC {r.upc}</span>
                </div>
                <ol className="space-y-0.5">
                  {artistTracks
                    .filter((t) => t.releaseId === r.id)
                    .map((t, i) => (
                      <TrackRow key={t.id} track={t} index={i} showArtist={false} />
                    ))}
                </ol>
              </div>
            ))}
          </div>
        </section>
        <aside>
          <h2 className="font-wide font-extrabold uppercase text-xl">About</h2>
          <p className="text-muted mt-5 leading-relaxed">{artist.bio}</p>
          <dl className="mt-6 grid grid-cols-2 gap-3 text-sm">
            <div className="panel p-4"><dt className="text-dim text-xs">Signed</dt><dd className="mt-1 font-semibold">{artist.signed}</dd></div>
            <div className="panel p-4"><dt className="text-dim text-xs">Home base</dt><dd className="mt-1 font-semibold">{artist.city}</dd></div>
          </dl>
        </aside>
      </div>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 mt-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">For press & partners</p>
            <h2 className="font-wide font-extrabold uppercase text-2xl sm:text-3xl mt-2">Brand kit</h2>
          </div>
        </div>
        <div className="mt-6">
          <BrandKitView artist={artist} brand={artist.brand} />
        </div>
      </section>
    </div>
  )
}
