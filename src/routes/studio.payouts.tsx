import { createFileRoute } from '@tanstack/react-router'
import { Download, Landmark, Smartphone } from 'lucide-react'
import { useMemo, useState } from 'react'
import { StatusBadge } from '../components/StatusBadge'
import { useStudioArtist } from '../components/StudioContext'
import { date, money, usd } from '../lib/format'
import { downloadStatement } from '../lib/statement-csv'
import { payoutsForArtist, statementsForArtist } from '../lib/royalties'
import { useSession } from '../lib/session'

export const Route = createFileRoute('/studio/payouts')({ component: Payouts })

const filters = ['All', 'Paid', 'In progress'] as const

function Payouts() {
  const artist = useStudioArtist()
  const { toast } = useSession()
  const payouts = useMemo(() => payoutsForArtist(artist.slug), [artist.slug])
  const statements = useMemo(() => statementsForArtist(artist.slug), [artist.slug])
  const [filter, setFilter] = useState<(typeof filters)[number]>('All')

  const paid = payouts.filter((p) => p.status === 'Paid')
  const inFlight = payouts.filter((p) => p.status !== 'Paid')
  const lifetime = paid.reduce((t, p) => t + p.amountUsd, 0)
  const pending = inFlight.reduce((t, p) => t + p.amountUsd, 0)
  const next = [...inFlight].sort((a, b) => a.date.localeCompare(b.date))[0]
  const shown = payouts.filter((p) =>
    filter === 'All' ? true : filter === 'Paid' ? p.status === 'Paid' : p.status !== 'Paid',
  )
  const isMobileMoney = artist.payoutMethod.startsWith('Mobile')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-wide font-extrabold uppercase text-2xl sm:text-3xl">Payouts</h1>
        <p className="text-sm text-muted mt-1">Monthly royalty payouts, converted to {artist.currency.code} at the rate on the payout date.</p>
      </div>

      <div className="grid md:grid-cols-[1fr_1fr_1.2fr] gap-3">
        <div className="panel p-5">
          <p className="text-xs text-muted">Paid in the last 12 months</p>
          <p className="num text-2xl font-semibold mt-2">{usd(lifetime)}</p>
          <p className="text-xs text-dim mt-1.5">{paid.length} payouts</p>
        </div>
        <div className="panel p-5">
          <p className="text-xs text-muted">In progress</p>
          <p className="num text-2xl font-semibold mt-2 text-sky">{usd(pending)}</p>
          <p className="text-xs text-dim mt-1.5">{next ? `Next expected ${date(next.date)}` : 'Nothing pending'}</p>
        </div>
        <div className="panel p-5 flex items-start gap-4">
          <div className="size-11 rounded-xl bg-ink-3 grid place-items-center shrink-0">
            {isMobileMoney ? <Smartphone className="size-5 text-sky" /> : <Landmark className="size-5 text-sky" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted">Payout method</p>
            <p className="font-semibold mt-1 truncate">{artist.payoutMethod}</p>
            <p className="text-xs text-dim mt-0.5">Paid in {artist.currency.code} · 1 USD ≈ {artist.currency.perUsd} {artist.currency.code}</p>
          </div>
          <button className="btn-ghost !px-3 !py-1.5 !text-xs shrink-0" onClick={() => toast('Payout method changes are verified by the label finance team')}>
            Change
          </button>
        </div>
      </div>

      <section className="panel p-3 sm:p-5">
        <div className="flex items-center justify-between gap-3 px-2 sm:px-0">
          <h2 className="font-semibold">History</h2>
          <div className="flex rounded-full border border-line p-0.5 text-xs" role="group" aria-label="Filter payouts">
            {filters.map((f) => (
              <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f} className={`rounded-full px-3 py-1 transition ${filter === f ? 'bg-ink-4 text-chrome' : 'text-muted'}`}>
                {f}
              </button>
            ))}
          </div>
        </div>
        <ul className="mt-4 divide-y divide-line">
          {shown.map((p) => {
            const st = statements.find((s) => s.month === p.period)!
            return (
              <li key={p.id} className="grid grid-cols-[1fr_auto] sm:grid-cols-[1.2fr_1fr_auto_auto] items-center gap-x-4 gap-y-1 px-2 sm:px-1 py-3.5">
                <div className="min-w-0">
                  <p className="font-semibold text-sm">{p.period}</p>
                  <p className="text-xs text-dim num">{p.id} · {date(p.date)}</p>
                </div>
                <div className="text-right sm:text-left">
                  <p className="num text-sm font-semibold">{usd(p.amountUsd)}</p>
                  <p className="num text-xs text-dim">{money(p.amountLocal, p.currency)}</p>
                </div>
                <div className="sm:justify-self-end"><StatusBadge status={p.status} /></div>
                <button
                  onClick={() => downloadStatement(artist.name, st)}
                  className="justify-self-end inline-flex items-center gap-1.5 text-xs text-muted hover:text-sky transition"
                >
                  <Download className="size-3.5" /> Statement
                </button>
              </li>
            )
          })}
        </ul>
        {!shown.length && <p className="text-sm text-muted text-center py-10">No payouts in this view.</p>}
      </section>
    </div>
  )
}
