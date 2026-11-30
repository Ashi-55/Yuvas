import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, X, Star, Inbox, AlertTriangle, Bug, Rat, Bed, Wind, Trees, ShieldCheck, Home, Building2, Construction, CalendarCheck } from 'lucide-react'
import type { BookingStatus, Service } from '@/core/types'
import { STATUS_LABEL, STATUS_TONE } from '@/core/constants'
import { initials } from '@/core/utils'

export const cx = (...a: (string | false | undefined | null)[]) => a.filter(Boolean).join(' ')

export function Badge({ children, className }: { children: ReactNode; className?: string }) { return <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold', className)}>{children}</span> }
export const StatusBadge = ({ s }: { s: BookingStatus }) => <Badge className={STATUS_TONE[s]}>{STATUS_LABEL[s]}</Badge>
export const DemoTag = () => <span className="rounded-md bg-sun-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-sun-700">Demo data</span>

export function Avatar({ name, hue = 150, size = 40, src }: { name: string; hue?: number; size?: number; src?: string }) {
  if (src) return <img src={src} alt={name} style={{ width: size, height: size }} className="rounded-full object-cover" />
  return <span style={{ width: size, height: size, background: `hsl(${hue} 45% 88%)`, color: `hsl(${hue} 55% 25%)`, fontSize: size / 2.6 }} className="inline-flex shrink-0 items-center justify-center rounded-full font-bold">{initials(name)}</span>
}
export function Stars({ value, size = 14, onChange }: { value: number; size?: number; onChange?: (n: number) => void }) {
  return <span className="inline-flex gap-0.5">{[1, 2, 3, 4, 5].map(n => <button key={n} type="button" disabled={!onChange} onClick={() => onChange?.(n)} aria-label={`${n} star`}><Star size={size} className={n <= Math.round(value) ? 'fill-sun-400 text-sun-400' : 'text-ink-300'} /></button>)}</span>
}
export const Skeleton = ({ className }: { className?: string }) => <div className={cx('skel', className)} />
export function EmptyState({ icon, title, body, action }: { icon?: ReactNode; title: string; body?: string; action?: ReactNode }) {
  return <div className="flex flex-col items-center px-6 py-10 text-center animate-fadeUp"><div className="mb-3 flex h-16 w-16 items-center justify-center rounded-3xl bg-brand-50 text-brand-600">{icon ?? <Inbox size={28} />}</div><p className="font-display text-lg font-bold">{title}</p>{body && <p className="mt-1 max-w-xs text-sm text-ink-500">{body}</p>}{action && <div className="mt-4">{action}</div>}</div>
}
export function ErrorState({ title = 'Something went wrong', body = 'Please try again.', onRetry }: { title?: string; body?: string; onRetry?: () => void }) {
  return <div className="flex flex-col items-center px-6 py-10 text-center"><div className="mb-3 flex h-16 w-16 items-center justify-center rounded-3xl bg-clay-50 text-clay-600"><AlertTriangle size={28} /></div><p className="font-display text-lg font-bold">{title}</p><p className="mt-1 text-sm text-ink-500">{body}</p>{onRetry && <button className="btn btn-ghost mt-4" onClick={onRetry}>Try again</button>}</div>
}
export function SuccessCheck({ size = 88 }: { size?: number }) {
  return <div style={{ width: size, height: size }} className="animate-pop rounded-full bg-brand-600 p-5 shadow-pop"><svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="h-full w-full"><path d="M5 13l4 4L19 7" strokeDasharray="24" strokeDashoffset="24" className="animate-draw" /></svg></div>
}
export function Spinner({ className }: { className?: string }) { return <span className={cx('inline-block h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent', className)} /> }

export function Sheet({ open, onClose, title, children, wide, footer }: { open: boolean; onClose: () => void; title?: string; children: ReactNode; wide?: boolean; footer?: ReactNode }) {
  useEffect(() => { if (!open) return; const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h) }, [open, onClose])
  if (!open) return null
  return <div className="absolute inset-0 z-50 flex items-end justify-center bg-ink-900/50 backdrop-blur-[2px] sm:items-center" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
    <div onClick={e => e.stopPropagation()} className={cx('flex max-h-[92%] w-full flex-col rounded-t-[28px] bg-white shadow-pop animate-sheet sm:rounded-[28px]', wide ? 'sm:max-w-2xl' : 'sm:max-w-md')}>
      <div className="flex items-center justify-between px-5 pb-2 pt-4">{title ? <h3 className="font-display text-lg font-bold">{title}</h3> : <span />}<button onClick={onClose} aria-label="Close" className="rounded-full bg-ink-100 p-2"><X size={16} /></button></div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">{children}</div>
      {footer && <div className="border-t border-ink-100 px-5 py-3">{footer}</div>}
    </div></div>
}
export function Field({ label, children }: { label: string; children: ReactNode }) { return <label className="block"><span className="label">{label}</span>{children}</label> }
export function Segmented<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { v: T; label: string }[] }) {
  return <div className="flex gap-1 rounded-2xl bg-ink-100 p-1">{options.map(o => <button key={o.v} onClick={() => onChange(o.v)} className={cx('flex-1 rounded-xl px-3 py-2 text-xs font-bold transition', value === o.v ? 'bg-white text-brand-700 shadow-card' : 'text-ink-500')}>{o.label}</button>)}</div>
}
export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label?: string }) {
  return <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={cx('relative h-7 w-12 rounded-full transition', on ? 'bg-brand-600' : 'bg-ink-300')}><span className={cx('absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all', on ? 'left-[22px]' : 'left-0.5')} /></button>
}

