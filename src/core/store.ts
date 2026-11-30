import { useSyncExternalStore } from 'react'
import type { Address, Booking, BookingKind, BookingStatus, Contract, Customer, DB, PayMethod, ServiceReport, Technician, Notification, Service, Coupon, Banner, Plan, Config } from './types'
import { buildSeed, DB_VERSION } from './seed'
import { servicePrice, couponDiscount } from './pricing'
import { addDays, ymd } from './utils'
import { recommendTechs } from './ai'
import { SLOTS, STATUS_LABEL } from './constants'

const KEY = 'yuvas.demo.db'
let db: DB
const listeners = new Set<() => void>()
const emit = () => listeners.forEach(l => l())

function readStore(): DB | null {
  try { const raw = localStorage.getItem(KEY); if (!raw) return null; const p = JSON.parse(raw) as DB; return p.version === DB_VERSION ? p : null } catch { return null }
}
function persist(d: DB) { try { localStorage.setItem(KEY, JSON.stringify(d)) } catch { /* quota – keep in-memory state */ } }
function init() { db = readStore() ?? (() => { const s = buildSeed(); persist(s); return s })() }
init()
if (typeof window !== 'undefined') {
  window.addEventListener('storage', e => {
    if (e.key !== KEY) return
    const n = e.newValue ? readStore() : null
    db = n ?? buildSeed(); emit()
  })
}
export const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }
export const getDB = () => db
export const useDB = () => useSyncExternalStore(subscribe, getDB)

/** Every write re-reads the shared store first, so two tabs/apps acting on the same row are serialised (mirrors a DB transaction). */
function mutate<T>(fn: (d: DB) => T): T {
  const d = readStore() ?? db
  const r = fn(d)
  db = { ...d }
  persist(db); emit(); return r
}
const nid = (d: DB, p: string) => `${p}${++d.seq}`
const nowIso = () => new Date().toISOString()
function push(d: DB, to: string, title: string, body: string, kind: Notification['kind'] = 'booking', bookingId?: string) {
  d.notifications.unshift({ id: nid(d, 'nt'), to, title, body, at: nowIso(), read: false, kind, bookingId })
  if (d.notifications.length > 600) d.notifications.length = 600
}
const log = (d: DB, actor: string, action: string, entity: string) => { d.audit.unshift({ id: nid(d, 'lg'), at: nowIso(), actor, action, entity }); if (d.audit.length > 200) d.audit.length = 200 }
const svcName = (d: DB, id: string) => d.services.find(s => s.id === id)?.name ?? id
const setStatus = (b: Booking, status: BookingStatus, by: string, note?: string) => { b.status = status; b.history.push({ status, at: nowIso(), by, note }) }

export const eligibleTechs = (d: DB, b: Booking): Technician[] =>
  d.technicians.filter(t => t.approval === 'approved' && t.availability === 'online' && t.skills.includes(b.serviceId) && t.areas.includes(b.address.area) && !b.rejectedBy.includes(t.id))
export const isOpenForAccept = (b: Booking) => (b.status === 'confirmed' || b.status === 'rescheduled') && !b.techId
export const openRequestsFor = (d: DB, t: Technician) => d.bookings.filter(b => isOpenForAccept(b) && b.kind !== 'quote' && t.approval === 'approved' && t.availability === 'online' && t.skills.includes(b.serviceId) && t.areas.includes(b.address.area) && !b.rejectedBy.includes(t.id))

