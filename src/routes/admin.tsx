import { Link, createFileRoute } from '@tanstack/react-router'
import { Check, Lock, PauseCircle, ShieldCheck, UserPlus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { BarChart } from '../components/BarChart'
import { StatusBadge } from '../components/StatusBadge'
import { artistBySlug, artists, months, platforms, users as seedUsers, type LabelUser, type Role } from '../lib/fixtures'
import { compact, date, pct, usd } from '../lib/format'
import { cdn } from '../lib/image'
import { labelOverview, statementsForArtist, type Payout } from '../lib/royalties'
import { useSession } from '../lib/session'

export const Route = createFileRoute('/admin')({
  component: Admin,
  head: () => ({ meta: [{ title: 'Label admin — BC Africa Music' }] }),
})

function Admin() {
  const { role, setRole } = useSession()
  if (role !== 'admin') {
    return (
      <div className="mx-auto max-w-lg px-6 py-24 text-center">
        <div className="mx-auto size-14 grid place-items-center rounded-2xl border border-line bg-ink-2">
          <Lock className="size-6 text-sky" strokeWidth={1.5} />
        </div>
        <h1 className="font-wide font-extrabold uppercase text-2xl mt-6">Label admins only</h1>
        <p className="text-muted mt-3">The admin console runs royalty statements, approves payouts and manages who can access what.</p>
        <button className="btn-primary mt-8" onClick={() => setRole('admin')}>View as admin</button>
      </div>
    )
  }
  return <Console />
}

function Console() {
  const { toast } = useSession()
  const overview = useMemo(() => labelOverview(), [])
  const monthly = useMemo(() => {
    const all = artists.map((a) => statementsForArtist(a.slug))
    return months.map((_, i) => all.reduce((t, s) => t + (s[i]?.gross ?? 0), 0))
  }, [])
  const [queue, setQueue] = useState<Payout[]>(() =>
    overview.flatMap((o) => o.payouts.filter((p) => p.status === 'Awaiting approval')),
  )
  const [people, setPeople] = useState<LabelUser[]>(seedUsers)
  const [roleFilter, setRoleFilter] = useState<Role | 'all'>('all')
  const [inviting, setInviting] = useState(false)

  const streams = overview.reduce((t, o) => t + o.streams, 0)
  const gross = overview.reduce((t, o) => t + o.gross, 0)
  const labelRev = overview.reduce((t, o) => t + o.labelShare, 0)
  const owed = overview.reduce((t, o) => t + o.artistRoyalty, 0)
  const awaiting = queue.filter((p) => p.status === 'Awaiting approval')

  const decide = (id: string, approve: boolean) => {
    setQueue((q) => q.map((p) => (p.id === id ? { ...p, status: approve ? 'Processing' : 'Scheduled' } : p)))
    const p = queue.find((x) => x.id === id)!
    toast(`${approve ? 'Approved' : 'Held'} ${usd(p.amountUsd)} for ${artistBySlug(p.artistSlug)?.name}`)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="eyebrow flex items-center gap-2"><ShieldCheck className="size-3.5" /> Label admin</p>
          <h1 className="font-wide font-extrabold uppercase text-2xl sm:text-4xl mt-2">{months.at(-1)} overview</h1>
        </div>
        <p className="text-xs text-dim">Statements close on the last day of each month.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          ['Streams', compact(streams)],
          ['Gross receipts', usd(gross, 0)],
          ['Label revenue', usd(labelRev, 0)],
          ['Artist royalties', usd(owed, 0)],
          ['Awaiting approval', String(awaiting.length)],
        ].map(([l, v], i) => (
          <div key={l} className={`panel p-4 sm:p-5 ${i === 4 && awaiting.length ? '!border-warn/30' : ''}`}>
            <p className="text-xs text-muted">{l}</p>
            <p className={`num text-xl sm:text-2xl font-semibold mt-2 ${i === 4 && awaiting.length ? 'text-warn' : ''}`}>{v}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1.5fr_1fr] gap-6">
        <section className="panel p-5 sm:p-6 min-w-0">
          <h2 className="font-semibold">Gross platform receipts, all artists</h2>
          <div className="h-64 mt-4">
            <BarChart labels={months} values={monthly} label="Gross" highlight={months.length - 1} format={(n) => usd(n, 0)} />
          </div>
        </section>

        <section className="panel p-5 sm:p-6">
          <h2 className="font-semibold">Payout approvals</h2>
          <p className="text-xs text-dim mt-1">{months.at(-1)} payouts need sign-off before finance releases them.</p>
          <ul className="mt-4 space-y-2">
            {queue.map((p) => {
              const a = artistBySlug(p.artistSlug)!
              return (
                <li key={p.id} className="rounded-xl border border-line bg-ink p-3 flex items-center gap-3">
                  <img src={cdn(a.image, 72, 72)} alt="" className="size-9 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold truncate">{a.name}</p>
                    <p className="text-xs text-dim truncate">{p.method}</p>
                  </div>
                  <p className="num text-sm font-semibold">{usd(p.amountUsd)}</p>
                  {p.status === 'Awaiting approval' ? (
                    <span className="flex gap-1">
                      <button onClick={() => decide(p.id, true)} className="p-2 rounded-lg bg-good/15 text-good hover:bg-good/25" aria-label={`Approve payout to ${a.name}`}><Check className="size-4" /></button>
                      <button onClick={() => decide(p.id, false)} className="p-2 rounded-lg bg-ink-3 text-muted hover:text-chrome" aria-label={`Hold payout to ${a.name}`}><PauseCircle className="size-4" /></button>
                    </span>
                  ) : (
                    <StatusBadge status={p.status} />
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      </div>

      <section className="panel p-3 sm:p-5 overflow-x-auto">
        <h2 className="font-semibold px-2 sm:px-0">Roster performance · {months.at(-1)}</h2>
        <table className="w-full mt-4 text-sm min-w-[720px]">
          <thead className="text-xs text-dim">
            <tr>
              <th className="text-left font-normal py-2 pl-2">Artist</th>
              <th className="text-right font-normal">Streams</th>
              <th className="text-right font-normal">vs last month</th>
              <th className="text-right font-normal">Gross</th>
              <th className="text-right font-normal">Artist royalty</th>
              <th className="text-right font-normal">Unrecouped</th>
              <th className="font-normal" />
            </tr>
          </thead>
          <tbody>
            {[...overview].sort((a, b) => b.gross - a.gross).map((o) => (
              <tr key={o.artist.slug} className="border-t border-line">
                <th scope="row" className="text-left font-medium py-3 pl-2">
                  <span className="flex items-center gap-3">
                    <img src={cdn(o.artist.image, 64, 64)} alt="" className="size-8 rounded-md object-cover" />
                    {o.artist.name}
                  </span>
                </th>
                <td className="text-right num">{compact(o.streams)}</td>
                <td className={`text-right num ${o.change !== null && o.change < 0 ? 'text-bad' : 'text-good'}`}>
                  {o.change === null ? '—' : `${o.change >= 0 ? '▲' : '▼'} ${pct(Math.abs(o.change))}`}
                </td>
                <td className="text-right num">{usd(o.gross)}</td>
                <td className="text-right num">{usd(o.artistRoyalty)}</td>
                <td className="text-right num text-muted">{o.unrecouped ? usd(o.unrecouped, 0) : 'Recouped'}</td>
                <td className="text-right pr-2">
                  <Link to="/artists/$slug" params={{ slug: o.artist.slug }} className="text-xs text-sky hover:underline">Profile</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="grid lg:grid-cols-[1.5fr_1fr] gap-6">
        <section className="panel p-3 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 px-2 sm:px-0">
            <h2 className="font-semibold">People & roles</h2>
            <div className="flex items-center gap-2">
              <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value as Role | 'all')} className="field !w-auto !py-1.5 !text-xs" aria-label="Filter by role">
                <option value="all">All roles</option>
                <option value="admin">Admins</option>
                <option value="artist">Artists</option>
                <option value="listener">Listeners</option>
              </select>
              <button className="btn-primary !px-3 !py-1.5 !text-xs" onClick={() => setInviting(true)}>
                <UserPlus className="size-3.5" /> Invite
              </button>
            </div>
          </div>
          <ul className="mt-4 divide-y divide-line">
            {people.filter((p) => roleFilter === 'all' || p.role === roleFilter).map((p) => (
              <li key={p.id} className="flex items-center gap-3 px-2 py-3">
                <span className="size-9 rounded-full bg-ink-4 grid place-items-center text-xs font-semibold text-sky-soft shrink-0">
                  {p.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold truncate">{p.name}</p>
                  <p className="text-xs text-dim truncate">{p.email} · active {date(p.lastActive)}</p>
                </div>
                <select
                  value={p.role}
                  onChange={(e) => {
                    const r = e.target.value as Role
                    setPeople((all) => all.map((x) => (x.id === p.id ? { ...x, role: r } : x)))
                    toast(`${p.name} is now ${r === 'admin' ? 'an admin' : `a ${r}`}`)
                  }}
                  className="field !w-auto !py-1.5 !text-xs"
                  aria-label={`Role for ${p.name}`}
                >
                  <option value="admin">Admin</option>
                  <option value="artist">Artist</option>
                  <option value="listener">Listener</option>
                </select>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel p-5 sm:p-6">
          <h2 className="font-semibold">Platform rate card</h2>
          <p className="text-xs text-dim mt-1">Blended USD per stream used in royalty calculations.</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[...platforms].sort((a, b) => b.ratePerStream - a.ratePerStream).map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3">
                <span className="text-muted">{p.name}</span>
                <span className="num">${p.ratePerStream.toFixed(5)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {inviting && (
        <InviteDialog
          onClose={() => setInviting(false)}
          onInvite={(u) => {
            setPeople((all) => [{ ...u, id: `u${all.length + 1}`, lastActive: '2026-12-07' }, ...all])
            toast(`Invited ${u.name} as ${u.role}`)
            setInviting(false)
          }}
        />
      )}
    </div>
  )
}

function InviteDialog({ onClose, onInvite }: { onClose: () => void; onInvite: (u: Omit<LabelUser, 'id' | 'lastActive'>) => void }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<Role>('artist')
  const valid = name.trim().length > 1 && /.+@.+\..+/.test(email)

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/80 backdrop-blur-sm p-4" role="dialog" aria-modal="true" aria-labelledby="invite-title">
      <form
        className="panel bg-ink-2 w-full max-w-md p-6 rise space-y-4"
        style={{ animationDuration: '0.3s' }}
        onSubmit={(e) => {
          e.preventDefault()
          if (valid) onInvite({ name: name.trim(), email: email.trim(), role })
        }}
      >
        <h2 id="invite-title" className="font-wide font-bold text-lg">Invite someone</h2>
        <label className="block text-sm"><span className="text-muted">Full name</span><input autoFocus className="field mt-2" value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label className="block text-sm"><span className="text-muted">Email</span><input type="email" className="field mt-2" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <fieldset>
          <legend className="text-sm text-muted">Role</legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {(['artist', 'admin', 'listener'] as Role[]).map((r) => (
              <button type="button" key={r} onClick={() => setRole(r)} aria-pressed={role === r} className={`rounded-xl border px-3 py-2 text-sm capitalize transition ${role === r ? 'border-sky bg-sky/10 text-sky' : 'border-line text-muted'}`}>{r}</button>
            ))}
          </div>
        </fieldset>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary disabled:opacity-40" disabled={!valid}>Send invite</button>
        </div>
      </form>
    </div>
  )
}
