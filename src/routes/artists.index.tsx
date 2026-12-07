import { Link, createFileRoute } from '@tanstack/react-router'
import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { artists, releasesFor, tracksFor } from '../lib/fixtures'
import { compact } from '../lib/format'
import { cdn } from '../lib/image'

export const Route = createFileRoute('/artists/')({
  component: Catalog,
  head: () => ({ meta: [{ title: 'Artists — BC Africa Music' }] }),
})

const countries = ['All', ...Array.from(new Set(artists.map((a) => a.country)))]

function Catalog() {
  const [query, setQuery] = useState('')
  const [country, setCountry] = useState('All')

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return artists.filter(
      (a) =>
        (country === 'All' || a.country === country) &&
        (!q || `${a.name} ${a.genre} ${a.city}`.toLowerCase().includes(q)),
    )
  }, [query, country])

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-10 sm:pt-14">
      <p className="eyebrow">Artist catalog</p>
      <div className="mt-3 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <h1 className="font-wide font-black uppercase text-4xl sm:text-6xl leading-[0.9]">
          The <span className="font-serif italic normal-case font-normal text-sky-soft">roster</span>
        </h1>
        <label className="relative w-full lg:w-80">
          <span className="sr-only">Search artists</span>
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-dim" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, genre or city"
            className="field !pl-10 !rounded-full"
          />
        </label>
      </div>

      <div className="mt-6 flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0" role="group" aria-label="Filter by country">
        {countries.map((c) => (
          <button
            key={c}
            onClick={() => setCountry(c)}
            aria-pressed={country === c}
            className={`shrink-0 rounded-full border px-4 py-1.5 text-sm transition ${
              country === c ? 'border-sky bg-sky text-ink font-semibold' : 'border-line text-muted hover:text-chrome hover:border-sky/40'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {list.length ? (
        <ul className="mt-10 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((a, i) => (
            <li key={a.slug} className="rise" style={{ animationDelay: `${i * 60}ms` }}>
              <Link to="/artists/$slug" params={{ slug: a.slug }} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-line">
                  <img
                    src={cdn(a.image, 640, 800)}
                    alt={`Portrait of ${a.name}`}
                    loading="lazy"
                    className="size-full object-cover transition duration-700 group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-transparent to-transparent" />
                  <span className="absolute top-4 left-4 rounded-full bg-ink/70 backdrop-blur px-3 py-1 text-[11px] text-sky-soft">
                    Signed {a.signed}
                  </span>
                  <div className="absolute bottom-0 inset-x-0 p-5 flex gap-1.5">
                    {a.brand.palette.map((p) => (
                      <span key={p.hex} className="h-1.5 flex-1 rounded-full" style={{ background: p.hex }} />
                    ))}
                  </div>
                </div>
                <div className="mt-4 flex items-start justify-between gap-4">
                  <div>
                    <p className="font-wide font-extrabold uppercase text-xl group-hover:text-sky transition">{a.name}</p>
                    <p className="text-sm text-muted mt-1">{a.genre}</p>
                    <p className="text-xs text-dim mt-0.5">{a.city}, {a.country}</p>
                  </div>
                  <div className="text-right text-xs text-dim">
                    <p><span className="num text-chrome text-sm">{compact(a.monthlyListeners)}</span> monthly</p>
                    <p className="mt-0.5">{releasesFor(a.slug).length} releases · {tracksFor(a.slug).length} tracks</p>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-16 panel p-10 text-center">
          <p className="font-serif italic text-3xl">No artists match “{query}”</p>
          <p className="text-muted text-sm mt-2">Try a city like Nairobi, or a genre like amapiano.</p>
          <button className="btn-ghost mt-6" onClick={() => { setQuery(''); setCountry('All') }}>Clear filters</button>
        </div>
      )}
    </div>
  )
}