function broadcast(d: DB, b: Booking) {
  const techs = eligibleTechs(d, b)
  techs.forEach(t => push(d, t.id, 'New job request', `${svcName(d, b.serviceId)} • ${b.address.area} • ${b.date} ${b.slot}`, 'booking', b.id))
  if (!techs.length) push(d, 'admin', 'No technician available', `${b.id} (${svcName(d, b.serviceId)}, ${b.address.area}) – assign manually`, 'booking', b.id)
  else if (d.config.autoAllocate) autoAssignInner(d, b, 'system')
}
function autoAssignInner(d: DB, b: Booking, by: string) {
  const best = recommendTechs(d, b)[0]; if (!best) return false
  assignInner(d, b, best.tech.id, by); return true
}
function assignInner(d: DB, b: Booking, techId: string, by: string) {
  const t = d.technicians.find(x => x.id === techId)!
  b.techId = techId; setStatus(b, 'assigned', by, `Assigned to ${t.name}`)
  push(d, b.customerId, 'Technician assigned', `${t.name} (${t.rating.toFixed(1)}★) will handle your ${svcName(d, b.serviceId)} service. Service OTP: ${b.otp}`, 'booking', b.id)
  push(d, t.id, 'Job assigned to you', `${b.id} • ${svcName(d, b.serviceId)} • ${b.address.area}`, 'booking', b.id)
  push(d, 'admin', 'Technician assigned', `${t.name} → ${b.id} (${by === 'admin' ? 'manual' : by === 'system' ? 'auto-allocated' : 'accepted by technician'})`, 'booking', b.id)
}
function finalize(d: DB, b: Booking, method: PayMethod, by: string) {
  b.paid = true
  const pay = d.payments.find(p => p.bookingId === b.id)
  const ref = method === 'online' ? `rzp_demo_${Math.floor(Math.random() * 9e5 + 1e5)}` : 'CASH'
  if (pay) { pay.status = 'paid'; pay.method = method; pay.at = nowIso(); pay.ref = pay.ref === '—' ? ref : pay.ref } else d.payments.push({ id: nid(d, 'pay'), bookingId: b.id, method, amount: b.total, status: 'paid', at: nowIso(), ref })
  if (b.status !== 'payment_completed') setStatus(b, 'payment_completed', by)
  if (!d.invoices.some(i => i.bookingId === b.id)) d.invoices.push({ id: nid(d, 'inv'), number: `YUV/${new Date().getFullYear()}/${String(d.invoices.length + 1).padStart(4, '0')}`, bookingId: b.id, customerId: b.customerId, total: b.total, at: nowIso() })
  if (b.techId && b.total > 0 && !d.walletTxs.some(w => w.bookingId === b.id)) d.walletTxs.push({ id: nid(d, 'wt'), techId: b.techId, type: 'credit', amount: Math.round(b.total * (1 - d.config.commissionPct / 100)), at: nowIso(), note: `Job ${b.id}`, bookingId: b.id })
  const svc = d.services.find(s => s.id === b.serviceId)
  if (!d.automations.some(a => a.bookingId === b.id)) {
    d.automations.push({ id: nid(d, 'au'), kind: 'feedback', bookingId: b.id, customerId: b.customerId, dueAt: addDays(new Date(), 1).toISOString(), status: 'scheduled', message: 'How was your YUVAS service? Rate your technician.' })
    d.automations.push({ id: nid(d, 'au'), kind: 'followup', bookingId: b.id, customerId: b.customerId, dueAt: addDays(new Date(), 14).toISOString(), status: 'scheduled', message: `Follow-up check for your ${svc?.name}: any pest activity?` })
    if (svc && svc.warrantyMonths > 0) d.automations.push({ id: nid(d, 'au'), kind: 'warranty', bookingId: b.id, customerId: b.customerId, dueAt: addDays(new Date(), svc.warrantyMonths * 30 - 15).toISOString(), status: 'scheduled', message: `Your ${svc.name} warranty ends in 15 days. Book a re-inspection or renew.` })
  }
  push(d, b.customerId, 'Payment received • Invoice ready', `${b.id} – ₹${b.total}. Tap to download invoice and rate your technician.`, 'payment', b.id)
  push(d, 'admin', 'Payment completed', `${b.id} • ₹${b.total} via ${method}`, 'payment', b.id)
}

export interface BookingItem { serviceId: string; sizeId: string; propertyType: 'residential' | 'commercial'; photos: string[]; notes: string; kind: BookingKind }
export interface CreateInput { customerId: string; items: BookingItem[]; address: Address; date: string; slot: string; payMethod: PayMethod; paidOnline: boolean; couponCode?: string; manual?: boolean }

