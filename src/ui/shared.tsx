import { useEffect, useRef, useState } from 'react'
import { Check, CreditCard, Landmark, Smartphone, ShieldCheck, Lock } from 'lucide-react'
import type { Booking, DB } from '@/core/types'
import { STATUS_LABEL, STATUS_ORDER } from '@/core/constants'
import { useDB } from '@/core/store'
import { useTick } from '@/core/session'
import { fmtDT, inr, gstSplitSafe } from '@/core/format'
import { Sheet, SuccessCheck, Spinner, useToast, cx } from './kit'

export function useNotifToasts(to: string | null) {
  const db = useDB(); const toast = useToast(); const seen = useRef<Set<string> | null>(null)
  useEffect(() => {
    const mine = db.notifications.filter(n => n.to === to)
    if (!seen.current) { seen.current = new Set(mine.map(n => n.id)); return }
    mine.forEach(n => { if (!seen.current!.has(n.id)) { seen.current!.add(n.id); toast({ title: n.title, body: n.body, tone: 'info' }) } })
  }, [db, to, toast])
}

/** Simulated Razorpay-style checkout. No real payment is made. */
export function PaymentSheet({ open, amount, onClose, onPaid }: { open: boolean; amount: number; onClose: () => void; onPaid: () => void }) {
  const [m, setM] = useState<'upi' | 'card' | 'net'>('upi'); const [stage, setStage] = useState<'pick' | 'wait' | 'ok'>('pick')
  useEffect(() => { if (open) setStage('pick') }, [open])
  const pay = () => { setStage('wait'); setTimeout(() => { setStage('ok'); setTimeout(onPaid, 1100) }, 1500) }
  return <Sheet open={open} onClose={stage === 'pick' ? onClose : () => {}} title={stage === 'pick' ? 'Secure payment' : undefined}>
    {stage === 'pick' && <div className="space-y-3 pb-2">
      <div className="rounded-2xl bg-brand-50 p-4 text-center"><p className="text-xs font-semibold text-brand-700">Amount payable</p><p className="font-display text-3xl font-extrabold text-brand-800">{inr(amount)}</p></div>
      {([['upi', 'UPI (GPay / PhonePe / Paytm)', Smartphone], ['card', 'Credit / Debit card', CreditCard], ['net', 'Net banking', Landmark]] as const).map(([k, l, I]) => <button key={k} onClick={() => setM(k)} className={cx('flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left', m === k ? 'border-brand-600 bg-brand-50' : 'border-ink-200')}><I size={20} className="text-brand-700" /><span className="flex-1 text-sm font-semibold">{l}</span>{m === k && <Check size={18} className="text-brand-700" />}</button>)}
      {m === 'upi' && <input className="input" defaultValue="demo@upi" aria-label="UPI id" />}
      {m === 'card' && <input className="input" defaultValue="4111 1111 1111 1111" aria-label="Card number" />}
      <button className="btn btn-primary w-full" onClick={pay}><Lock size={16} /> Pay {inr(amount)}</button>
      <p className="flex items-center justify-center gap-1 text-center text-[11px] text-ink-500"><ShieldCheck size={12} /> Simulated gateway – no real money is charged in this demo</p></div>}
    {stage === 'wait' && <div className="flex flex-col items-center py-12"><Spinner className="h-10 w-10 text-brand-600" /><p className="mt-4 font-semibold">Processing payment…</p></div>}
    {stage === 'ok' && <div className="flex flex-col items-center py-10"><SuccessCheck /><p className="mt-4 font-display text-xl font-bold">Payment successful</p></div>}
  </Sheet>
}

const POINTS: [number, number][] = [[24, 150], [80, 120], [120, 126], [168, 82], [212, 70], [262, 36]]
export function progressOf(b: Booking) {
  if (!b.travel) return b.status === 'arrived' || b.status === 'otp_verified' || b.status === 'in_progress' ? 1 : 0
  if (['arrived', 'otp_verified', 'in_progress', 'completed', 'payment_pending', 'payment_completed'].includes(b.status)) return 1
  // Demo time-lapse: a 12 min ETA plays out in ~70 seconds
  const secs = (Date.now() - new Date(b.travel.startedAt).getTime()) / 1000
  return Math.min(0.97, secs / 70)
}
export function TrackMap({ b, compact }: { b: Booking; compact?: boolean }) {
  useTick(500)
  const p = progressOf(b)
  const seg = POINTS.slice(1).map((pt, i) => Math.hypot(pt[0] - POINTS[i][0], pt[1] - POINTS[i][1])); const total = seg.reduce((a, c) => a + c, 0)
  let d = p * total, i = 0; while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++ }
  const f = Math.min(1, d / seg[i]); const x = POINTS[i][0] + (POINTS[i + 1][0] - POINTS[i][0]) * f; const y = POINTS[i][1] + (POINTS[i + 1][1] - POINTS[i][1]) * f
  const eta = Math.max(1, Math.ceil((1 - p) * (b.travel?.etaMin ?? 12)))
  return <div className="relative overflow-hidden rounded-3xl bg-[#E6EFE4]">
    <svg viewBox="0 0 290 180" className={cx('w-full', compact ? 'h-36' : 'h-52')} role="img" aria-label="Live technician location (simulated)">
      <rect width="290" height="180" fill="#E6EFE4" />
      {[[0, 60, 290, 60], [0, 110, 290, 100], [60, 0, 70, 180], [150, 0, 140, 180], [230, 0, 240, 180]].map((l, k) => <line key={k} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} stroke="#fff" strokeWidth="9" />)}
      <rect x="170" y="108" width="50" height="40" rx="8" fill="#CFE2CC" /><rect x="14" y="14" width="46" height="34" rx="8" fill="#CFE2CC" /><rect x="90" y="140" width="40" height="30" rx="8" fill="#D6E7D0" />
      <polyline points={POINTS.map(q => q.join(',')).join(' ')} fill="none" stroke="#14543A" strokeWidth="4" strokeDasharray="2 7" strokeLinecap="round" />
      <circle cx={POINTS[5][0]} cy={POINTS[5][1]} r="9" fill="#D9573A" /><circle cx={POINTS[5][0]} cy={POINTS[5][1]} r="3.5" fill="#fff" />
      <circle cx={x} cy={y} r="14" fill="#14543A" opacity=".18" className="animate-ping2" style={{ transformOrigin: `${x}px ${y}px` }} /><circle cx={x} cy={y} r="8" fill="#14543A" stroke="#fff" strokeWidth="3" />
    </svg>
    <div className="absolute bottom-2 left-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold shadow-card">{p >= 1 ? 'Arrived at your location' : `Arriving in ~${eta} min`}</div>
    <div className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-1 text-[10px] font-bold text-ink-500">Simulated GPS</div>
  </div>
}

