import { createFileRoute } from '@tanstack/react-router'
import { Calculator, Info, TrendingDown, TrendingUp } from 'lucide-react'
import { useMemo, useState } from 'react'
import { BarChart } from '../components/BarChart'
import { useStudioArtist } from '../components/StudioContext'
import { months, recordingContractFor } from '../lib/fixtures'
import { compact, count, pct, usd } from '../lib/format'
import { computeMonth, statementsForArtist } from '../lib/royalties'

export const Route = createFileRoute('/studio/')({ component: Royalties })

function Royalties() {
  const artist = useStudioArtist()
  const contract = recordingContractFor(artist.slug)!
  const statements = useMemo(() => statementsForArtist(artist.slug), [artist.slug])
  const [selected, setSelected] = useState(statements.length - 1)
  const [metric, setMetric] = useState<'streams' | 'royalty'>('royalty')
  const s = statements[selected]
  const prev = statements[selected - 1]
  const change = prev ? (s.streams - prev.streams) / prev.streams : null
  const yearGross = statements.reduce((t, m) => t + m.artistRoyalty, 0)
  const recoupedPct = contract.advance ? (contract.advance - s.unrecoupedAfter) / contract.advance : 1
  const maxGross = Math.max(...s.lines.map((l) => l.gross))

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-wide font-extrabold uppercase text-2xl sm:text-3xl">Royalties</h1>
          <p className="text-sm text-muted mt-1">
            Calculated from platform stream reports under your {contract.title.toLowerCase()}.
          </p>
        </div>
        <label className="flex items-center gap-3 text-sm">
          <span className="text-muted">Statement</span>
          <select value={selected} onChange={(e) => setSelected(Number(e.target.value))} className="field !w-auto !py-2">
            {months.map((m, i) => (
              <option key={m} value={i}>{m}</option>
            ))}
          </select>
        </label>
      </div>

      {/* KPI tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Tile label="Streams" value={compact(s.streams)} sub={
          change === null ? 'First month on record' : (
            <span className={`inline-flex items-center gap-1 ${change >= 0 ? 'text-good' : 'text-bad'}`}>
              {change >= 0 ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}
              {change >= 0 ? '+' : ''}{pct(change)} vs {prev!.month.split(' ')[0]}
            </span>
          )
        } />
        <Tile label="Gross from platforms" value={usd(s.gross)} sub={`${s.lines.length} platforms reporting`} />
        <Tile label={`Your royalty (${pct(contract.artistShare, 0)})`} value={usd(s.artistRoyalty)} sub={`${usd(yearGross, 0)} over 12 months`} />
        <Tile label="Net payout" value={usd(s.payout)} sub={`${artist.currency.code} ${count(s.payout * artist.currency.perUsd)}`} accent />
      </div>

      <div className="grid lg:grid-cols-[1.6fr_1fr] gap-6">
        {/* chart */}
        <section className="panel p-5 sm:p-6 min-w-0">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-semibold">{metric === 'royalty' ? 'Your royalty by month' : 'Streams by month'}</h2>
            <div className="flex rounded-full border border-line p-0.5 text-xs" role="group" aria-label="Chart metric">
              {(['royalty', 'streams'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMetric(m)}
                  aria-pressed={metric === m}
                  className={`rounded-full px-3 py-1 capitalize transition ${metric === m ? 'bg-ink-4 text-chrome' : 'text-muted'}`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs text-dim mt-1">Tap a bar to open that month’s statement.</p>
          <div className="h-64 sm:h-72 mt-4">
            <BarChart
              labels={months}
              values={statements.map((m) => (metric === 'royalty' ? m.artistRoyalty : m.streams))}
              label={metric === 'royalty' ? 'Royalty' : 'Streams'}
              highlight={selected}
              onSelect={setSelected}
              format={(n) => (metric === 'royalty' ? usd(n, 0) : compact(n))}
            />
          </div>
          <details className="mt-3">
            <summary className="cursor-pointer text-xs text-muted underline underline-offset-4">View data table</summary>
            <table className="w-full mt-3 text-xs">
              <caption className="sr-only">Monthly streams and royalties</caption>
              <thead className="text-dim"><tr><th className="text-left py-1.5 font-normal">Month</th><th className="text-right font-normal">Streams</th><th className="text-right font-normal">Royalty</th></tr></thead>
              <tbody>
                {statements.map((m) => (
                  <tr key={m.month} className="border-t border-line">
                    <th scope="row" className="text-left py-1.5 font-normal">{m.month}</th>
                    <td className="text-right num">{count(m.streams)}</td>
                    <td className="text-right num">{usd(m.artistRoyalty)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </section>

        {/* waterfall */}
        <section className="panel p-5 sm:p-6">
          <h2 className="font-semibold">{s.month} statement</h2>
          <dl className="mt-5 text-sm">
            <Row label="Gross platform receipts" value={s.gross} />
            <Row label={`Distribution fee · ${pct(contract.distributionFee, 0)}`} value={-s.distributionFee} />
            <Row label="Net receipts" value={s.net} strong />
            <Row label={`Label share · ${pct(1 - contract.artistShare, 0)}`} value={-s.labelShare} />
            <Row label={`Your royalty · ${pct(contract.artistShare, 0)}`} value={s.artistRoyalty} strong />
            <Row label="Advance recoupment" value={-s.recouped} />
            <Row label={`Withholding tax · ${pct(contract.withholdingTax, 0)}`} value={-s.withholding} />
          </dl>
          <div className="mt-4 rounded-2xl bg-ink-3 p-4 flex items-end justify-between">
            <div>
              <p className="text-xs text-muted">Payout for {s.month}</p>
              <p className="num text-2xl font-semibold text-sky mt-1">{usd(s.payout)}</p>
            </div>
            <p className="text-xs text-dim text-right">{artist.payoutMethod}</p>
          </div>
          {contract.advance > 0 && (
            <div className="mt-5">
              <div className="flex justify-between text-xs">
                <span className="text-muted">Advance recouped</span>
                <span className="num">{usd(contract.advance - s.unrecoupedAfter, 0)} / {usd(contract.advance, 0)}</span>
              </div>
              <div className="mt-2 h-2 rounded-full bg-ink-4 overflow-hidden" role="meter" aria-valuenow={Math.round(recoupedPct * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Advance recouped">
                <div className="h-full rounded-full bg-sky" style={{ width: `${recoupedPct * 100}%` }} />
              </div>
              <p className="text-xs text-dim mt-2">
                {s.unrecoupedAfter > 0
                  ? `${usd(s.unrecoupedAfter)} left to recoup before full royalties pay out.`
                  : 'Fully recouped — your whole royalty pays out each month.'}
              </p>
            </div>
          )}
        </section>
      </div>

      {/* platforms */}
      <section className="panel p-5 sm:p-6 overflow-x-auto">
        <h2 className="font-semibold">By platform · {s.month}</h2>
        <table className="w-full mt-4 text-sm min-w-[560px]">
          <thead className="text-xs text-dim">
            <tr>
              <th className="text-left font-normal py-2">Platform</th>
              <th className="text-right font-normal">Streams</th>
              <th className="text-right font-normal">Rate / stream</th>
              <th className="text-right font-normal">Gross</th>
              <th className="font-normal w-[30%] pl-6 text-left">Share of gross</th>
            </tr>
          </thead>
          <tbody>
            {[...s.lines].sort((a, b) => b.gross - a.gross).map((l) => (
              <tr key={l.platformId} className="border-t border-line">
                <th scope="row" className="text-left font-medium py-3">{l.platformName}</th>
                <td className="text-right num text-muted">{count(l.streams)}</td>
                <td className="text-right num text-muted">${l.rate.toFixed(5)}</td>
                <td className="text-right num">{usd(l.gross)}</td>
                <td className="pl-6">
                  <div className="flex items-center gap-3">
                    <div className="h-1.5 flex-1 rounded-full bg-ink-4 overflow-hidden">
                      <div className="h-full rounded-full bg-azure" style={{ width: `${(l.gross / maxGross) * 100}%` }} />
                    </div>
                    <span className="num text-xs text-dim w-12 text-right">{pct(l.gross / s.gross)}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <Forecast key={artist.slug} />
    </div>
  )
}

function Forecast() {
  const artist = useStudioArtist()
  const contract = recordingContractFor(artist.slug)!
  const statements = statementsForArtist(artist.slug)
  const last = statements.at(-1)!
  const [streams, setStreams] = useState(Math.round(last.streams / 100_000) * 100_000)
  const scale = streams / last.streams
  const byPlatform = Object.fromEntries(last.lines.map((l) => [l.platformId, l.streams * scale]))
  const forecast = computeMonth({ month: 'Forecast', byPlatform }, contract, last.unrecoupedAfter)
  const max = Math.max(last.streams * 3, 1_000_000)

  return (
    <section className="panel p-5 sm:p-6 grid md:grid-cols-[1.2fr_1fr] gap-6 items-center">
      <div>
        <h2 className="font-semibold flex items-center gap-2"><Calculator className="size-4 text-sky" /> Royalty forecast</h2>
        <p className="text-sm text-muted mt-1">
          Drag to estimate next month’s payout. Uses your current platform mix, contract terms and remaining advance.
        </p>
        <input
          type="range"
          min={0}
          max={max}
          step={50_000}
          value={streams}
          onChange={(e) => setStreams(Number(e.target.value))}
          className="w-full mt-6 accent-sky"
          aria-label="Forecast streams"
        />
        <div className="flex justify-between text-xs text-dim num mt-1">
          <span>0</span>
          <span className="text-chrome text-sm">{count(streams)} streams</span>
          <span>{compact(max)}</span>
        </div>
      </div>
      <div className="rounded-2xl bg-ink p-5 border border-line">
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Gross</dt><dd className="num">{usd(forecast.gross)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Your royalty</dt><dd className="num">{usd(forecast.artistRoyalty)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Recoupment</dt><dd className="num">−{usd(forecast.recouped)}</dd></div>
          <div className="flex justify-between border-t border-line pt-3"><dt className="font-semibold">Estimated payout</dt><dd className="num font-semibold text-sky text-lg">{usd(forecast.payout)}</dd></div>
        </dl>
        <p className="text-[11px] text-dim mt-3 flex gap-1.5"><Info className="size-3.5 shrink-0" /> Estimates only. Platform rates vary by country and subscription tier.</p>
      </div>
    </section>
  )
}

function Tile({ label, value, sub, accent }: { label: string; value: string; sub: React.ReactNode; accent?: boolean }) {
  return (
    <div className={`panel p-4 sm:p-5 ${accent ? 'bg-gradient-to-br from-steel/40 to-ink-2 border-sky/25' : ''}`}>
      <p className="text-xs text-muted">{label}</p>
      <p className={`num text-xl sm:text-2xl font-semibold mt-2 ${accent ? 'text-sky' : ''}`}>{value}</p>
      <p className="text-xs text-dim mt-1.5">{sub}</p>
    </div>
  )
}

function Row({ label, value, strong }: { label: string; value: number; strong?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 py-2 ${strong ? 'border-t border-line font-semibold' : 'text-muted'}`}>
      <dt>{label}</dt>
      <dd className={`num ${strong ? 'text-chrome' : ''}`}>{value < 0 ? `−${usd(-value)}` : usd(value)}</dd>
    </div>
  )
}