export const api = {
  resetDemo() { const s = buildSeed(); db = s; persist(s); emit() },

  // ---- customers ------------------------------------------------------------------
  registerCustomer(p: { name: string; phone: string; email: string; type: 'residential' | 'commercial'; address?: Address }): Customer {
    return mutate(d => {
      const c: Customer = { id: nid(d, 'c'), name: p.name, phone: p.phone, email: p.email, type: p.type, addresses: p.address ? [p.address] : [], joinedAt: nowIso(), demo: true, referralCode: `YUVAS${Math.floor(1000 + Math.random() * 9000)}` }
      d.customers.push(c); push(d, 'admin', 'New customer registered', `${c.name} • ${c.phone}`, 'system'); push(d, c.id, 'Welcome to YUVAS 🎉', 'Use WELCOME100 for ₹100 off on your first booking.', 'promo'); return c
    })
  },
  updateCustomer(id: string, patch: Partial<Customer>) { mutate(d => { const c = d.customers.find(x => x.id === id); if (c) Object.assign(c, patch) }) },
  addAddress(custId: string, a: Omit<Address, 'id'>): Address { return mutate(d => { const ad = { ...a, id: nid(d, 'ad') }; d.customers.find(c => c.id === custId)!.addresses.push(ad); return ad }) },
  removeAddress(custId: string, id: string) { mutate(d => { const c = d.customers.find(x => x.id === custId)!; c.addresses = c.addresses.filter(a => a.id !== id) }) },

  // ---- bookings -------------------------------------------------------------------
  createBookings(inp: CreateInput): Booking[] {
    return mutate(d => {
      const cust = d.customers.find(c => c.id === inp.customerId)!
      const coupon = d.coupons.find(c => c.code === inp.couponCode?.toUpperCase())
      const priced = inp.items.map(it => { const svc = d.services.find(s => s.id === it.serviceId)!; return { it, svc, price: it.kind === 'inspection' ? 0 : servicePrice(svc, it.sizeId, d.config) } })
      const sub = priced.reduce((a, x) => a + x.price, 0)
      const disc = couponDiscount(coupon, sub, inp.items.map(i => i.serviceId))
      const out: Booking[] = []
      priced.forEach(({ it, price }, i) => {
        const share = sub ? Math.round(disc * (price / sub)) : 0
        const b: Booking = {
          id: `YP-${10001 + d.bookings.length}`, customerId: cust.id, serviceId: it.serviceId, kind: it.kind, propertyType: it.propertyType, sizeId: it.sizeId, address: inp.address, date: inp.date, slot: inp.slot,
          notes: it.notes, photos: it.photos, payMethod: inp.payMethod, paid: false, price, discount: share, coupon: share ? coupon!.code : undefined, total: price - share, status: 'requested',
          otp: String(Math.floor(1000 + Math.random() * 9000)), createdAt: nowIso(), history: [{ status: 'requested', at: nowIso(), by: inp.manual ? 'admin' : 'customer' }], rejectedBy: [], manual: inp.manual, demo: true,
        }
        d.bookings.push(b); out.push(b)
        if (inp.payMethod === 'online' && inp.paidOnline && it.kind !== 'quote' && b.total > 0) { b.paid = true; d.payments.push({ id: nid(d, 'pay'), bookingId: b.id, method: 'online', amount: b.total, status: 'paid', at: nowIso(), ref: `rzp_demo_${Math.floor(Math.random() * 9e5 + 1e5)}` }) }
        push(d, 'admin', it.kind === 'quote' ? 'Quotation requested' : 'New booking', `${b.id} • ${svcName(d, b.serviceId)} • ${cust.name} • ${b.address.area}`, 'booking', b.id)
        if (it.kind !== 'quote') { setStatus(b, 'confirmed', 'system', 'Auto-confirmed'); broadcast(d, b) }
        if (coupon && i === 0 && disc) coupon.uses++
      })
      push(d, cust.id, out.length > 1 ? `${out.length} bookings requested` : 'Booking requested', out.map(b => `${b.id} • ${svcName(d, b.serviceId)}`).join(' | '), 'booking', out[0].id)
      log(d, inp.manual ? 'Admin (demo)' : cust.name, 'Created booking', out.map(b => b.id).join(', '))
      return out
    })
  },
  /** ATOMIC accept: first caller wins; all others get {ok:false}. DB equivalent: UPDATE … WHERE tech_id IS NULL RETURNING (see accept_booking() in SQL). */
  acceptBooking(bookingId: string, techId: string): { ok: boolean; reason?: string } {
    return mutate(d => {
      const b = d.bookings.find(x => x.id === bookingId); const t = d.technicians.find(x => x.id === techId)
      if (!b || !t) return { ok: false, reason: 'Booking not found' }
      if (t.approval !== 'approved') return { ok: false, reason: 'Your account is not approved' }
      if (b.techId) return { ok: false, reason: b.techId === techId ? 'You already accepted this job' : 'Another technician already accepted this job' }
      if (!isOpenForAccept(b)) return { ok: false, reason: 'This job is no longer available' }
      assignInner(d, b, techId, 'technician'); return { ok: true }
    })
  },
  rejectBooking(bookingId: string, techId: string) { mutate(d => { const b = d.bookings.find(x => x.id === bookingId); if (b && !b.rejectedBy.includes(techId)) b.rejectedBy.push(techId) }) },
  startTravel(id: string) { mutate(d => { const b = d.bookings.find(x => x.id === id)!; b.travel = { startedAt: nowIso(), etaMin: 12 }; setStatus(b, 'on_the_way', 'technician'); push(d, b.customerId, 'Technician is on the way', `${d.technicians.find(t => t.id === b.techId)?.name} will arrive in ~12 min. Track live.`, 'booking', id) }) },
  arrive(id: string) { mutate(d => { const b = d.bookings.find(x => x.id === id)!; setStatus(b, 'arrived', 'technician'); push(d, b.customerId, 'Technician arrived', `Share OTP ${b.otp} with the technician to start the service.`, 'booking', id) }) },
  verifyOtp(id: string, code: string): boolean { return mutate(d => { const b = d.bookings.find(x => x.id === id)!; if (code !== b.otp) return false; setStatus(b, 'otp_verified', 'technician', 'Service start OTP verified'); push(d, 'admin', 'OTP verified', `${b.id} service starting`, 'booking', id); return true }) },
  startService(id: string) { mutate(d => { const b = d.bookings.find(x => x.id === id)!; setStatus(b, 'in_progress', 'technician'); push(d, b.customerId, 'Service started', 'Your technician has begun treatment.', 'booking', id) }) },
  completeService(id: string, report: ServiceReport) {
    mutate(d => {
      const b = d.bookings.find(x => x.id === id)!; b.report = report; setStatus(b, 'completed', 'technician')
      push(d, b.customerId, 'Service completed', 'Your treatment report is ready.', 'booking', id)
      if (b.paid || b.total === 0) finalize(d, b, b.payMethod, 'system')
      else { setStatus(b, 'payment_pending', 'system'); d.payments.push({ id: nid(d, 'pay'), bookingId: b.id, method: b.payMethod, amount: b.total, status: 'pending', at: nowIso(), ref: '—' }); push(d, b.customerId, 'Payment pending', `Please pay ₹${b.total} (${b.payMethod === 'cash' ? 'cash to technician' : 'online'}).`, 'payment', id) }
      push(d, 'admin', 'Service completed', `${b.id} • ${svcName(d, b.serviceId)}`, 'booking', id)
    })
  },
  recordCash(id: string) { mutate(d => { const b = d.bookings.find(x => x.id === id)!; finalize(d, b, 'cash', 'technician') }) },
  payOnline(id: string) { mutate(d => { const b = d.bookings.find(x => x.id === id)!; if (b.status === 'payment_pending') finalize(d, b, 'online', 'customer'); else { b.paid = true; b.payMethod = 'online'; d.payments.push({ id: nid(d, 'pay'), bookingId: b.id, method: 'online', amount: b.total, status: 'paid', at: nowIso(), ref: `rzp_demo_${Math.floor(Math.random() * 9e5 + 1e5)}` }); push(d, 'admin', 'Payment received', `${b.id} • ₹${b.total} online`, 'payment', id) } }) },
  techWithdraw(id: string, techId: string, reason: string): 'released' | 'requested' {
    return mutate(d => {
      const b = d.bookings.find(x => x.id === id)!; const t = d.technicians.find(x => x.id === techId)!
      if (['otp_verified', 'in_progress'].includes(b.status)) { b.withdrawal = { techId, reason, at: nowIso(), state: 'pending' }; push(d, 'admin', 'Withdrawal approval needed', `${t.name} wants to leave ${b.id} mid-service: ${reason}`, 'booking', id); return 'requested' }
      unassign(d, b, `${t.name} withdrew: ${reason}`); b.rejectedBy.push(techId); push(d, 'admin', 'Technician withdrew', `${t.name} released ${b.id}. Re-broadcast to other technicians.`, 'booking', id); push(d, b.customerId, 'Finding you a new technician', 'Your previous technician is unavailable. We are reassigning.', 'booking', id); broadcast(d, b); return 'released'
    })
  },
  decideWithdrawal(id: string, approve: boolean) {
    mutate(d => {
      const b = d.bookings.find(x => x.id === id)!; if (!b.withdrawal) return
      b.withdrawal.state = approve ? 'approved' : 'rejected'
      if (approve) { const tid = b.withdrawal.techId; unassign(d, b, 'Withdrawal approved by admin'); b.rejectedBy.push(tid); push(d, tid, 'Withdrawal approved', `You are released from ${b.id}.`, 'booking', id); broadcast(d, b) } else push(d, b.withdrawal.techId, 'Withdrawal rejected', `Please complete ${b.id}.`, 'booking', id)
      log(d, 'Admin (demo)', approve ? 'Approved job withdrawal' : 'Rejected job withdrawal', id)
    })
  },
  adminAssign(id: string, techId: string) { mutate(d => { const b = d.bookings.find(x => x.id === id)!; if (b.techId) unassign(d, b, 'Reassigned by admin'); if (b.status === 'requested') setStatus(b, 'confirmed', 'admin'); assignInner(d, b, techId, 'admin'); log(d, 'Admin (demo)', 'Assigned technician', `${id} → ${techId}`) }) },
  autoAssign(id: string): boolean { return mutate(d => { const b = d.bookings.find(x => x.id === id)!; if (b.status === 'requested') setStatus(b, 'confirmed', 'admin'); const ok = autoAssignInner(d, b, 'system'); log(d, 'Admin (demo)', 'Auto-allocation', id); return ok }) },
  confirmBooking(id: string) { mutate(d => { const b = d.bookings.find(x => x.id === id)!; if (b.status === 'requested') { setStatus(b, 'confirmed', 'admin'); broadcast(d, b) } }) },
  reschedule(id: string, date: string, slot: string, by: string) {
    mutate(d => {
      const b = d.bookings.find(x => x.id === id)!; b.date = date; b.slot = slot; setStatus(b, 'rescheduled', by, `Moved to ${date} ${slot}`)
      push(d, b.customerId, 'Booking rescheduled', `${b.id} is now ${date}, ${slot}`, 'booking', id); push(d, 'admin', 'Booking rescheduled', `${b.id} → ${date} ${slot}`, 'booking', id)
      if (b.techId) push(d, b.techId, 'Job rescheduled', `${b.id} is now ${date}, ${slot}`, 'booking', id); else broadcast(d, b)
    })
  },
  cancel(id: string, by: string, reason: string) {
    mutate(d => {
      const b = d.bookings.find(x => x.id === id)!; setStatus(b, 'cancelled', by, reason)
      const pay = d.payments.find(p => p.bookingId === id && p.status === 'paid'); if (pay) { pay.status = 'refunded'; push(d, b.customerId, 'Refund initiated', `₹${pay.amount} will be refunded to your original payment method.`, 'payment', id) }
      if (b.techId) push(d, b.techId, 'Job cancelled', `${b.id} was cancelled`, 'booking', id)
      push(d, 'admin', 'Booking cancelled', `${b.id} by ${by}: ${reason}`, 'booking', id); push(d, b.customerId, 'Booking cancelled', `${b.id} has been cancelled.`, 'booking', id); log(d, by, 'Cancelled booking', id)
    })
  },
  generateQuotation(id: string, amount: number, note: string) { mutate(d => { const b = d.bookings.find(x => x.id === id)!; b.quote = { amount, note, at: nowIso() }; push(d, b.customerId, 'Your quotation is ready', `₹${amount.toLocaleString('en-IN')} for ${svcName(d, b.serviceId)}. Review and accept.`, 'booking', id); log(d, 'Admin (demo)', 'Generated quotation', id) }) },
  acceptQuote(id: string) { mutate(d => { const b = d.bookings.find(x => x.id === id)!; if (!b.quote) return; b.quote.accepted = true; b.price = b.total = b.quote.amount; setStatus(b, 'confirmed', 'customer', 'Quotation accepted'); push(d, 'admin', 'Quotation accepted', `${b.id} • ₹${b.total}`, 'booking', id); broadcast(d, b) }) },
  addReview(id: string, rating: number, text: string, tags: string[]) {
    mutate(d => {
      const b = d.bookings.find(x => x.id === id)!; if (b.rating) return; b.rating = rating
      d.reviews.unshift({ id: nid(d, 'rv'), bookingId: id, customerId: b.customerId, techId: b.techId, serviceId: b.serviceId, rating, text, tags, at: nowIso() })
      const t = d.technicians.find(x => x.id === b.techId); if (t) { const rs = d.reviews.filter(r => r.techId === t.id); t.rating = Math.round((rs.reduce((a, r) => a + r.rating, 0) / rs.length) * 10) / 10; push(d, t.id, `New ${rating}★ review`, text || 'Customer left a rating', 'system', id) }
      push(d, 'admin', `New ${rating}★ review`, `${b.id}: ${text || '—'}`, 'system', id)
    })
  },

  // ---- technicians ----------------------------------------------------------------
  registerTech(p: Omit<Technician, 'id' | 'approval' | 'rating' | 'joinedAt' | 'demo' | 'hue' | 'lat' | 'lng' | 'availability'>): Technician {
    return mutate(d => { const t: Technician = { ...p, id: nid(d, 't'), approval: 'pending', availability: 'offline', rating: 0, joinedAt: nowIso(), demo: true, hue: Math.floor(Math.random() * 360), lat: 11.0, lng: 76.96 }; d.technicians.push(t); push(d, 'admin', 'New technician registration', `${t.name} awaits approval and document verification`, 'system'); return t })
  },
  setApproval(id: string, state: Technician['approval']) { mutate(d => { const t = d.technicians.find(x => x.id === id)!; t.approval = state; if (state !== 'approved') t.availability = 'offline'; push(d, id, state === 'approved' ? 'Account approved 🎉' : `Account ${state}`, state === 'approved' ? 'You can now go online and receive jobs.' : 'Contact admin for details.', 'system'); log(d, 'Admin (demo)', `Technician ${state}`, t.name) }) },
  verifyDoc(id: string, idx: number) { mutate(d => { const t = d.technicians.find(x => x.id === id)!; t.docs[idx].verified = !t.docs[idx].verified; log(d, 'Admin (demo)', 'Toggled document verification', `${t.name} / ${t.docs[idx].kind}`) }) },
  updateTech(id: string, patch: Partial<Technician>) { mutate(d => { const t = d.technicians.find(x => x.id === id)!; Object.assign(t, patch) }) },
  setAvailability(id: string, a: 'online' | 'offline') { mutate(d => { const t = d.technicians.find(x => x.id === id)!; if (t.approval === 'approved') t.availability = a }) },
  requestPayout(techId: string, amount: number) { mutate(d => { const t = d.technicians.find(x => x.id === techId)!; d.withdrawals.unshift({ id: nid(d, 'wd'), techId, amount, at: nowIso(), status: 'pending' }); push(d, 'admin', 'Wallet withdrawal request', `${t.name} requested ₹${amount.toLocaleString('en-IN')}`, 'payment') }) },
  decidePayout(id: string, approve: boolean) { mutate(d => { const w = d.withdrawals.find(x => x.id === id)!; w.status = approve ? 'approved' : 'rejected'; if (approve) d.walletTxs.push({ id: nid(d, 'wt'), techId: w.techId, type: 'debit', amount: w.amount, at: nowIso(), note: 'Withdrawal to bank' }); push(d, w.techId, approve ? 'Payout approved' : 'Payout rejected', approve ? `₹${w.amount} is on its way to your bank.` : 'Please contact support.', 'payment'); log(d, 'Admin (demo)', approve ? 'Approved payout' : 'Rejected payout', `${w.id} ₹${w.amount}`) }) },

  // ---- notifications ---------------------------------------------------------------
  markAllRead(to: string) { mutate(d => { d.notifications.forEach(n => { if (n.to === to) n.read = true }) }) },
  markRead(id: string) { mutate(d => { const n = d.notifications.find(x => x.id === id); if (n) n.read = true }) },

  // ---- tickets -----------------------------------------------------------------------
  createTicket(customerId: string, subject: string, kind: 'complaint' | 'feedback' | 'query' | 'escalation', bookingId?: string, extra?: string) {
    return mutate(d => { const t = { id: `TK-${2001 + d.tickets.length}`, customerId, subject, kind, status: 'open' as const, bookingId, createdAt: nowIso(), messages: [{ from: 'customer' as const, text: extra || subject, at: nowIso() }] }; d.tickets.unshift(t); push(d, 'admin', kind === 'escalation' ? 'AI escalation – human needed' : 'New support ticket', `${t.id}: ${subject}`, 'system'); return t })
  },
  replyTicket(id: string, from: 'admin' | 'customer', text: string, resolve = false) {
    mutate(d => { const t = d.tickets.find(x => x.id === id)!; t.messages.push({ from, text, at: nowIso() }); if (resolve) t.status = 'resolved'; if (from === 'admin') push(d, t.customerId, `Reply on ${t.id}`, text, 'system') })
  },

  // ---- AMC ----------------------------------------------------------------------------
  subscribeAmc(customerId: string, planId: string, address: Address, label: string): Contract {
    return mutate(d => {
      const plan = d.plans.find(p => p.id === planId)!; const start = new Date(); const gap = Math.round(365 / plan.visits)
      const c: Contract = { id: nid(d, 'amc'), customerId, planId, address, start: ymd(start), end: ymd(addDays(start, 365)), amount: plan.price, autoRenew: true, status: 'active', propertyLabel: label, visits: Array.from({ length: plan.visits }, (_, k) => ({ date: ymd(addDays(start, k * gap + (k === 0 ? 3 : 0))), status: 'scheduled' as const })) }
      d.contracts.unshift(c); d.payments.push({ id: nid(d, 'pay'), bookingId: c.id, method: 'online', amount: plan.price, status: 'paid', at: nowIso(), ref: `rzp_demo_${Math.floor(Math.random() * 9e5 + 1e5)}` })
      push(d, 'admin', 'New AMC subscription', `${d.customers.find(x => x.id === customerId)?.name} • ${plan.name} • ₹${plan.price}`, 'amc'); push(d, customerId, 'AMC activated', `${plan.name} for ${label}. First visit ${c.visits[0].date}.`, 'amc'); return c
    })
  },
  renewContract(id: string) { mutate(d => { const c = d.contracts.find(x => x.id === id)!; const plan = d.plans.find(p => p.id === c.planId)!; const s = new Date(Math.max(Date.now(), new Date(c.end).getTime())); const gap = Math.round(365 / plan.visits); c.start = ymd(s); c.end = ymd(addDays(s, 365)); c.status = 'active'; c.visits = Array.from({ length: plan.visits }, (_, k) => ({ date: ymd(addDays(s, k * gap)), status: 'scheduled' as const })); push(d, 'admin', 'AMC renewed', `${c.id} • ${plan.name}`, 'amc'); push(d, c.customerId, 'AMC renewed', 'Your plan is active for another year.', 'amc') }) },
  bookAmcVisit(contractId: string, visitIdx: number): Booking | undefined {
    return mutate(d => {
      const c = d.contracts.find(x => x.id === contractId)!; const v = c.visits[visitIdx]; if (!v || v.bookingId) return
      const cust = d.customers.find(x => x.id === c.customerId)!; const sid = c.address && cust.type === 'commercial' ? 'commercial' : 'residential'
      const b: Booking = { id: `YP-${10001 + d.bookings.length}`, customerId: c.customerId, serviceId: sid, kind: 'amc', propertyType: cust.type, sizeId: cust.type === 'commercial' ? 'c-s' : '2bhk', address: c.address, date: v.date < ymd(new Date()) ? ymd(new Date()) : v.date, slot: SLOTS[1], notes: `AMC visit ${visitIdx + 1}/${c.visits.length}`, photos: [], payMethod: 'online', paid: true, price: 0, discount: 0, total: 0, status: 'requested', otp: String(Math.floor(1000 + Math.random() * 9000)), createdAt: nowIso(), history: [{ status: 'requested', at: nowIso(), by: 'customer' }], rejectedBy: [], amcId: c.id, demo: true }
      d.bookings.push(b); v.bookingId = b.id; setStatus(b, 'confirmed', 'system', 'AMC scheduled visit'); push(d, 'admin', 'AMC visit booked', `${b.id} • contract ${c.id}`, 'amc', b.id); broadcast(d, b); return b
    })
  },
  completeAmcVisits() { if (!db.contracts.some(c => c.visits.some(v => { const b = db.bookings.find(x => x.id === v.bookingId); return v.status !== 'done' && b && ['payment_completed', 'completed'].includes(b.status) }))) return; mutate(d => { d.contracts.forEach(c => c.visits.forEach(v => { const b = d.bookings.find(x => x.id === v.bookingId); if (b && ['payment_completed', 'completed'].includes(b.status)) v.status = 'done' })) }) },

  // ---- automations ---------------------------------------------------------------------
  runAutomations(all = false) { return mutate(d => { let n = 0; d.automations.forEach(a => { if (a.status === 'scheduled' && (all || new Date(a.dueAt) <= new Date())) { a.status = 'sent'; n++; push(d, a.customerId, a.kind === 'renewal' ? 'Renewal reminder' : a.kind === 'feedback' ? 'Rate your service' : a.kind === 'warranty' ? 'Warranty reminder' : 'Service follow-up', a.message, a.kind === 'renewal' ? 'amc' : 'system', a.bookingId) } }); if (n) push(d, 'admin', 'Automations ran', `${n} follow-up messages sent`, 'system'); return n }) },
  sendRenewalReminder(contractId: string) { mutate(d => { const c = d.contracts.find(x => x.id === contractId)!; push(d, c.customerId, 'Renewal reminder', `Your AMC (${c.propertyLabel}) expires on ${c.end}. Renew now to keep protection active.`, 'amc'); log(d, 'Admin (demo)', 'Sent renewal reminder', contractId) }) },

  // ---- catalogue / marketing / config -------------------------------------------------
  upsertService(s: Service) { mutate(d => { const i = d.services.findIndex(x => x.id === s.id); if (i >= 0) d.services[i] = s; else d.services.push(s); log(d, 'Admin (demo)', i >= 0 ? 'Edited service' : 'Added service', s.name) }) },
  upsertCoupon(c: Coupon) { mutate(d => { const i = d.coupons.findIndex(x => x.id === c.id); if (i >= 0) d.coupons[i] = c; else d.coupons.unshift(c); log(d, 'Admin (demo)', 'Saved coupon', c.code) }) },
  upsertBanner(b: Banner) { mutate(d => { const i = d.banners.findIndex(x => x.id === b.id); if (i >= 0) d.banners[i] = b; else d.banners.unshift(b) }) },
  upsertPlan(p: Plan) { mutate(d => { const i = d.plans.findIndex(x => x.id === p.id); if (i >= 0) d.plans[i] = p; else d.plans.push(p) }) },
  setConfig(patch: Partial<Config>) { mutate(d => { d.config = { ...d.config, ...patch } }) },
  nextId: (p: string) => mutate(d => nid(d, p)),
  sendCampaign(c: { name: string; channel: 'push' | 'whatsapp'; segment: string; message: string }) {
    return mutate(d => { const n = d.customers.length; d.campaigns.unshift({ id: nid(d, 'cm'), ...c, sentAt: nowIso(), reach: n * 36, opened: Math.round(n * 36 * 0.62) }); d.customers.forEach(cu => push(d, cu.id, c.name, c.message, 'promo')); log(d, 'Admin (demo)', `Sent ${c.channel} campaign`, c.name); return n })
  },
  refund(bookingId: string) { mutate(d => { const p = d.payments.find(x => x.bookingId === bookingId && x.status === 'paid'); if (p) { p.status = 'refunded'; const b = d.bookings.find(x => x.id === bookingId); if (b) push(d, b.customerId, 'Refund processed', `₹${p.amount} refunded`, 'payment', bookingId); log(d, 'Admin (demo)', 'Refund', bookingId) } }) },
}
function unassign(d: DB, b: Booking, note: string) {
  const prev = b.techId; b.techId = undefined; b.travel = undefined; b.history.push({ status: 'confirmed', at: nowIso(), by: 'system', note }); b.status = 'confirmed'; b.withdrawal = undefined
  if (prev) push(d, prev, 'Job removed', `${b.id} is no longer assigned to you`, 'booking', b.id)
}
export const statusLabel = (s: BookingStatus) => STATUS_LABEL[s]