export function Timeline({ b }: { b: Booking }) {
  const reached = new Set(b.history.map(h => h.status))
  const steps = (['requested', 'confirmed', 'assigned', 'on_the_way', 'arrived', 'otp_verified', 'in_progress', 'completed', 'payment_completed'] as const).slice()
  const cur = b.status
  return <ol className="space-y-0">{steps.map((s, i) => { const done = reached.has(s) || (s === 'payment_completed' && cur === 'payment_completed'); const h = [...b.history].reverse().find(x => x.status === s); const last = i === steps.length - 1
    return <li key={s} className="flex gap-3"><div className="flex flex-col items-center"><span className={cx('flex h-6 w-6 items-center justify-center rounded-full border-2 text-white', done ? 'border-brand-600 bg-brand-600' : 'border-ink-300 bg-white')}>{done && <Check size={13} />}</span>{!last && <span className={cx('w-0.5 flex-1 min-h-6', done ? 'bg-brand-500' : 'bg-ink-200')} />}</div>
      <div className="pb-4"><p className={cx('text-sm font-semibold', done ? 'text-ink-900' : 'text-ink-400')}>{STATUS_LABEL[s]}</p>{h && <p className="text-xs text-ink-500">{fmtDT(h.at)}{h.note ? ` • ${h.note}` : ''}</p>}</div></li> })}
    {(cur === 'rescheduled' || cur === 'cancelled') && <li className="rounded-xl bg-ink-100 px-3 py-2 text-sm font-semibold">{STATUS_LABEL[cur]} – {[...b.history].reverse().find(h => h.status === cur)?.note}</li>}</ol>
}

export function invoiceHtml(db: DB, b: Booking) {
  const inv = db.invoices.find(i => i.bookingId === b.id); const c = db.customers.find(x => x.id === b.customerId)!; const s = db.services.find(x => x.id === b.serviceId)!
  const g = gstSplitSafe(b.total, db.config.gstRate)
  return `<!doctype html><meta charset="utf-8"><title>Invoice ${inv?.number ?? b.id}</title><body style="font-family:system-ui;max-width:680px;margin:32px auto;color:#141813">
<h1 style="color:#14543A;margin:0">YUVAS Pest Control Services</h1><p style="margin:2px 0 18px;color:#656D61">Coimbatore • ${db.config.phone} • <b>DEMONSTRATION INVOICE – not a tax document</b></p>
<table width="100%"><tr><td><b>Invoice</b> ${inv?.number ?? '—'}<br><b>Booking</b> ${b.id}<br><b>Date</b> ${new Date(inv?.at ?? Date.now()).toLocaleDateString('en-IN')}</td><td align="right"><b>${c.name}</b><br>${b.address.line}, ${b.address.area}<br>${c.phone}</td></tr></table>
<table width="100%" cellpadding="8" style="margin-top:20px;border-collapse:collapse"><tr style="background:#EEF7F1"><th align="left">Service</th><th align="right">Amount</th></tr>
<tr><td>${s.name} (${db.config.sizes.find(z => z.id === b.sizeId)?.label})</td><td align="right">${inr(b.price)}</td></tr>${b.discount ? `<tr><td>Discount (${b.coupon})</td><td align="right">-${inr(b.discount)}</td></tr>` : ''}
<tr><td align="right" style="color:#656D61">Taxable value</td><td align="right">${inr(g.taxable)}</td></tr><tr><td align="right" style="color:#656D61">CGST ${db.config.gstRate / 2}% + SGST ${db.config.gstRate / 2}%</td><td align="right">${inr(g.gst)}</td></tr>
<tr style="font-weight:700;border-top:2px solid #14543A"><td align="right">Total</td><td align="right">${inr(b.total)}</td></tr></table>
<p style="margin-top:24px;color:#656D61">Warranty: ${s.warrantyMonths} months from service date. Payment: ${b.payMethod}.</p></body>`
}
export function downloadInvoice(db: DB, b: Booking) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([invoiceHtml(db, b)], { type: 'text/html' })); a.download = `YUVAS-invoice-${b.id}.html`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1500)
}
export function fmtMoneyRow(label: string, v: string, bold?: boolean) { return <div className={cx('flex justify-between text-sm', bold && 'font-bold')}><span className={bold ? '' : 'text-ink-500'}>{label}</span><span>{v}</span></div> }
