import { Link, createFileRoute } from '@tanstack/react-router'
import {
  ArrowUpRight,
  Banknote,
  FileSignature,
  Mic2,
  Palette,
  Play,
  TrendingUp,
} from 'lucide-react'
import { TrackRow } from '../components/TrackRow'
import { artists, platforms, tracks } from '../lib/fixtures'
import { compact, usd } from '../lib/format'
import { cdn } from '../lib/image'
import { statementsForArtist } from '../lib/royalties'
import { useSession } from '../lib/session'

export const Route = createFileRoute('/')({ component: Landing })

const cities = ['Lagos', 'Kumasi', 'Durban', 'Nairobi', 'Bamako', 'Dar es Salaam']

function Landing() {
  const { player, setRole } = useSession()
  const listeners = artists.reduce((s, a) => s + a.monthlyListeners, 0)
  const topTracks = [...tracks].sort((a, b) => b.lifetimeStreams - a.lifetimeStreams).slice(0, 6)
  const lastMonth = statementsForArtist('amara-eze').at(-1)!
  const [lead, ...rest] = artists

  return (
    <>
      {/* HERO */}
      <section className="relative mx-auto max-w-7xl px-4 sm:px-6 pt-10 sm:pt-16 lg:pt-20 grid lg:grid-cols-[1.05fr_1fr] gap-12 lg:gap-8 items-center">
        <div className="relative z-10">
          <p className="eyebrow rise">Pan-African record label · est. 2020</p>
          <h1 className="mt-5 rise" style={{ animationDelay: '80ms' }}>
            <span className="block font-wide font-black uppercase text-[clamp(2.6rem,7.4vw,6.2rem)] leading-[0.88] chrome-text">
              Six cities.
            </span>
            <span className="block font-serif italic text-[clamp(2.6rem,7vw,5.8rem)] leading-[1] text-sky-soft -mt-1 sm:pl-[0.6em]">
              one sound.
            </span>
          </h1>
          <p className="mt-6 max-w-lg text-muted text-base sm:text-lg rise" style={{ animationDelay: '160ms' }}>
            BC Africa Music signs, records and pays artists from Lagos to Dar es Salaam. Stream the
            catalog with synced lyrics — or, if you’re on the roster, see every stream turn into a
            royalty statement.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 rise" style={{ animationDelay: '240ms' }}>
            <button className="btn-primary" onClick={() => player.play('trk-third-mainland')}>
              <Play className="size-4" fill="currentColor" /> Play “Third Mainland”
            </button>
            <Link to="/artists" className="btn-ghost">
              Explore the roster <ArrowUpRight className="size-4" />
            </Link>
          </div>
          <dl className="mt-12 grid grid-cols-3 max-w-md gap-6 rise" style={{ animationDelay: '320ms' }}>
            {[
              [compact(listeners), 'monthly listeners'],
              [String(artists.length), 'signed artists'],
              [String(platforms.length), 'streaming platforms'],
            ].map(([v, l]) => (
              <div key={l} className="border-l border-line pl-4">
                <dt className="sr-only">{l}</dt>
                <dd className="num text-2xl font-semibold text-chrome">{v}</dd>
                <dd className="text-xs text-dim mt-1">{l}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative rise" style={{ animationDelay: '200ms' }}>
          <div className="relative aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5] rounded-[2rem] overflow-hidden border border-line lg:rotate-[1.5deg] shadow-2xl shadow-black/60">
            <img
              src={cdn('/img/hero.png', 1100)}
              srcSet={`${cdn('/img/hero.png', 700)} 700w, ${cdn('/img/hero.png', 1100)} 1100w, ${cdn('/img/hero.png', 1600)} 1600w`}
              sizes="(min-width: 1024px) 45vw, 100vw"
              alt="A BC Africa Music artist performing to a packed crowd under blue stage lights"
              className="size-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Live · Eko Convention Centre</p>
                <p className="font-wide font-bold text-lg mt-1">Amara Eze — Third Mainland Tour</p>
              </div>
            </div>
          </div>
          {/* logo as a record sleeve */}
          <div className="absolute -left-4 sm:-left-10 -bottom-10 w-40 sm:w-56 aspect-square rounded-2xl overflow-hidden border border-sky/30 shadow-2xl shadow-black/60 -rotate-6 hidden sm:block">
            <img src={cdn('/img/bc-africa-logo.jpg', 480, 480)} alt="BC Africa Music logo" className="size-full object-cover scale-[1.35]" />
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="mt-24 border-y border-line overflow-hidden py-4 bg-ink-2/40" aria-hidden>
        <div className="marquee flex w-max gap-10 whitespace-nowrap">
          {[...cities, ...cities, ...cities, ...cities].map((c, i) => (
            <span key={i} className="flex items-center gap-10 font-wide font-bold uppercase text-2xl text-muted/60">
              {c}
              <span className="size-2 rounded-full bg-sky/50" />
            </span>
          ))}
        </div>
      </div>

      {/* ROSTER */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 mt-24">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow">The roster</p>
            <h2 className="font-wide font-extrabold uppercase text-3xl sm:text-5xl mt-3">
              Who we <span className="font-serif italic normal-case font-normal text-sky-soft">sign</span>
            </h2>
          </div>
          <Link to="/artists" className="hidden sm:inline-flex btn-ghost">All artists</Link>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-6 md:grid-rows-2">
          <ArtistTile artist={lead} className="md:col-span-3 md:row-span-2 aspect-[4/5] md:aspect-auto" big />
          {rest.slice(0, 4).map((a, i) => (
            <ArtistTile
              key={a.slug}
              artist={a}
              className={`aspect-square md:aspect-auto md:min-h-60 ${i === 0 || i === 3 ? 'md:col-span-2' : 'md:col-span-1'}`}
            />
          ))}
        </div>
      </section>

      {/* TRACKS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 mt-24 grid lg:grid-cols-[0.8fr_1.2fr] gap-10">
        <div>
          <p className="eyebrow">On rotation</p>
          <h2 className="font-wide font-extrabold uppercase text-3xl sm:text-4xl mt-3 leading-tight">
            Press play,
            <br />
            <span className="font-serif italic normal-case font-normal text-sky-soft">sing along</span>
          </h2>
          <p className="text-muted mt-5 max-w-sm">
            Tracks tagged <span className="text-sky">Synced</span> carry time-coded lyrics written and
            synced by the artists themselves in the BC Studio. Open the player’s lyrics view to follow
            along line by line.
          </p>
        </div>
        <ol className="panel p-2 sm:p-3 space-y-0.5">
          {topTracks.map((t, i) => (
            <TrackRow key={t.id} track={t} index={i} />
          ))}
        </ol>
      </section>

      {/* FOR ARTISTS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 mt-28">
        <div className="panel relative overflow-hidden p-6 sm:p-10 lg:p-14">
          <div className="absolute -right-24 -top-24 size-96 rounded-full bg-azure/20 blur-3xl" aria-hidden />
          <div className="relative grid lg:grid-cols-2 gap-12">
            <div>
              <p className="eyebrow">For signed artists</p>
              <h2 className="font-wide font-extrabold uppercase text-3xl sm:text-5xl mt-3 leading-[0.95]">
                Every stream,
                <br />
                <span className="font-serif italic normal-case font-normal text-sky-soft">accounted for.</span>
              </h2>
              <p className="text-muted mt-6 max-w-md">
                The BC Studio turns platform reports into a statement you can read: streams × rate,
                minus distribution, your contract share, recoupment and withholding — then the payout
                to your bank or mobile money wallet.
              </p>
              <Link to="/studio" className="btn-primary mt-8" onClick={() => setRole('artist')}>
                Open the Studio as an artist <ArrowUpRight className="size-4" />
              </Link>
            </div>
            <div className="space-y-3">
              <div className="rounded-2xl border border-line bg-ink p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted">Amara Eze · {lastMonth.month} statement</p>
                  <span className="inline-flex items-center gap-1 text-xs text-good"><TrendingUp className="size-3.5" /> on track</span>
                </div>
                <dl className="mt-4 space-y-2 text-sm">
                  {[
                    ['Gross from platforms', lastMonth.gross],
                    ['Distribution fee (12%)', -lastMonth.distributionFee],
                    ['Artist share (60%)', lastMonth.artistRoyalty],
                    ['Advance recoupment', -lastMonth.recouped],
                    ['Withholding tax (10%)', -lastMonth.withholding],
                  ].map(([l, v]) => (
                    <div key={l as string} className="flex justify-between gap-4">
                      <dt className="text-muted">{l}</dt>
                      <dd className="num">{usd(v as number)}</dd>
                    </div>
                  ))}
                  <div className="flex justify-between gap-4 border-t border-line pt-3 mt-3">
                    <dt className="font-semibold">Payout</dt>
                    <dd className="num font-semibold text-sky text-lg">{usd(lastMonth.payout)}</dd>
                  </div>
                </dl>
              </div>
              <ul className="grid grid-cols-2 gap-3 text-sm">
                {[
                  [Banknote, 'Payouts', 'Bank, M-Pesa, MoMo'],
                  [FileSignature, 'Contracts', 'Terms & e-sign'],
                  [Palette, 'Brand kit', 'Colours, type, press'],
                  [Mic2, 'Lyrics', 'Write & tap-sync'],
                ].map(([Icon, t, d]) => {
                  const I = Icon as typeof Banknote
                  return (
                    <li key={t as string} className="rounded-2xl border border-line bg-ink p-4">
                      <I className="size-5 text-sky" strokeWidth={1.6} />
                      <p className="font-semibold mt-3">{t as string}</p>
                      <p className="text-xs text-dim mt-0.5">{d as string}</p>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

function ArtistTile({
  artist,
  className = '',
  big = false,
}: {
  artist: (typeof artists)[number]
  className?: string
  big?: boolean
}) {
  return (
    <Link
      to="/artists/$slug"
      params={{ slug: artist.slug }}
      className={`group relative overflow-hidden rounded-3xl border border-line ${className}`}
    >
      <img
        src={cdn(artist.image, big ? 1000 : 600)}
        alt={`Portrait of ${artist.name}`}
        loading="lazy"
        className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-[1.04]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
        <p className="eyebrow !text-sky-soft">{artist.city}, {artist.country}</p>
        <p className={`font-wide font-extrabold uppercase mt-1.5 leading-none ${big ? 'text-3xl sm:text-5xl' : 'text-xl'}`}>
          {artist.name}
        </p>
        <p className="text-xs text-muted mt-2 flex items-center gap-2">
          {artist.genre}
          <span className="size-1 rounded-full bg-dim" />
          <span className="num">{compact(artist.monthlyListeners)}</span> monthly
        </p>
      </div>
      <ArrowUpRight className="absolute top-5 right-5 size-5 text-chrome opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition" />
    </Link>
  )
}
