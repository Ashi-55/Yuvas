import type { Config, Coupon, Service } from './types'
export function servicePrice(svc: Service, sizeId: string, cfg: Config) {
  const size = cfg.sizes.find(s => s.id === sizeId) ?? cfg.sizes[0]
  return Math.round((svc.basePrice * size.mult * (1 - svc.discountPct / 100)) / 10) * 10
}
export function couponDiscount(c: Coupon | undefined, subtotal: number, serviceIds: string[] = []) {
  if (!c || !c.active || subtotal < c.minOrder) return 0
  if (c.code === 'MONSOON15' && !serviceIds.some(s => s === 'termite' || s === 'rodent')) return 0
  return c.type === 'flat' ? Math.min(c.value, subtotal) : Math.round((subtotal * c.value) / 100)
}
export function gstSplit(total: number, rate: number) { const taxable = total / (1 + rate / 100); return { taxable, gst: total - taxable, half: (total - taxable) / 2 } }
