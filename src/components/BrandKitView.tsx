import { Check, Copy, Download } from 'lucide-react'
import { useState } from 'react'
import type { Artist, BrandKit } from '../lib/fixtures'
import { cdn } from '../lib/image'

/** Read-only brand & press kit, shared by the public profile and the Studio preview. */
export function BrandKitView({ artist, brand }: { artist: Artist; brand: BrandKit }) {
  const [copied, setCopied] = useState<string | null>(null)
  const copy = (hex: string) => {
    void navigator.clipboard?.writeText(hex)
    setCopied(hex)
    window.setTimeout(() => setCopied(null), 1400)
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
      <div className="panel p-5 sm:p-6">
        <p className="eyebrow">Colour palette</p>
        <ul className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {brand.palette.map((p) => (
            <li key={p.name}>
              <button
                onClick={() => copy(p.hex)}
                className="group w-full text-left"
                aria-label={`Copy ${p.name} ${p.hex}`}
              >
                <span
                  className="block aspect-[4/5] rounded-2xl border border-white/10 transition group-hover:-translate-y-0.5"
                  style={{ background: p.hex }}
                />
                <span className="mt-2 block text-sm font-semibold">{p.name}</span>
                <span className="num text-xs text-muted inline-flex items-center gap-1">
                  {p.hex.toUpperCase()}
                  {copied === p.hex ? <Check className="size-3 text-good" /> : <Copy className="size-3 opacity-0 group-hover:opacity-100" />}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-6 grid sm:grid-cols-2 gap-3">
          <div className="rounded-2xl border border-line p-4">
            <p className="text-xs text-dim">Display typeface</p>
            <p className="font-wide font-extrabold uppercase text-2xl mt-1 truncate">{artist.name.split(' ')[0]}</p>
            <p className="text-sm text-muted mt-1">{brand.typeface.display}</p>
          </div>
          <div className="rounded-2xl border border-line p-4">
            <p className="text-xs text-dim">Body typeface</p>
            <p className="text-2xl mt-1">Aa Bb 0123</p>
            <p className="text-sm text-muted mt-1">{brand.typeface.body}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4">
        <div className="panel overflow-hidden grid grid-cols-[0.9fr_1.1fr]">
          <img src={cdn(artist.image, 500, 620)} alt={`Press photo of ${artist.name}`} className="size-full object-cover" loading="lazy" />
          <div className="p-5 flex flex-col">
            <p className="eyebrow">Press photo</p>
            <p className="text-sm text-muted mt-2">High-resolution, approved for editorial use with credit “BC Africa Music”.</p>
            <a href={artist.image} download className="btn-ghost mt-auto !text-xs !px-3 !py-2 self-start">
              <Download className="size-3.5" /> Download
            </a>
          </div>
        </div>
        <div className="panel p-5 sm:p-6">
          <p className="font-serif italic text-2xl leading-snug">“{brand.pressQuote.quote}”</p>
          <p className="text-xs text-dim mt-2">— {brand.pressQuote.source}</p>
          <p className="text-sm text-muted mt-5"><span className="text-dim">One-line bio · </span>{brand.bioShort}</p>
        </div>
      </div>

      <div className="panel p-5 sm:p-6 lg:col-span-2 grid sm:grid-cols-2 gap-6">
        <div>
          <p className="eyebrow !text-good">Do</p>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {brand.dos.map((d) => <li key={d} className="flex gap-2"><Check className="size-4 text-good shrink-0 mt-0.5" />{d}</li>)}
          </ul>
        </div>
        <div>
          <p className="eyebrow !text-bad">Don’t</p>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {brand.donts.map((d) => <li key={d} className="flex gap-2"><span className="text-bad shrink-0 w-4 text-center">×</span>{d}</li>)}
          </ul>
        </div>
      </div>
    </div>
  )
}