// ---- toasts ----
type Toast = { id: number; title: string; body?: string; tone?: 'ok' | 'info' | 'warn' }
const ToastCtx = createContext<(t: Omit<Toast, 'id'>) => void>(() => {})
export const useToast = () => useContext(ToastCtx)
export function ToastHost({ children }: { children: ReactNode }) {
  const [list, setList] = useState<Toast[]>([]); const n = useRef(0)
  const add = useCallback((t: Omit<Toast, 'id'>) => { const id = ++n.current; setList(l => [...l.slice(-2), { ...t, id }]); setTimeout(() => setList(l => l.filter(x => x.id !== id)), 4200) }, [])
  return <ToastCtx.Provider value={add}>{children}
    <div className="pointer-events-none absolute inset-x-0 top-3 z-[60] flex flex-col items-center gap-2 px-3" aria-live="polite">{list.map(t => <div key={t.id} className="pointer-events-auto flex w-full max-w-sm animate-fadeUp items-start gap-3 rounded-2xl bg-ink-900 px-4 py-3 text-white shadow-pop">
      <span className={cx('mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full', t.tone === 'warn' ? 'bg-clay-500' : t.tone === 'info' ? 'bg-sky-500' : 'bg-brand-500')}><Check size={14} /></span><div className="min-w-0"><p className="text-sm font-bold">{t.title}</p>{t.body && <p className="text-xs text-ink-200">{t.body}</p>}</div></div>)}</div></ToastCtx.Provider>
}

// ---- service artwork (illustrated; swap `service.image` for real photography) ----
const ICONS = { bug: Bug, rat: Rat, bed: Bed, wind: Wind, trees: Trees, shield: ShieldCheck, home: Home, building: Building2, construction: Construction, calendar: CalendarCheck } as const
export function ServiceArt({ s, className, big }: { s: Pick<Service, 'icon' | 'hue' | 'image' | 'name'>; className?: string; big?: boolean }) {
  if (s.image) return <img src={s.image} alt={s.name} className={cx('object-cover', className)} />
  const I = ICONS[s.icon as keyof typeof ICONS] ?? Bug
  return <div className={cx('relative overflow-hidden', className)} style={{ background: `linear-gradient(145deg, ${s.hue}, ${s.hue}cc)` }} aria-label={s.name} role="img">
    <svg className="absolute inset-0 h-full w-full opacity-25" viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice"><circle cx="170" cy="20" r="60" fill="#fff" opacity=".35" /><circle cx="20" cy="110" r="50" fill="#fff" opacity=".25" /><path d="M0 90 Q50 60 100 85 T200 70 V120 H0Z" fill="#fff" opacity=".35" /></svg>
    <div className="absolute inset-0 flex items-center justify-center"><div className={cx('flex items-center justify-center rounded-3xl bg-white/20 text-white backdrop-blur-sm', big ? 'h-24 w-24' : 'h-12 w-12')}><I size={big ? 52 : 26} strokeWidth={1.8} /></div></div></div>
}
export function Logo({ light, size = 32 }: { light?: boolean; size?: number }) {
  return <span className="inline-flex items-center gap-2"><svg width={size} height={size} viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill={light ? '#fff' : '#14543A'} /><path d="M32 12 14 20v14c0 10 8 16 18 20 10-4 18-10 18-20V20z" fill="#F7B316" /><path d="M22 26l10 12 10-12" stroke={light ? '#14543A' : '#14543A'} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg><span className={cx('font-display text-xl font-extrabold tracking-tight', light ? 'text-white' : 'text-brand-800')}>YUVAS</span></span>
}
