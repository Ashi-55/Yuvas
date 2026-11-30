import type { Booking, DB, Technician } from './types'
import { hash } from './utils'
import { ACTIVE_JOB } from './constants'

/** Rank technicians for a booking – the "Automatic technician recommendation" feature. */
export function recommendTechs(db: DB, b: Booking, includeOffline = false) {
  const load = (t: Technician) => db.bookings.filter(x => x.techId === t.id && x.date === b.date && ACTIVE_JOB.includes(x.status)).length
  return db.technicians
    .filter(t => t.approval === 'approved' && t.skills.includes(b.serviceId) && !b.rejectedBy.includes(t.id) && (includeOffline || t.availability === 'online'))
    .map(t => {
      const areaMatch = t.areas.includes(b.address.area); const l = load(t)
      const score = Math.round(40 * (areaMatch ? 1 : 0.2) + t.rating * 8 + Math.min(t.experience, 10) * 1.5 - l * 8 + (t.availability === 'online' ? 10 : -20))
      const reasons = [areaMatch ? 'Covers ' + b.address.area : 'Outside usual area', `${t.rating.toFixed(1)}★ rating`, `${t.experience} yrs experience`, l ? `${l} job(s) already that day` : 'Free that day']
      return { tech: t, score, reasons }
    }).sort((a, b2) => b2.score - a.score)
}

export interface PestGuess { name: string; confidence: number; serviceId: string; note: string }
const PESTS: PestGuess[] = [
  { name: 'German cockroach', confidence: 0, serviceId: 'cockroach', note: 'Small tan insect with two dark stripes behind the head; common in kitchens and bathrooms.' },
  { name: 'American cockroach', confidence: 0, serviceId: 'cockroach', note: 'Large reddish-brown roach often found in drains and dark, damp areas.' },
  { name: 'Subterranean termite', confidence: 0, serviceId: 'termite', note: 'Pale soft-bodied insects; mud tubes on walls or hollow-sounding wood are typical signs.' },
  { name: 'Bed bug', confidence: 0, serviceId: 'bedbug', note: 'Flat oval reddish-brown insect found around mattress seams and headboards.' },
  { name: 'House rat (Rattus rattus)', confidence: 0, serviceId: 'rodent', note: 'Droppings, gnaw marks or greasy rub-marks along walls indicate rodent activity.' },
  { name: 'House fly', confidence: 0, serviceId: 'fly', note: 'Breeds in waste and drains; heavy activity suggests a nearby breeding source.' },
  { name: 'Powder-post beetle (wood borer)', confidence: 0, serviceId: 'woodborer', note: 'Tiny round exit holes with fine powder (frass) near furniture or door frames.' },
  { name: 'Black garden ant', confidence: 0, serviceId: 'general', note: 'Foraging trails along walls and kitchen counters; nests are usually outside.' },
]
export function identifyPest(seed: string, forced?: string): PestGuess[] {
  const h = hash(seed); const first = forced ? PESTS.findIndex(p => p.serviceId === forced) : h % PESTS.length
  const idx = [first, (first + 1 + (h >> 3) % 3) % PESTS.length, (first + 4 + (h >> 5) % 3) % PESTS.length]
  const confs = [78 + (h % 15), 9 + (h % 8), 3 + (h % 5)]
  return idx.map((i, k) => ({ ...PESTS[i], confidence: confs[k] }))
}

export function insights(db: DB) {
  const now = new Date(); const m0 = new Date(now.getFullYear(), now.getMonth(), 1).getTime(); const m1 = new Date(now.getFullYear(), now.getMonth() - 1, 1).getTime()
  const inM = (b: Booking, a: number, z: number) => { const t = new Date(b.createdAt).getTime(); return t >= a && t < z }
  const cnt = (list: Booking[]) => list.reduce<Record<string, number>>((m, b) => (m[b.serviceId] = (m[b.serviceId] || 0) + 1, m), {})
  const cur = cnt(db.bookings.filter(b => inM(b, m0, Infinity))); const prev = cnt(db.bookings.filter(b => inM(b, m1, m0)))
  const top = Object.entries(cur).sort((a, b) => b[1] - a[1])[0]
  const areas = db.bookings.reduce<Record<string, number>>((m, b) => (m[b.address.area] = (m[b.address.area] || 0) + 1, m), {})
  const topArea = Object.entries(areas).sort((a, b) => b[1] - a[1])[0]
  const slots = db.bookings.reduce<Record<string, number>>((m, b) => (m[b.slot] = (m[b.slot] || 0) + 1, m), {})
  const topSlot = Object.entries(slots).sort((a, b) => b[1] - a[1])[0]
  const byCust = db.bookings.reduce<Record<string, number>>((m, b) => (m[b.customerId] = (m[b.customerId] || 0) + 1, m), {})
  const repeat = Object.values(byCust).filter(n => n > 1).length
  const expiring = db.contracts.filter(c => c.status === 'active' && (new Date(c.end).getTime() - Date.now()) / 864e5 < 45).length
  return { top, prev, topArea, topSlot, repeat, customers: Object.keys(byCust).length, expiring, cur }
}
