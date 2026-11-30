import type { Address, Booking, BookingStatus, Config, Contract, DB, HistoryEntry, Notification, Review, Technician, Customer, Payment, Invoice, WalletTx, Ticket, Automation } from './types'
import { AREAS, AREA_GEO, SLOTS, CHECKLIST } from './constants'
import { BANNERS, CATEGORIES, COUPONS, PLANS, SERVICES } from './catalog'
import { addDays, mulberry32, ymd } from './utils'
import { servicePrice } from './pricing'

export const DB_VERSION = 3
const FIRST = ['Karthik', 'Priya', 'Arjun', 'Divya', 'Suresh', 'Lakshmi', 'Vijay', 'Meena', 'Ravi', 'Anitha', 'Gokul', 'Sangeetha', 'Naveen', 'Kavitha', 'Prakash', 'Revathi', 'Ashok', 'Deepa', 'Manoj', 'Janani', 'Sathish', 'Nithya', 'Harish', 'Pooja', 'Bala', 'Swetha', 'Kishore', 'Ramya', 'Venkat', 'Gayathri']
const LAST = ['Raja', 'Subramanian', 'Krishnan', 'Natarajan', 'Palanisamy', 'Iyer', 'Murugesan', 'Ramasamy', 'Selvam', 'Chandran', 'Govindan', 'Sundaram', 'Narayanan', 'Pillai', 'Rajan']
const BIZ = ['Annapoorna Mess', 'Kovai Bakes Cafe', 'Sri Vari Textiles', 'Green Leaf Hotel', 'Orchid Dental Clinic', 'Mettupalayam Traders', 'Techpark Co-working', 'Hotel Saravana Residency', 'Fresh Basket Supermarket', 'Sakthi Cold Storage']
const STREETS = ['Nehru Street', 'Cross Cut Road', 'Avinashi Road', 'Trichy Road', 'DB Road', 'Sathy Road', 'Bharathi Park Rd', 'TV Samy Road', 'Mettupalayam Rd', 'Lakshmi Mills Jn']
const TECHS: [string, string[], string[], Technician['approval'], 'online' | 'offline', number][] = [
  ['Murugan S', ['termite', 'cockroach', 'general', 'residential', 'woodborer', 'preconstruction', 'bedbug'], ['RS Puram', 'Gandhipuram', 'Saibaba Colony', 'Race Course', 'Peelamedu'], 'approved', 'online', 9],
  ['Senthil Kumar', ['rodent', 'cockroach', 'fly', 'commercial', 'general'], ['Peelamedu', 'Singanallur', 'Saravanampatti', 'Gandhipuram', 'RS Puram'], 'approved', 'online', 7],
  ['Arun Prakash', ['termite', 'woodborer', 'preconstruction', 'residential'], ['RS Puram', 'Vadavalli', 'Thudiyalur', 'Saibaba Colony', 'Ganapathy'], 'approved', 'online', 11],
  ['Vignesh R', ['bedbug', 'cockroach', 'residential', 'general', 'fly'], ['Gandhipuram', 'Ganapathy', 'Saravanampatti', 'RS Puram', 'Race Course'], 'approved', 'online', 4],
  ['Dinesh Babu', ['commercial', 'fly', 'rodent', 'general', 'cockroach'], ['Race Course', 'Singanallur', 'Podanur', 'Kuniyamuthur', 'Gandhipuram'], 'approved', 'online', 8],
  ['Prakash M', ['termite', 'cockroach', 'rodent', 'general', 'bedbug'], ['Singanallur', 'Peelamedu', 'Podanur', 'Kuniyamuthur'], 'approved', 'offline', 6],
  ['Ramesh Kannan', ['rodent', 'termite', 'woodborer', 'residential', 'general'], ['Saibaba Colony', 'Vadavalli', 'Thudiyalur', 'Peelamedu', 'RS Puram'], 'approved', 'online', 10],
  ['Sivakumar P', ['cockroach', 'bedbug', 'general', 'residential', 'fly'], ['Gandhipuram', 'Race Course', 'RS Puram', 'Singanallur'], 'approved', 'online', 3],
  ['Balaji N', ['commercial', 'rodent', 'fly', 'cockroach', 'preconstruction'], ['Peelamedu', 'Saravanampatti', 'Singanallur', 'Gandhipuram', 'Ganapathy'], 'approved', 'offline', 12],
  ['Kumaresan T', ['termite', 'general', 'residential', 'cockroach', 'rodent'], ['Podanur', 'Kuniyamuthur', 'Race Course', 'Singanallur', 'RS Puram'], 'approved', 'online', 5],
  ['Saravanan G', ['woodborer', 'termite', 'preconstruction', 'general', 'bedbug'], ['Vadavalli', 'Thudiyalur', 'Ganapathy', 'Saibaba Colony', 'Gandhipuram'], 'approved', 'online', 6],
  ['Elango V', ['cockroach', 'rodent', 'general'], ['Ganapathy', 'Saravanampatti', 'Thudiyalur'], 'suspended', 'offline', 2],
  ['Gopinath K', ['termite', 'cockroach', 'general', 'residential'], ['Peelamedu', 'Saibaba Colony', 'Race Course'], 'pending', 'offline', 3],
  ['Mohan Raj', ['rodent', 'fly', 'commercial', 'general'], ['Singanallur', 'Podanur', 'Kuniyamuthur'], 'pending', 'offline', 5],
  ['Tamilselvan A', ['bedbug', 'cockroach', 'residential'], ['RS Puram', 'Gandhipuram'], 'pending', 'offline', 1],
]
const REV_GOOD = ['Technician arrived on time and explained everything clearly.', 'Very professional work. No smell and the area was left clean.', 'Cockroaches are gone within a week. Great service!', 'Neat treatment and helpful advice for prevention.', 'Booking was easy and the technician was polite.', 'Worth the price. Will book the annual plan.', 'Quick, tidy and effective.']
const REV_OK = ['Service was good but arrived a little late.', 'Worked fine, would like more explanation of chemicals.']
const REV_BAD = ['Still seeing a few insects after two weeks.', 'Technician was late and rescheduling took long.']


