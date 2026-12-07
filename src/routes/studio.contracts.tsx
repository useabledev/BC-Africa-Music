import { createFileRoute } from '@tanstack/react-router'
import { FileText, PenLine } from 'lucide-react'
import { useEffect, useState } from 'react'
import { StatusBadge } from '../components/StatusBadge'
import { useStudioArtist } from '../components/StudioContext'
import { contractsFor, type Contract } from '../lib/fixtures'
import { date, pct, usd } from '../lib/format'
import { useSession } from '../lib/session'

export const Route = createFileRoute('/studio/contracts')({ component: Contracts })

function Contracts() {
  const artist = useStudioArtist()
  const { role, toast } = useSession()
  const [list, setList] = useState<Contract[]>(() => contractsFor(artist.slug))
  const [openId, setOpenId] = useState(list[0]?.id)
  const [signing, setSigning] = useState<Contract | null>(null)
  const [signature, setSignature] = useState('')

  useEffect(() => {
    const next = contractsFor(artist.slug)
    setList(next)
    setOpenId(next[0]?.id)
  }, [artist.slug])

  const open = list.find((c) => c.id === openId) ?? list[0]

  const sign = () => {
    if (!signing) return
    setList((l) =>
      l.map((c) =>
        c.id === signing.id
          ? { ...c, status: 'Active', timeline: [...c.timeline, { date: '2026-12-07', event: `Signed by ${signature}` }] }
          : c,
      ),
    )
    toast(`Signed “${signing.title}”`)
    setSigning(null)
    setSignature('')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-wide font-extrabold uppercase text-2xl sm:text-3xl">Contracts</h1>
        <p className="text-sm text-muted mt-1">Your agreements with BC Africa Music — the terms here drive every royalty calculation.</p>
      </div>

      <div className="grid lg:grid-cols-[1fr_1.4fr] gap-6 items-start">
        <ul className="space-y-2">
          {list.map((c) => (
            <li key={c.id}>
              <button
                onClick={() => setOpenId(c.id)}
                className={`w-full text-left panel p-4 transition ${open?.id === c.id ? '!border-sky/40 bg-ink-3' : 'hover:bg-ink-3'}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex gap-3 min-w-0">
                    <FileText className="size-5 text-sky shrink-0 mt-0.5" strokeWidth={1.6} />
                    <div className="min-w-0">
                      <p className="font-semibold text-sm leading-snug">{c.title}</p>
                      <p className="text-xs text-dim mt-1">{c.kind} · {date(c.start)} – {date(c.end)}</p>
                    </div>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
              </button>
            </li>
          ))}
        </ul>

        {open && (
          <article className="panel p-5 sm:p-7" key={open.id}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="eyebrow">{open.kind}</p>
                <h2 className="font-wide font-bold text-xl mt-2">{open.title}</h2>
                <p className="text-sm text-muted mt-1">{open.territory} · {date(open.start)} – {date(open.end)}</p>
              </div>
              <StatusBadge status={open.status} />
            </div>

            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
              {[
                ['Your share', pct(open.artistShare, 0)],
                ['Distribution fee', pct(open.distributionFee, 0)],
                ['Withholding', pct(open.withholdingTax, 0)],
                ['Advance', open.advance ? usd(open.advance, 0) : '—'],
              ].map(([l, v]) => (
                <div key={l} className="rounded-xl bg-ink p-3 border border-line">
                  <dt className="text-[11px] text-dim">{l}</dt>
                  <dd className="num font-semibold mt-1">{v}</dd>
                </div>
              ))}
            </dl>

            <h3 className="text-sm font-semibold mt-7">Key terms</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              {open.terms.map((t) => (
                <li key={t} className="flex gap-3"><span className="mt-2 size-1 rounded-full bg-sky shrink-0" />{t}</li>
              ))}
            </ul>

            {open.timeline.length > 0 && (
              <>
                <h3 className="text-sm font-semibold mt-7">History</h3>
                <ol className="mt-3 border-l border-line ml-1 space-y-4">
                  {open.timeline.map((e) => (
                    <li key={e.date + e.event} className="pl-5 relative">
                      <span className="absolute -left-[5px] top-1.5 size-2.5 rounded-full border-2 border-ink-2 bg-sky" />
                      <p className="text-sm">{e.event}</p>
                      <p className="text-xs text-dim num">{date(e.date)}</p>
                    </li>
                  ))}
                </ol>
              </>
            )}

            {open.status === 'Awaiting signature' && (
              <div className="mt-8 rounded-2xl border border-warn/30 bg-warn/5 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-sm">This agreement needs your signature before it takes effect.</p>
                <button className="btn-primary shrink-0" onClick={() => setSigning(open)} disabled={role === 'admin'}>
                  <PenLine className="size-4" /> {role === 'admin' ? 'Artist must sign' : 'Review & sign'}
                </button>
              </div>
            )}
          </article>
        )}
      </div>

      {signing && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/80 backdrop-blur-sm p-4" role="dialog" aria-modal="true" aria-labelledby="sign-title">
          <div className="panel bg-ink-2 w-full max-w-md p-6 rise" style={{ animationDuration: '0.3s' }}>
            <h2 id="sign-title" className="font-wide font-bold text-lg">Sign agreement</h2>
            <p className="text-sm text-muted mt-2">{signing.title}</p>
            <label className="block mt-6 text-sm">
              <span className="text-muted">Type your full legal name</span>
              <input autoFocus value={signature} onChange={(e) => setSignature(e.target.value)} placeholder={artist.name} className="field mt-2" />
            </label>
            {signature && <p className="font-serif italic text-3xl text-sky-soft mt-4 truncate">{signature}</p>}
            <div className="mt-6 flex justify-end gap-3">
              <button className="btn-ghost" onClick={() => setSigning(null)}>Cancel</button>
              <button className="btn-primary disabled:opacity-40" disabled={signature.trim().length < 3} onClick={sign}>Sign</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
