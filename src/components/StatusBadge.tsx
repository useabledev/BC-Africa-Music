import { CheckCircle2, Clock3, Hourglass, Loader2, PenLine, XCircle } from 'lucide-react'

const styles: Record<string, { cls: string; Icon: typeof Clock3 }> = {
  Paid: { cls: 'text-good border-good/30 bg-good/10', Icon: CheckCircle2 },
  Active: { cls: 'text-good border-good/30 bg-good/10', Icon: CheckCircle2 },
  Processing: { cls: 'text-sky border-sky/30 bg-sky/10', Icon: Loader2 },
  Scheduled: { cls: 'text-muted border-line bg-ink-3', Icon: Clock3 },
  'Awaiting approval': { cls: 'text-warn border-warn/30 bg-warn/10', Icon: Hourglass },
  'Awaiting signature': { cls: 'text-warn border-warn/30 bg-warn/10', Icon: PenLine },
  Expired: { cls: 'text-bad border-bad/30 bg-bad/10', Icon: XCircle },
}

/** Status is always icon + label, never colour alone. */
export function StatusBadge({ status }: { status: string }) {
  const { cls, Icon } = styles[status] ?? styles.Scheduled
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${cls}`}>
      <Icon className="size-3" />
      {status}
    </span>
  )
}
