import { Link, createFileRoute } from '@tanstack/react-router'
import { ExternalLink, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { BrandKitView } from '../components/BrandKitView'
import { useStudioArtist } from '../components/StudioContext'
import type { Artist, BrandKit } from '../lib/fixtures'

export const Route = createFileRoute('/studio/brand-kit')({ component: BrandKitPage })

function BrandKitPage() {
  const artist = useStudioArtist()
  return <Editor key={artist.slug} artist={artist} />
}

function Editor({ artist }: { artist: Artist }) {
  const [brand, setBrand] = useState<BrandKit>(artist.brand)
  const set = <K extends keyof BrandKit>(k: K, v: BrandKit[K]) => setBrand((b) => ({ ...b, [k]: v }))

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-wide font-extrabold uppercase text-2xl sm:text-3xl">Brand kit</h1>
          <p className="text-sm text-muted mt-1">What press, promoters and partners see on your public profile.</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-ghost !text-xs" onClick={() => setBrand(artist.brand)}>
            <RotateCcw className="size-3.5" /> Reset
          </button>
          <Link to="/artists/$slug" params={{ slug: artist.slug }} className="btn-ghost !text-xs">
            Public profile <ExternalLink className="size-3.5" />
          </Link>
        </div>
      </div>

      <section className="panel p-5 sm:p-6 grid lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <label className="block text-sm">
            <span className="text-muted">Tagline</span>
            <input className="field mt-2" value={brand.tagline} onChange={(e) => set('tagline', e.target.value)} maxLength={80} />
          </label>
          <label className="block text-sm">
            <span className="text-muted">One-line bio</span>
            <textarea className="field mt-2 min-h-20" value={brand.bioShort} onChange={(e) => set('bioShort', e.target.value)} maxLength={160} />
            <span className="text-xs text-dim">{brand.bioShort.length}/160</span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm">
              <span className="text-muted">Display typeface</span>
              <input className="field mt-2" value={brand.typeface.display} onChange={(e) => set('typeface', { ...brand.typeface, display: e.target.value })} />
            </label>
            <label className="block text-sm">
              <span className="text-muted">Body typeface</span>
              <input className="field mt-2" value={brand.typeface.body} onChange={(e) => set('typeface', { ...brand.typeface, body: e.target.value })} />
            </label>
          </div>
        </div>
        <div>
          <p className="text-sm text-muted">Palette</p>
          <ul className="mt-2 space-y-2">
            {brand.palette.map((p, i) => (
              <li key={i} className="flex items-center gap-3 rounded-xl border border-line bg-ink p-2">
                <input
                  type="color"
                  value={p.hex}
                  onChange={(e) => set('palette', brand.palette.map((x, j) => (j === i ? { ...x, hex: e.target.value } : x)))}
                  className="size-10 rounded-lg bg-transparent cursor-pointer border-0"
                  aria-label={`${p.name} colour`}
                />
                <input
                  value={p.name}
                  onChange={(e) => set('palette', brand.palette.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))}
                  className="flex-1 bg-transparent text-sm focus:outline-none"
                  aria-label="Colour name"
                />
                <span className="num text-xs text-dim pr-2">{p.hex.toUpperCase()}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div>
        <p className="eyebrow mb-4">Live preview</p>
        <div className="panel p-6 mb-4 overflow-hidden relative" style={{ background: `linear-gradient(120deg, ${brand.palette[0]?.hex}, ${brand.palette[1]?.hex})` }}>
          <p className="font-wide font-black uppercase text-3xl sm:text-5xl" style={{ color: brand.palette[3]?.hex }}>{artist.name}</p>
          <p className="font-serif italic text-xl mt-2" style={{ color: brand.palette[2]?.hex }}>{brand.tagline}</p>
        </div>
        <BrandKitView artist={artist} brand={brand} />
      </div>
    </div>
  )
}
