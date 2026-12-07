import type { MonthStatement } from './royalties'

/** Build a downloadable CSV royalty statement for one month. */
export function downloadStatement(artistName: string, s: MonthStatement) {
  const rows: (string | number)[][] = [
    ['BC Africa Music — royalty statement'],
    ['Artist', artistName],
    ['Period', s.month],
    [],
    ['Platform', 'Streams', 'Rate per stream (USD)', 'Gross (USD)'],
    ...s.lines.map((l) => [l.platformName, l.streams, l.rate, l.gross.toFixed(2)]),
    [],
    ['Gross receipts', '', '', s.gross.toFixed(2)],
    ['Distribution fee', '', '', (-s.distributionFee).toFixed(2)],
    ['Net receipts', '', '', s.net.toFixed(2)],
    ['Artist royalty', '', '', s.artistRoyalty.toFixed(2)],
    ['Advance recoupment', '', '', (-s.recouped).toFixed(2)],
    ['Withholding tax', '', '', (-s.withholding).toFixed(2)],
    ['Payout', '', '', s.payout.toFixed(2)],
  ]
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `BCAM-statement-${artistName.replace(/\W+/g, '-')}-${s.month.replace(' ', '-')}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
