import {
  artists,
  platforms,
  recordingContractFor,
  streamsFor,
  type Contract,
  type MonthlyStreams,
} from './fixtures'

/**
 * Royalty waterfall for one reporting month:
 *
 *   gross       = Σ streams × platform rate
 *   − distribution fee (label)          → net receipts
 *   × artist share (contract)           → artist royalty
 *   − recoupment of unrecouped advance  → payable before tax
 *   − withholding tax                   → net payout
 */
export interface PlatformLine {
  platformId: string
  platformName: string
  streams: number
  rate: number
  gross: number
}

export interface MonthStatement {
  month: string
  lines: PlatformLine[]
  streams: number
  gross: number
  distributionFee: number
  net: number
  artistRoyalty: number
  labelShare: number
  recouped: number
  unrecoupedAfter: number
  withholding: number
  payout: number
}

export interface StatementTerms {
  artistShare: number
  distributionFee: number
  withholdingTax: number
}

const round2 = (n: number) => Math.round(n * 100) / 100

export function computeMonth(
  data: MonthlyStreams,
  terms: StatementTerms,
  unrecoupedBefore: number,
): MonthStatement {
  const lines = platforms.map((p) => {
    const streams = data.byPlatform[p.id] ?? 0
    return {
      platformId: p.id,
      platformName: p.name,
      streams,
      rate: p.ratePerStream,
      gross: streams * p.ratePerStream,
    }
  })
  const streams = lines.reduce((s, l) => s + l.streams, 0)
  const gross = lines.reduce((s, l) => s + l.gross, 0)
  const distributionFee = gross * terms.distributionFee
  const net = gross - distributionFee
  const artistRoyalty = net * terms.artistShare
  const labelShare = net - artistRoyalty
  const recouped = Math.min(Math.max(unrecoupedBefore, 0), artistRoyalty)
  const payable = artistRoyalty - recouped
  const withholding = payable * terms.withholdingTax
  return {
    month: data.month,
    lines,
    streams,
    gross: round2(gross),
    distributionFee: round2(distributionFee),
    net: round2(net),
    artistRoyalty: round2(artistRoyalty),
    labelShare: round2(labelShare),
    recouped: round2(recouped),
    unrecoupedAfter: round2(Math.max(unrecoupedBefore - recouped, 0)),
    withholding: round2(withholding),
    payout: round2(payable - withholding),
  }
}

/** Runs the waterfall month by month so recoupment carries forward. */
export function computeStatements(
  monthly: MonthlyStreams[],
  contract: Pick<
    Contract,
    'artistShare' | 'distributionFee' | 'withholdingTax' | 'advance' | 'recoupedBefore'
  >,
): MonthStatement[] {
  let unrecouped = contract.advance - contract.recoupedBefore
  return monthly.map((m) => {
    const s = computeMonth(m, contract, unrecouped)
    unrecouped = s.unrecoupedAfter
    return s
  })
}

export function statementsForArtist(slug: string) {
  const contract = recordingContractFor(slug)
  if (!contract) return []
  return computeStatements(streamsFor(slug), contract)
}

export type PayoutStatus = 'Paid' | 'Processing' | 'Awaiting approval' | 'Scheduled'

export interface Payout {
  id: string
  artistSlug: string
  period: string
  amountUsd: number
  amountLocal: number
  currency: string
  method: string
  status: PayoutStatus
  date: string
}

const payoutDates = [
  '2026-01-28', '2026-02-27', '2026-03-30', '2026-04-29', '2026-05-28', '2026-06-29',
  '2026-07-30', '2026-08-28', '2026-09-29', '2026-10-29', '2026-11-27', '2026-12-30',
]

/** One payout per statement month; the latest two are still in flight. */
export function payoutsForArtist(slug: string): Payout[] {
  const artist = artists.find((a) => a.slug === slug)
  if (!artist) return []
  const statements = statementsForArtist(slug)
  return statements
    .map((s, i): Payout => {
      const fromEnd = statements.length - 1 - i
      const status: PayoutStatus =
        fromEnd === 0
          ? slug === 'amara-eze' || slug === 'nia-mwakasege' || slug === 'zola-mthembu'
            ? 'Awaiting approval'
            : 'Scheduled'
          : fromEnd === 1
            ? 'Processing'
            : 'Paid'
      return {
        id: `PO-${slug.slice(0, 3).toUpperCase()}-${(i + 1).toString().padStart(3, '0')}`,
        artistSlug: slug,
        period: s.month,
        amountUsd: s.payout,
        amountLocal: s.payout * artist.currency.perUsd,
        currency: artist.currency.code,
        method: artist.payoutMethod,
        status,
        date: payoutDates[i],
      }
    })
    .reverse()
}

export function labelOverview() {
  return artists.map((artist) => {
    const statements = statementsForArtist(artist.slug)
    const last = statements.at(-1)
    const prev = statements.at(-2)
    return {
      artist,
      streams: last?.streams ?? 0,
      gross: last?.gross ?? 0,
      artistRoyalty: last?.artistRoyalty ?? 0,
      labelShare: (last?.labelShare ?? 0) + (last?.distributionFee ?? 0),
      payout: last?.payout ?? 0,
      unrecouped: last?.unrecoupedAfter ?? 0,
      change: prev && prev.streams ? (last!.streams - prev.streams) / prev.streams : null,
      payouts: payoutsForArtist(artist.slug),
    }
  })
}
