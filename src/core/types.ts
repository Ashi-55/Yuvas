// Domain model. Mirrors supabase/migrations/0001_init.sql so the store can be swapped for Supabase later.
export type BookingStatus =
  | 'requested' | 'confirmed' | 'assigned' | 'on_the_way' | 'arrived' | 'otp_verified'
  | 'in_progress' | 'completed' | 'payment_pending' | 'payment_completed' | 'rescheduled' | 'cancelled'

export type BookingKind = 'instant' | 'inspection' | 'quote' | 'amc'
export type PayMethod = 'online' | 'cash'
export type Role = 'customer' | 'tech' | 'admin'

export interface ServiceCategory { id: string; name: string; tint: string }
export interface Faq { q: string; a: string }
export interface Service {
  id: string; categoryId: string; name: string; tagline: string; description: string
  benefits: string[]; procedure: string[]; safety: string[]; faqs: Faq[]
  basePrice: number; inspectionCharge: number; warrantyMonths: number; discountPct: number
  enabled: boolean; proposed?: boolean; onlinePay: boolean; cashPay: boolean
  image?: string; duration: string; popular?: boolean; icon: string; hue: string
}
export interface SizeOption { id: string; label: string; type: 'residential' | 'commercial'; mult: number }
export interface Address { id: string; label: string; line: string; area: string; pin: string; lat: number; lng: number }
export interface Customer {
  id: string; name: string; phone: string; email: string; type: 'residential' | 'commercial'
  addresses: Address[]; joinedAt: string; demo: boolean; referralCode: string; blocked?: boolean; company?: string
}
export type Approval = 'pending' | 'approved' | 'rejected' | 'suspended'
export interface TechDoc { kind: string; file: string; verified: boolean }
export interface Technician {
  id: string; name: string; phone: string; email: string; address: string; hue: number
  experience: number; skills: string[]; areas: string[]; approval: Approval
  availability: 'online' | 'offline'; docs: TechDoc[]; bank: { holder: string; account: string; ifsc: string }
  rating: number; joinedAt: string; photo?: string; demo: boolean; lat: number; lng: number
}
export interface HistoryEntry { status: BookingStatus; at: string; by: string; note?: string }
export interface ServiceReport {
  chemicals: string; notes: string; areasTreated: string; before: string[]; after: string[]; signature?: string
  checklist: Record<string, boolean>
}
export interface Booking {
  id: string; customerId: string; serviceId: string; kind: BookingKind; propertyType: 'residential' | 'commercial'
  sizeId: string; address: Address; date: string; slot: string; notes: string; photos: string[]
  payMethod: PayMethod; paid: boolean; price: number; discount: number; coupon?: string; total: number
  status: BookingStatus; techId?: string; otp: string; createdAt: string; history: HistoryEntry[]
  rejectedBy: string[]; withdrawal?: { techId: string; reason: string; at: string; state: 'pending' | 'approved' | 'rejected' }
  travel?: { startedAt: string; etaMin: number }; report?: ServiceReport; quote?: { amount: number; note: string; at: string; accepted?: boolean }
  rating?: number; amcId?: string; manual?: boolean; demo: boolean
}
export interface Payment { id: string; bookingId: string; method: PayMethod; amount: number; status: 'paid' | 'pending' | 'refunded'; at: string; ref: string }
export interface Invoice { id: string; number: string; bookingId: string; customerId: string; total: number; at: string }
export interface WalletTx { id: string; techId: string; type: 'credit' | 'debit'; amount: number; at: string; note: string; bookingId?: string }
export interface Withdrawal { id: string; techId: string; amount: number; at: string; status: 'pending' | 'approved' | 'rejected'; note?: string }
export interface Review { id: string; bookingId: string; customerId: string; techId?: string; serviceId: string; rating: number; text: string; tags: string[]; at: string }
export interface Notification { id: string; to: string; title: string; body: string; at: string; read: boolean; bookingId?: string; kind: 'booking' | 'payment' | 'system' | 'promo' | 'amc' }
export interface Coupon { id: string; code: string; label: string; type: 'flat' | 'percent'; value: number; minOrder: number; active: boolean; uses: number; expires: string }
export interface Banner { id: string; title: string; subtitle: string; cta: string; tone: 'green' | 'amber' | 'clay' | 'ink'; serviceId?: string; active: boolean; season?: string }
export interface Campaign { id: string; name: string; channel: 'push' | 'whatsapp'; segment: string; message: string; sentAt: string; reach: number; opened: number }
export interface Plan { id: string; name: string; frequency: 'monthly' | 'quarterly' | 'half-yearly' | 'annual'; visits: number; propertyType: 'residential' | 'commercial'; price: number; blurb: string; active: boolean }
export interface Contract {
  id: string; customerId: string; planId: string; address: Address; start: string; end: string
  visits: { date: string; status: 'scheduled' | 'done'; bookingId?: string }[]
  status: 'active' | 'expired' | 'cancelled'; amount: number; autoRenew: boolean; propertyLabel: string
}
export interface Ticket { id: string; customerId: string; subject: string; kind: 'complaint' | 'feedback' | 'query' | 'escalation'; status: 'open' | 'resolved'; bookingId?: string; messages: { from: 'customer' | 'admin' | 'bot'; text: string; at: string }[]; createdAt: string }
export interface Automation { id: string; kind: 'feedback' | 'followup' | 'renewal' | 'warranty'; bookingId?: string; contractId?: string; customerId: string; dueAt: string; status: 'scheduled' | 'sent'; message: string }
export interface AuditLog { id: string; at: string; actor: string; action: string; entity: string }
export interface Config { gstRate: number; sizes: SizeOption[]; referralReward: number; commissionPct: number; autoAllocate: boolean; businessName: string; whatsapp: string; phone: string }

export interface DB {
  version: number; seededAt: string
  categories: ServiceCategory[]; services: Service[]; customers: Customer[]; technicians: Technician[]
  bookings: Booking[]; payments: Payment[]; invoices: Invoice[]; walletTxs: WalletTx[]; withdrawals: Withdrawal[]
  reviews: Review[]; notifications: Notification[]; coupons: Coupon[]; banners: Banner[]; campaigns: Campaign[]
  plans: Plan[]; contracts: Contract[]; tickets: Ticket[]; automations: Automation[]; audit: AuditLog[]; config: Config
  seq: number
}
