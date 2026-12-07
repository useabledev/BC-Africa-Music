import { Link, Outlet, createFileRoute } from '@tanstack/react-router'
import { Lock } from 'lucide-react'
import { useState } from 'react'
import { StudioContext } from '../components/StudioContext'
import { artistBySlug, artists, signedInArtistSlug } from '../lib/fixtures'
import { cdn } from '../lib/image'
import { useSession } from '../lib/session'

export const Route = createFileRoute('/studio')({
  component: StudioLayout,
  head: () => ({ meta: [{ title: 'Studio — BC Africa Music' }] }),
})

const tabs = [
  { to: '/studio', label: 'Royalties' },
  { to: '/studio/payouts', label: 'Payouts' },
  { to: '/studio/contracts', label: 'Contracts' },
  { to: '/studio/brand-kit', label: 'Brand kit' },
  { to: '/studio/lyrics', label: 'Lyrics' },
] as const

function StudioLayout() {
  const { role, setRole } = useSession()
  const [adminPick, setAdminPick] = useState(signedInArtistSlug)

  if (role === 'listener') {
    return (
      <div className="mx-auto max-w-lg px-6 py-24 text-center">
        <div className="mx-auto size-14 grid place-items-center rounded-2xl border border-line bg-ink-2">
          <Lock className="size-6 text-sky" strokeWidth={1.5} />
        </div>
        <h1 className="font-wide font-extrabold uppercase text-2xl mt-6">The Studio is for signed artists</h1>
        <p className="text-muted mt-3">
          Royalties, payouts, contracts, brand kit and lyric syncing live here. Switch your view to
          preview it as an artist or as label admin.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <button className="btn-primary" onClick={() => setRole('artist')}>View as artist</button>
          <button className="btn-ghost" onClick={() => setRole('admin')}>View as admin</button>
        </div>
      </div>
    )
  }

  const artist = artistBySlug(role === 'admin' ? adminPick : signedInArtistSlug)!

  return (
    <StudioContext.Provider value={artist}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img src={cdn(artist.image, 112, 112)} alt="" className="size-14 rounded-2xl object-cover border border-line" />
            <div>
              <p className="eyebrow">BC Studio</p>
              <p className="font-wide font-extrabold uppercase text-xl sm:text-2xl leading-tight">{artist.name}</p>
            </div>
          </div>
          {role === 'admin' && (
            <label className="flex items-center gap-3 text-sm">
              <span className="text-muted shrink-0">Viewing artist</span>
              <select value={adminPick} onChange={(e) => setAdminPick(e.target.value)} className="field !w-auto !py-2">
                {artists.map((a) => (
                  <option key={a.slug} value={a.slug}>{a.name}</option>
                ))}
              </select>
            </label>
          )}
        </div>
        <nav aria-label="Studio" className="mt-6 -mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto no-scrollbar border-b border-line">
          <ul className="flex gap-1 min-w-max">
            {tabs.map((t) => (
              <li key={t.to}>
                <Link
                  to={t.to}
                  activeOptions={{ exact: true }}
                  className="relative block px-4 py-3 text-sm text-muted hover:text-chrome transition data-[status=active]:text-chrome data-[status=active]:after:absolute data-[status=active]:after:inset-x-3 data-[status=active]:after:-bottom-px data-[status=active]:after:h-0.5 data-[status=active]:after:bg-sky data-[status=active]:after:rounded-full"
                >
                  {t.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="py-8">
          <Outlet />
        </div>
      </div>
    </StudioContext.Provider>
  )
}
