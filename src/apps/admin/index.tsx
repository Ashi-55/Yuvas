import { useState } from 'react'
import { NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, CalendarCheck, Users, HardHat, Wrench, Wallet, Megaphone, ShieldCheck, LifeBuoy, Sparkles, Bell, RotateCcw, Menu, LogOut } from 'lucide-react'
import { api, useDB } from '@/core/store'
import { setSession, useSession } from '@/core/session'
import { ToastHost, Logo, DemoTag, useToast, cx, Sheet } from '@/ui/kit'
import { useNotifToasts } from '@/ui/shared'
import { ago } from '@/core/format'
import { Overview, Bookings } from './Operations'
import { Customers, Technicians, SupportPage } from './People'
import { ServicesPage, Finance, Marketing, AmcPage, AiPage } from './Business'

const NAV = [
  { to: '/admin', end: true, I: LayoutDashboard, l: 'Overview' }, { to: '/admin/bookings', I: CalendarCheck, l: 'Bookings' }, { to: '/admin/customers', I: Users, l: 'Customers' }, { to: '/admin/technicians', I: HardHat, l: 'Technicians' },
  { to: '/admin/services', I: Wrench, l: 'Services & pricing' }, { to: '/admin/amc', I: ShieldCheck, l: 'AMC contracts' }, { to: '/admin/finance', I: Wallet, l: 'Finance' }, { to: '/admin/marketing', I: Megaphone, l: 'Marketing' },
  { to: '/admin/support', I: LifeBuoy, l: 'Support & reviews' }, { to: '/admin/ai', I: Sparkles, l: 'AI & automation' },
]
function Shell() {
  const db = useDB(); const nav = useNavigate(); const toast = useToast(); const loc = useLocation(); const [bell, setBell] = useState(false); const [menu, setMenu] = useState(false); useNotifToasts('admin')
  const notes = db.notifications.filter(n => n.to === 'admin'); const unread = notes.filter(n => !n.read).length
  const badge = (to: string) => to === '/admin/technicians' ? db.technicians.filter(t => t.approval === 'pending').length + db.withdrawals.filter(w => w.status === 'pending').length : to === '/admin/bookings' ? db.bookings.filter(b => b.status === 'requested' || b.withdrawal?.state === 'pending').length : to === '/admin/support' ? db.tickets.filter(t => t.status === 'open').length : 0
  const Nav = <nav className="space-y-1" aria-label="Admin">{NAV.map(x => { const n = badge(x.to); return <NavLink key={x.to} to={x.to} end={x.end} onClick={() => setMenu(false)} className={({ isActive }) => cx('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition', isActive ? 'bg-white text-brand-800 shadow-card' : 'text-brand-100 hover:bg-white/10')}><x.I size={18} /><span className="flex-1">{x.l}</span>{n > 0 && <span className="rounded-full bg-sun-400 px-1.5 text-[10px] font-extrabold text-ink-900">{n}</span>}</NavLink> })}</nav>
  return <div className="relative flex h-full bg-ink-50">
    <aside className="hidden w-60 shrink-0 flex-col bg-brand-900 p-4 lg:flex"><div className="mb-6 px-1"><Logo light /><p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-brand-300">Admin console</p></div>{Nav}<div className="mt-auto rounded-2xl bg-white/5 p-3 text-[11px] text-brand-200"><DemoTag /><p className="mt-1.5">All data is fictional. Payments, SMS, maps & notifications are simulated.</p></div></aside>
    <div className="flex min-w-0 flex-1 flex-col"><header className="flex items-center gap-3 border-b border-ink-100 bg-white px-4 py-3"><button className="rounded-xl bg-ink-100 p-2 lg:hidden" onClick={() => setMenu(true)} aria-label="Menu"><Menu size={18} /></button><div className="lg:hidden"><Logo size={26} /></div><div className="flex-1" />
      <span className="hidden text-xs font-semibold text-ink-500 sm:block">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
      <button onClick={() => { if (confirm('Reset all demo data?')) { api.resetDemo(); toast({ title: 'Demo data reset' }) } }} className="btn btn-ghost px-3 py-2 text-xs"><RotateCcw size={14} /><span className="hidden sm:inline">Reset demo</span></button>
      <button onClick={() => setBell(true)} className="relative rounded-xl bg-ink-100 p-2.5" aria-label="Notifications"><Bell size={18} />{unread > 0 && <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-clay-500 px-1 text-[10px] font-bold text-white">{unread}</span>}</button>
      <button onClick={() => { setSession('admin', null); nav('/') }} className="rounded-xl bg-ink-100 p-2.5" aria-label="Log out"><LogOut size={18} /></button></header>
      <main key={loc.pathname} className="min-h-0 flex-1 animate-fadeUp overflow-y-auto p-4 lg:p-6"><Routes><Route index element={<Overview />} /><Route path="bookings" element={<Bookings />} /><Route path="customers" element={<Customers />} /><Route path="technicians" element={<Technicians />} /><Route path="services" element={<ServicesPage />} /><Route path="amc" element={<AmcPage />} /><Route path="finance" element={<Finance />} /><Route path="marketing" element={<Marketing />} /><Route path="support" element={<SupportPage />} /><Route path="ai" element={<AiPage />} /></Routes></main></div>
    {menu && <div className="absolute inset-0 z-40 lg:hidden" onClick={() => setMenu(false)}><div className="h-full w-64 bg-brand-900 p-4" onClick={e => e.stopPropagation()}><div className="mb-5"><Logo light /></div>{Nav}</div></div>}
    <Sheet open={bell} onClose={() => { setBell(false); api.markAllRead('admin') }} title="Notifications"><div className="space-y-2 pb-2">{notes.slice(0, 30).map(n => <div key={n.id} className="flex gap-3 rounded-2xl bg-ink-50 p-3"><span className={cx('mt-1.5 h-2 w-2 shrink-0 rounded-full', n.read ? 'bg-ink-300' : 'bg-clay-500')} /><div><p className="text-sm font-bold">{n.title}</p><p className="text-xs text-ink-500">{n.body}</p><p className="text-[10px] text-ink-400">{ago(n.at)}</p></div></div>)}</div></Sheet>
  </div>
}
function Gate() {
  return <div className="flex h-full items-center justify-center bg-brand-900 p-6"><div className="card w-full max-w-sm space-y-4 p-8 text-center"><Logo /><h1 className="font-display text-2xl font-extrabold">Admin sign-in</h1><p className="text-sm text-ink-500">Production uses email + password with role-based access (Supabase Auth).</p><button className="btn btn-primary w-full" onClick={() => setSession('admin', 'a1')}>Sign in as demo admin</button></div></div>
}
export default function AdminApp() { const sid = useSession('admin'); return <div className="h-full"><ToastHost>{sid ? <Shell /> : <Gate />}</ToastHost></div> }
