import type { DB } from './types'
import { ymd } from './utils'
export const walletOf = (d: DB, techId: string) => {
  const txs = d.walletTxs.filter(w => w.techId === techId)
  const balance = txs.reduce((a, w) => a + (w.type === 'credit' ? w.amount : -w.amount), 0)
  const pending = d.withdrawals.filter(w => w.techId === techId && w.status === 'pending').reduce((a, w) => a + w.amount, 0)
  return { balance, pending, available: balance - pending, txs: txs.sort((a, b) => b.at.localeCompare(a.at)) }
}
export const earningsBetween = (d: DB, techId: string, from: Date, to: Date) =>
  d.walletTxs.filter(w => w.techId === techId && w.type === 'credit' && new Date(w.at) >= from && new Date(w.at) < to).reduce((a, w) => a + w.amount, 0)
export const startOfDay = (x = new Date()) => { const d = new Date(x); d.setHours(0, 0, 0, 0); return d }
export const customerStats = (d: DB, id: string) => { const bs = d.bookings.filter(b => b.customerId === id); const spent = bs.filter(b => b.status === 'payment_completed').reduce((a, b) => a + b.total, 0); return { count: bs.length, spent, repeat: bs.filter(b => b.status !== 'cancelled').length > 1 } }
export const revenueBy = (d: DB, days: number) => {
  const out: { label: string; revenue: number; bookings: number }[] = []
  for (let i = days - 1; i >= 0; i--) { const dt = new Date(); dt.setDate(dt.getDate() - i); const key = ymd(dt); const ps = d.payments.filter(p => p.status === 'paid' && ymd(new Date(p.at)) === key); out.push({ label: dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), revenue: ps.reduce((a, p) => a + p.amount, 0), bookings: d.bookings.filter(b => ymd(new Date(b.createdAt)) === key).length }) }
  return out
}
export const revenueMonthly = (d: DB, months = 6) => {
  const out: { label: string; revenue: number; bookings: number }[] = []
  for (let i = months - 1; i >= 0; i--) { const dt = new Date(); dt.setDate(1); dt.setMonth(dt.getMonth() - i); const m = dt.getMonth(), y = dt.getFullYear(); const inM = (s: string) => { const x = new Date(s); return x.getMonth() === m && x.getFullYear() === y }
    out.push({ label: dt.toLocaleDateString('en-IN', { month: 'short' }), revenue: d.payments.filter(p => p.status === 'paid' && inM(p.at)).reduce((a, p) => a + p.amount, 0), bookings: d.bookings.filter(b => inM(b.createdAt)).length }) }
  return out
}