export function buildSeed(now = new Date()): DB {
  const rnd = mulberry32(20261130)
  const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)]
  const range = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1))
  const iso = (d: Date) => d.toISOString()
  const at = (dayOff: number, h: number, m = 0) => { const d = addDays(now, dayOff); d.setHours(h, m, 0, 0); return d }
  let seq = 1000
  const nid = (p: string) => `${p}${++seq}`

  const config: Config = {
    gstRate: 18, referralReward: 150, commissionPct: 25, autoAllocate: false, businessName: 'YUVAS Pest Control Services', whatsapp: '919000000000', phone: '+91 90000 00000',
    sizes: [
      { id: '1bhk', label: '1 BHK / Studio', type: 'residential', mult: 1 }, { id: '2bhk', label: '2 BHK', type: 'residential', mult: 1.3 },
      { id: '3bhk', label: '3 BHK', type: 'residential', mult: 1.7 }, { id: '4bhk', label: '4 BHK / Villa', type: 'residential', mult: 2.3 },
      { id: 'c-s', label: 'Shop / Office (< 1,000 sq ft)', type: 'commercial', mult: 1.2 }, { id: 'c-m', label: '1,000 – 3,000 sq ft', type: 'commercial', mult: 2 },
      { id: 'c-l', label: '3,000+ sq ft (Hotel / Warehouse)', type: 'commercial', mult: 3.2 },
    ],
  }

  // Technicians -------------------------------------------------------------------------------
  const technicians: Technician[] = TECHS.map(([name, skills, areas, approval, availability, exp], i) => {
    const [la, ln] = AREA_GEO[areas[0]]
    return {
      id: `t${i + 1}`, name, phone: `+91 90000 2${String(i + 1).padStart(4, '0')}`, email: `${name.split(' ')[0].toLowerCase()}.demo@example.com`, address: `${range(4, 90)}, ${pick(STREETS)}, ${areas[0]}, Coimbatore`,
      hue: (i * 47) % 360, experience: exp, skills, areas, approval, availability, rating: 4.2 + rnd() * 0.7, joinedAt: iso(addDays(now, -range(40, 500))), demo: true, lat: la, lng: ln,
      docs: [
        { kind: 'Aadhaar card', file: 'aadhaar_demo.jpg', verified: approval !== 'pending' }, { kind: 'PAN card', file: 'pan_demo.jpg', verified: approval !== 'pending' },
        { kind: 'Police verification', file: 'pcc_demo.pdf', verified: approval === 'approved' || approval === 'suspended' }, { kind: 'Pest-control training certificate', file: 'cert_demo.pdf', verified: approval === 'approved' },
      ],
      bank: { holder: name, account: `50100${range(1e7, 9e7)}`, ifsc: 'HDFC0001234' },
    }
  })
  const approvedTechs = technicians.filter(t => t.approval === 'approved')

  // Customers ---------------------------------------------------------------------------------
  const customers: Customer[] = []
  for (let i = 0; i < 50; i++) {
    const commercial = i % 5 === 4
    const first = FIRST[i % FIRST.length]; const last = LAST[(i * 7 + 3) % LAST.length]
    const area = i === 0 ? 'RS Puram' : pick(AREAS)
    const mkAddr = (label: string, a: string): Address => { const [la, ln] = AREA_GEO[a]; return { id: nid('ad'), label, line: `${range(1, 220)}, ${pick(STREETS)}`, area: a, pin: String(641000 + range(1, 45)), lat: la + (rnd() - 0.5) * 0.01, lng: ln + (rnd() - 0.5) * 0.01 } }
    const addresses = [mkAddr(commercial ? 'Shop / Office' : 'Home', area)]
    if (rnd() > 0.65) addresses.push(mkAddr(commercial ? 'Warehouse' : 'Parents’ house', pick(AREAS)))
    customers.push({
      id: `c${i + 1}`, name: i === 0 ? 'Karthik Raja' : commercial ? BIZ[Math.floor(i / 5)] : `${first} ${last}`, phone: `+91 90000 1${String(i + 1).padStart(4, '0')}`,
      email: `customer${i + 1}.demo@example.com`, type: commercial ? 'commercial' : 'residential', addresses, joinedAt: iso(addDays(now, -range(5, 400))), demo: true,
      referralCode: `YUVAS${String(1000 + i * 13)}`, company: commercial ? BIZ[Math.floor(i / 5)] : undefined,
    })
  }
  const customerOf = (id: string) => customers.find(c => c.id === id)!

  // Bookings ----------------------------------------------------------------------------------
  const bookings: Booking[] = []; const payments: Payment[] = []; const invoices: Invoice[] = []; const walletTxs: WalletTx[] = []; const reviews: Review[] = []; const automations: Automation[] = []
  const notifications: Notification[] = []
  const svcPool = SERVICES.filter(s => s.enabled && s.id !== 'amc')
  const weighted = (): string => { const s = rnd(); const pool = svcPool.map(x => (x.popular ? 3 : 1)); const tot = pool.reduce((a, b) => a + b, 0); let r = s * tot; for (let i = 0; i < svcPool.length; i++) { r -= pool[i]; if (r <= 0) return svcPool[i].id } return svcPool[0].id }
  let invoiceNo = 0

  type Plan = { status: BookingStatus; day: number; tech?: string; cust?: string; svc?: string; kind?: Booking['kind']; pay?: 'online' | 'cash'; hour?: number; paid?: boolean; withdrawal?: boolean }
  const mk = (p: Plan) => {
    const svcId = p.svc ?? weighted(); const svc = SERVICES.find(s => s.id === svcId)!
    let cust = p.cust ? customerOf(p.cust) : pick(customers)
    if (svcId === 'commercial' && cust.type !== 'commercial' && !p.cust) cust = pick(customers.filter(c => c.type === 'commercial'))
    const address = pick(cust.addresses)
    const sizes = config.sizes.filter(s => s.type === cust.type); const size = pick(sizes)
    let tech = p.tech ? technicians.find(t => t.id === p.tech) : undefined
    const needsTech = !['requested', 'confirmed', 'cancelled'].includes(p.status) || p.tech
    if (!tech && needsTech) { const pool = approvedTechs.filter(t => t.skills.includes(svcId)); tech = pick(pool.filter(t => t.areas.includes(address.area)).concat(pool.length ? [] : approvedTechs).concat(pool.length ? [] : [])) ?? pick(pool.length ? pool : approvedTechs) }
    const kind = p.kind ?? 'instant'
    const price = kind === 'inspection' ? 0 : servicePrice(svc, size.id, config)
    const coupon = rnd() > 0.78 ? COUPONS[1] : undefined
    const discount = coupon && kind === 'instant' ? Math.round(price * 0.1) : 0
    const total = price - discount
    const date = ymd(at(p.day, 0)); let created = at(Math.min(p.day, 0) - range(0, 2), range(8, 20), range(0, 59)); if (created > now) created = new Date(now.getTime() - range(5, 600) * 60000)
    const hist: HistoryEntry[] = []
    const chain: BookingStatus[] = ['requested', 'confirmed', 'assigned', 'on_the_way', 'arrived', 'otp_verified', 'in_progress', 'completed', 'payment_pending', 'payment_completed']
    const upto = p.status === 'cancelled' ? 1 : p.status === 'rescheduled' ? 2 : chain.indexOf(p.status)
    let t = new Date(created)
    for (let k = 0; k <= upto; k++) { hist.push({ status: chain[k], at: iso(t), by: k < 2 ? 'system' : k === 2 ? 'technician' : k < 8 ? 'technician' : 'system' }); t = new Date(t.getTime() + range(5, 40) * 60000) }
    if (p.status === 'cancelled') hist.push({ status: 'cancelled', at: iso(t), by: 'customer', note: 'Plan changed' })
    if (p.status === 'rescheduled') hist.push({ status: 'rescheduled', at: iso(t), by: 'admin', note: 'Customer asked for a later date' })
    const paidFlag = p.status === 'payment_completed' || (p.paid ?? false)
    const pay = p.pay ?? (rnd() > 0.45 ? 'online' : 'cash')
    const done = ['completed', 'payment_pending', 'payment_completed'].includes(p.status)
    const b: Booking = {
      id: `YP-${String(10000 + bookings.length + 1)}`, customerId: cust.id, serviceId: svcId, kind, propertyType: cust.type, sizeId: size.id, address, date, slot: SLOTS[p.hour ?? range(0, 4)],
      notes: pick(['', '', 'Please call before arriving', 'Gate code 4321', 'Pets at home', 'Kitchen is the main problem area']), photos: [], payMethod: pay, paid: paidFlag || (pay === 'online' && ['assigned', 'on_the_way', 'arrived', 'otp_verified', 'in_progress', 'confirmed'].includes(p.status) && kind !== 'quote' && rnd() > 0.3),
      price, discount, coupon: discount ? coupon?.code : undefined, total, status: p.status, techId: p.status === 'requested' || p.status === 'confirmed' || p.status === 'cancelled' ? undefined : tech?.id, otp: String(range(1000, 9999)),
      createdAt: iso(created), history: hist, rejectedBy: [], demo: true,
    }
    if (p.status === 'on_the_way') b.travel = { startedAt: iso(new Date(Date.now() - 4 * 60000)), etaMin: 18 }
    if (done) b.report = { chemicals: pick(['Imidacloprid 30.5% SC', 'Gel bait (Fipronil 0.05%)', 'Deltamethrin 2.5% WP', 'Bromadiolone rodent bait']), notes: 'Treatment completed as per procedure. Customer briefed on precautions.', areasTreated: pick(['Kitchen, bathrooms, drains', 'Skirting, doors, window frames', 'Entire premises', 'Bedrooms & living room']), before: [], after: [], checklist: Object.fromEntries(CHECKLIST.map(c => [c, true])) }
    if (p.status === 'requested' && kind === 'quote') b.notes = 'Need customised quotation for monthly service. ' + b.notes
    if (p.withdrawal && tech) b.withdrawal = { techId: tech.id, reason: 'Vehicle breakdown – unable to reach on time', at: iso(new Date()), state: 'pending' }
    bookings.push(b)

    if (done || p.status === 'payment_completed') {
      const payAt = iso(new Date(t.getTime() + 3600000))
      if (p.status === 'payment_completed') {
        payments.push({ id: nid('pay'), bookingId: b.id, method: b.payMethod, amount: total, status: 'paid', at: payAt, ref: b.payMethod === 'online' ? `rzp_demo_${range(1e5, 9e5)}` : 'CASH' })
        invoices.push({ id: nid('inv'), number: `YUV/${ymd(created).slice(0, 4)}/${String(++invoiceNo).padStart(4, '0')}`, bookingId: b.id, customerId: cust.id, total, at: payAt })
        if (b.techId) walletTxs.push({ id: nid('wt'), techId: b.techId, type: 'credit', amount: Math.round(total * (1 - config.commissionPct / 100)), at: payAt, note: `Job ${b.id}`, bookingId: b.id })
      } else if (p.status === 'payment_pending') {
        payments.push({ id: nid('pay'), bookingId: b.id, method: b.payMethod, amount: total, status: 'pending', at: iso(t), ref: '—' })
      }
    }
    return b
  }

  // History (completed) – spread over ~5 months, trending upward
  for (let i = 0; i < 56; i++) mk({ status: 'payment_completed', day: -(Math.floor(Math.pow(rnd(), 1.12) * 150) + 2) })
  // Demo technician (t1) has a rich history incl. today / yesterday for earnings tiles
  for (const d of [0, 0, -1, -2, -3, -5, -8, -12, -17, -23, -29, -38]) mk({ status: 'payment_completed', day: d, tech: 't1', svc: pick(['termite', 'cockroach', 'general', 'residential', 'bedbug']) })
  // Demo customer (c1) history
  mk({ status: 'payment_completed', day: -42, cust: 'c1', svc: 'cockroach', tech: 't1', pay: 'online' })
  mk({ status: 'payment_completed', day: -110, cust: 'c1', svc: 'termite', tech: 't3', pay: 'cash' })
  mk({ status: 'payment_pending', day: -1, cust: 'c1', svc: 'general', tech: 't1', pay: 'cash' })
  for (let i = 0; i < 6; i++) mk({ status: 'payment_pending', day: -range(0, 2), pay: 'cash' })
  // Cancelled
  for (let i = 0; i < 6; i++) mk({ status: 'cancelled', day: -range(-3, 20) })
  // Live jobs today
  mk({ status: 'assigned', day: 0, tech: 't2', hour: 3 }); mk({ status: 'on_the_way', day: 0, tech: 't4', hour: 2, svc: 'bedbug' }); mk({ status: 'arrived', day: 0, tech: 't5', hour: 1 })
  mk({ status: 'in_progress', day: 0, tech: 't7', hour: 1, svc: 'rodent' }); mk({ status: 'otp_verified', day: 0, tech: 't3', hour: 2, svc: 'termite' })
  // Open requests (no technician yet) – 3 are relevant for demo tech t1
  mk({ status: 'confirmed', day: 0, svc: 'termite', cust: 'c6', hour: 4 })
  mk({ status: 'confirmed', day: 1, svc: 'cockroach', cust: 'c7', hour: 1 })
  mk({ status: 'confirmed', day: 1, svc: 'general', cust: 'c8', hour: 0 })
  mk({ status: 'confirmed', day: 2, svc: 'rodent', cust: 'c9', hour: 2 })
  mk({ status: 'confirmed', day: 2, svc: 'fly', cust: 'c10', hour: 3 })
  // Quotation / inspection requests
  mk({ status: 'requested', day: 3, svc: 'commercial', kind: 'quote', cust: 'c10' }); mk({ status: 'requested', day: 2, svc: 'commercial', kind: 'quote', cust: 'c15' })
  mk({ status: 'requested', day: 2, svc: 'termite', kind: 'inspection', cust: 'c11' }); mk({ status: 'requested', day: 4, svc: 'preconstruction', kind: 'quote', cust: 'c12' })
  // Upcoming assigned
  mk({ status: 'assigned', day: 1, tech: 't1', hour: 2, svc: 'termite', cust: 'c1', pay: 'online' })
  mk({ status: 'assigned', day: 2, tech: 't3', svc: 'woodborer' }); mk({ status: 'assigned', day: 3, tech: 't2', svc: 'cockroach' }); mk({ status: 'assigned', day: 1, tech: 't8', svc: 'bedbug' })
  mk({ status: 'rescheduled', day: 4, tech: 't1', svc: 'general', hour: 0 }); mk({ status: 'rescheduled', day: 5, tech: 't5', svc: 'fly' })
  mk({ status: 'in_progress', day: 0, tech: 't9', svc: 'commercial', withdrawal: true })
  // Fill up to 100 with completed (not yet paid) and history
  while (bookings.length < 100) mk({ status: 'payment_completed', day: -(range(3, 120)) })
  bookings.splice(100)

  // Re-number ids chronologically by createdAt for realism
  bookings.sort((a, b) => a.createdAt.localeCompare(b.createdAt)).forEach((b, i) => { const old = b.id; const nu = `YP-${10001 + i}`; b.id = nu; payments.forEach(p => p.bookingId === old && (p.bookingId = nu)); invoices.forEach(p => p.bookingId === old && (p.bookingId = nu)); walletTxs.forEach(p => p.bookingId === old && (p.bookingId = nu, p.note = `Job ${nu}`)) })

  // Reviews
  bookings.filter(b => b.status === 'payment_completed' && b.techId).forEach((b, i) => {
    if (i % 3 === 2) return
    const r = rnd(); const rating = r < 0.62 ? 5 : r < 0.87 ? 4 : r < 0.95 ? 3 : 2
    b.rating = rating
    reviews.push({ id: nid('rv'), bookingId: b.id, customerId: b.customerId, techId: b.techId, serviceId: b.serviceId, rating, text: rating >= 4 ? pick(REV_GOOD) : rating === 3 ? pick(REV_OK) : pick(REV_BAD), tags: rating >= 4 ? [pick(['On time', 'Professional', 'Clean work']), pick(['Explained clearly', 'Friendly', 'Great value'])] : [], at: b.history[b.history.length - 1].at })
  })
  technicians.forEach(t => { const rs = reviews.filter(r => r.techId === t.id); if (rs.length) t.rating = Math.round((rs.reduce((a, r) => a + r.rating, 0) / rs.length) * 10) / 10 })

  // Wallet withdrawals (payouts)
  const withdrawals: DB['withdrawals'] = []
  approvedTechs.forEach((t, i) => {
    const bal = walletTxs.filter(w => w.techId === t.id).reduce((a, w) => a + (w.type === 'credit' ? w.amount : -w.amount), 0)
    if (bal > 4000 && i % 2 === 0) { const amt = Math.floor(bal * 0.5 / 100) * 100; const at2 = iso(addDays(now, -range(6, 25))); withdrawals.push({ id: nid('wd'), techId: t.id, amount: amt, at: at2, status: 'approved' }); walletTxs.push({ id: nid('wt'), techId: t.id, type: 'debit', amount: amt, at: at2, note: 'Withdrawal to bank' }) }
  })
  ;['t2', 't5', 't7'].forEach(id => { const bal = walletTxs.filter(w => w.techId === id).reduce((a, w) => a + (w.type === 'credit' ? w.amount : -w.amount), 0); if (bal > 1000) withdrawals.push({ id: nid('wd'), techId: id, amount: Math.floor(bal * 0.6 / 100) * 100, at: iso(addDays(now, -1)), status: 'pending' }) })

  // AMC contracts ------------------------------------------------------------------------------
  const contracts: Contract[] = []
  const mkContract = (custId: string, planId: string, startOff: number, label?: string) => {
    const plan = PLANS.find(p => p.id === planId)!; const cust = customerOf(custId); const start = addDays(now, startOff); const end = addDays(start, 365)
    const gap = Math.round(365 / plan.visits)
    contracts.push({ id: nid('amc'), customerId: custId, planId, address: cust.addresses[0], start: ymd(start), end: ymd(end), amount: plan.price, autoRenew: rnd() > 0.5, status: end < now ? 'expired' : 'active', propertyLabel: label ?? cust.addresses[0].label,
      visits: Array.from({ length: plan.visits }, (_, k) => { const d = addDays(start, k * gap + (plan.visits === 1 ? 0 : 0)); return { date: ymd(d), status: d < addDays(now, -1) ? 'done' as const : 'scheduled' as const } }) })
  }
  mkContract('c1', 'plan-q-res', -150, 'Home – RS Puram')
  mkContract('c5', 'plan-m-com', -200); mkContract('c10', 'plan-q-com', -340); mkContract('c15', 'plan-h-com', -355); mkContract('c20', 'plan-m-com', -90)
  mkContract('c25', 'plan-q-com', -310); mkContract('c30', 'plan-a-com', -380); mkContract('c3', 'plan-h-res', -120); mkContract('c8', 'plan-a-res', -335); mkContract('c12', 'plan-q-res', -60); mkContract('c14', 'plan-a-res', -20); mkContract('c35', 'plan-m-com', -30)

  // Tickets ------------------------------------------------------------------------------------
  const tickets: Ticket[] = [
    ['c3', 'Cockroaches back after 3 weeks', 'complaint', 'open'], ['c9', 'Invoice needs GST number', 'query', 'open'], ['c14', 'Technician was very helpful – thank you', 'feedback', 'resolved'],
    ['c18', 'Rescheduling my booking took too long', 'complaint', 'open'], ['c22', 'Want quote for 3 outlets', 'query', 'resolved'], ['c27', 'Charged twice for online payment', 'complaint', 'open'], ['c31', 'Suggest evening slots', 'feedback', 'resolved'], ['c40', 'Escalated from AI assistant: pricing for warehouse', 'escalation', 'open'],
  ].map(([c, s, k, st], i) => ({ id: `TK-${2001 + i}`, customerId: c as string, subject: s as string, kind: k as Ticket['kind'], status: st as 'open' | 'resolved', createdAt: iso(addDays(now, -(i * 2 + 1))), messages: [{ from: 'customer' as const, text: s as string, at: iso(addDays(now, -(i * 2 + 1))) }, ...(st === 'resolved' ? [{ from: 'admin' as const, text: 'Thank you for reaching out. This has been resolved.', at: iso(addDays(now, -(i * 2))) }] : [])] }))

  // Notifications -------------------------------------------------------------------------------
  const note = (to: string, title: string, body: string, minsAgo: number, kind: Notification['kind'] = 'system', bookingId?: string): Notification => ({ id: nid('nt'), to, title, body, at: iso(new Date(Date.now() - minsAgo * 60000)), read: minsAgo > 400, kind, bookingId })
  const openT = bookings.filter(b => b.status === 'confirmed' && !b.techId)
  notifications.push(
    note('admin', 'New booking requested', `${openT[0]?.id ?? 'YP-10090'} • Termite Control • RS Puram`, 12, 'booking', openT[0]?.id), note('admin', 'Technician withdrawal request', 'A technician asked to withdraw from an in-progress job', 35, 'booking'),
    note('admin', 'New technician registered', 'Gopinath K is awaiting document verification', 90, 'system'), note('admin', 'Payment received', '₹1,299 received online', 180, 'payment'), note('admin', 'AMC renewal due', '4 contracts expire in the next 30 days', 600, 'amc'),
    note('admin', 'Customer complaint', 'TK-2001 needs attention', 900, 'system'),
    note('c1', 'Quarterly visit scheduled', 'Your AMC visit is scheduled soon. Tap to view schedule.', 300, 'amc'), note('c1', 'Use WELCOME100', 'Flat ₹100 off on your next booking', 800, 'promo'), note('c1', 'Payment pending', 'Please settle the cash payment for your recent service', 60, 'payment'),
    note('t1', 'Welcome to YUVAS Partner', 'You are approved. Go online to start receiving jobs.', 2000, 'system'), note('t1', 'Weekly payout processed', '₹3,000 sent to your bank account', 1500, 'payment'),
  )
  const demoT = technicians[0]
  openT.filter(b => demoT.skills.includes(b.serviceId) && demoT.areas.includes(b.address.area)).forEach((b, i) => notifications.push(note('t1', 'New job request', `${SERVICES.find(s => s.id === b.serviceId)!.name} • ${b.address.area}`, 6 + i * 3, 'booking', b.id)))

  // Automations ------------------------------------------------------------------------------
  bookings.filter(b => b.status === 'payment_completed').slice(-8).forEach((b, i) => {
    automations.push({ id: nid('au'), kind: 'feedback', bookingId: b.id, customerId: b.customerId, dueAt: iso(addDays(now, -i)), status: i > 2 ? 'sent' : 'scheduled', message: 'How was your YUVAS service? Rate your technician.' })
    automations.push({ id: nid('au'), kind: 'followup', bookingId: b.id, customerId: b.customerId, dueAt: iso(addDays(now, 14 + i)), status: 'scheduled', message: 'Follow-up check: any pest activity after treatment?' })
  })
  contracts.filter(c => c.status === 'active').forEach(c => { const d = Math.round((new Date(c.end).getTime() - now.getTime()) / 864e5); if (d < 45) automations.push({ id: nid('au'), kind: 'renewal', contractId: c.id, customerId: c.customerId, dueAt: iso(addDays(now, Math.max(0, d - 30))), status: d < 30 ? 'sent' : 'scheduled', message: 'Your AMC expires soon. Renew to keep protection active.' }) })

  const campaigns: DB['campaigns'] = [
    { id: 'cm1', name: 'Monsoon rodent alert', channel: 'whatsapp', segment: 'All residential customers', message: 'Monsoon is here – book rodent control and get 15% off with MONSOON15.', sentAt: iso(addDays(now, -12)), reach: 1840, opened: 1322 },
    { id: 'cm2', name: 'Festive offer', channel: 'push', segment: 'All customers', message: 'Festive 25% off – this week only!', sentAt: iso(addDays(now, -22)), reach: 2410, opened: 1480 },
    { id: 'cm3', name: 'AMC renewal nudge', channel: 'whatsapp', segment: 'Contracts expiring in 30 days', message: 'Renew your YUVAS AMC today and save 10%.', sentAt: iso(addDays(now, -5)), reach: 142, opened: 118 },
    { id: 'cm4', name: 'Win-back: 90 days inactive', channel: 'push', segment: 'No booking in 90 days', message: 'We miss you! Use YUVAS10 for 10% off.', sentAt: iso(addDays(now, -3)), reach: 560, opened: 244 },
  ]
  const audit: DB['audit'] = [
    { id: 'au1', at: iso(addDays(now, -1)), actor: 'Admin (demo)', action: 'Approved technician', entity: 'Saravanan G' }, { id: 'au2', at: iso(addDays(now, -2)), actor: 'Admin (demo)', action: 'Suspended technician', entity: 'Elango V' },
    { id: 'au3', at: iso(addDays(now, -3)), actor: 'System', action: 'Seeded demonstration data', entity: 'database' },
  ]
  return { version: DB_VERSION, seededAt: iso(now), categories: CATEGORIES, services: SERVICES.map(s => ({ ...s })), customers, technicians, bookings, payments, invoices, walletTxs, withdrawals, reviews, notifications, coupons: COUPONS.map(c => ({ ...c })), banners: BANNERS.map(b => ({ ...b })), campaigns, plans: PLANS.map(p => ({ ...p })), contracts, tickets, automations, audit, config, seq }
}
