import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { Search, MapPin, Bell, ChevronRight, ChevronLeft, ShoppingCart, ScanSearch, Bot, Star, Camera, X, Clock, ShieldCheck, Plus, LocateFixed, Sparkles } from 'lucide-react'
import { useDB } from '@/core/store'
import { servicePrice } from '@/core/pricing'
import { inr, compressImage, ago, relDay, today } from '@/core/format'
import { AREAS, AREA_GEO, STATUS_LABEL } from '@/core/constants'
import type { BookingKind, Service } from '@/core/types'
import { ServiceArt, Sheet, Segmented, Field, Skeleton, EmptyState, useToast, cx, Stars, StatusBadge } from '@/ui/kit'
import { useCustomer } from './ctx'
import { api } from '@/core/store'

export const useLoading = (ms = 450) => { const [l, setL] = useState(true); useEffect(() => { const t = setTimeout(() => setL(false), ms); return () => clearTimeout(t) }, [ms]); return l }
export const Back = ({ title, right }: { title: string; right?: React.ReactNode }) => { const nav = useNavigate(); return <div className="sticky top-0 z-10 flex items-center gap-2 bg-ink-50/95 px-4 py-3 backdrop-blur"><button onClick={() => nav(-1)} aria-label="Back" className="rounded-full bg-white p-2 shadow-card"><ChevronLeft size={18} /></button><h1 className="flex-1 font-display text-lg font-bold">{title}</h1>{right}</div> }

function LocationSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { me, address, setAddressId } = useCustomer(); const toast = useToast(); const [busy, setBusy] = useState(false); const [area, setArea] = useState(AREAS[0]); const [line, setLine] = useState('')
  const detect = () => { setBusy(true); setTimeout(() => { setBusy(false); const a = api.addAddress(me.id, { label: 'Current location', line: '45, Detected Road', area: 'Gandhipuram', pin: '641012', lat: AREA_GEO.Gandhipuram[0], lng: AREA_GEO.Gandhipuram[1] }); setAddressId(a.id); toast({ title: 'Location detected', body: 'Gandhipuram, Coimbatore (simulated GPS)' }); onClose() }, 1100) }
  const add = () => { if (!line.trim()) return; const a = api.addAddress(me.id, { label: 'Other', line, area, pin: '6410' + String(10 + AREAS.indexOf(area)), lat: AREA_GEO[area][0], lng: AREA_GEO[area][1] }); setAddressId(a.id); setLine(''); onClose() }
  return <Sheet open={open} onClose={onClose} title="Service location">
    <button className="btn btn-ghost mb-3 w-full" onClick={detect} disabled={busy}><LocateFixed size={16} /> {busy ? 'Detecting…' : 'Detect my location'}</button>
    <p className="label">Saved addresses</p><div className="mb-4 space-y-2">{me.addresses.map(a => <button key={a.id} onClick={() => { setAddressId(a.id); onClose() }} className={cx('flex w-full items-start gap-3 rounded-2xl border p-3 text-left', a.id === address?.id ? 'border-brand-600 bg-brand-50' : 'border-ink-200')}><MapPin size={18} className="mt-0.5 text-brand-700" /><span className="text-sm"><b>{a.label}</b><br /><span className="text-ink-500">{a.line}, {a.area}</span></span></button>)}</div>
    <p className="label">Add new address</p><div className="space-y-2"><input className="input" placeholder="Door no, street, landmark" value={line} onChange={e => setLine(e.target.value)} /><select className="input" value={area} onChange={e => setArea(e.target.value)}>{AREAS.map(a => <option key={a}>{a}</option>)}</select><button className="btn btn-primary w-full" onClick={add}><Plus size={16} /> Save address</button></div>
  </Sheet>
}

export function Home() {
  const db = useDB(); const { me, address, cart, t } = useCustomer(); const nav = useNavigate(); const [loc, setLoc] = useState(false); const [q, setQ] = useState(''); const loading = useLoading(); const [bi, setBi] = useState(0)
  const banners = db.banners.filter(b => b.active); const services = db.services.filter(s => s.enabled)
  useEffect(() => { const i = setInterval(() => setBi(x => x + 1), 4500); return () => clearInterval(i) }, [])
  const unread = db.notifications.filter(n => n.to === me.id && !n.read).length
  const active = db.bookings.filter(b => b.customerId === me.id && !['payment_completed', 'cancelled'].includes(b.status)).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]
  const lastDone = db.bookings.filter(b => b.customerId === me.id && b.status === 'payment_completed').sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]
  const results = q ? services.filter(s => (s.name + s.tagline + s.description).toLowerCase().includes(q.toLowerCase())) : []
  const tone = { green: 'from-brand-700 to-brand-900 text-white', amber: 'from-sun-300 to-sun-500 text-ink-900', ink: 'from-ink-800 to-ink-900 text-white', clay: 'from-clay-500 to-clay-600 text-white' }
  const bn = banners[bi % Math.max(1, banners.length)]
  return <div className="pb-6">
    <div className="bg-brand-800 px-4 pb-14 pt-5 text-white"><div className="flex items-center justify-between">
      <button onClick={() => setLoc(true)} className="text-left"><p className="text-[11px] font-semibold text-brand-200">{t('Your location')}</p><p className="flex items-center gap-1 font-bold"><MapPin size={15} className="text-sun-300" />{address ? `${address.label} • ${address.area}` : 'Select location'}<ChevronRight size={14} className="rotate-90" /></p></button>
      <div className="flex gap-2"><Link to="/customer/cart" aria-label="Cart" className="relative rounded-full bg-white/15 p-2.5"><ShoppingCart size={18} />{cart.length > 0 && <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-sun-400 text-[10px] font-bold text-ink-900">{cart.length}</span>}</Link>
        <Link to="/customer/notifications" aria-label="Notifications" className="relative rounded-full bg-white/15 p-2.5"><Bell size={18} />{unread > 0 && <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-clay-500 text-[10px] font-bold">{unread}</span>}</Link></div></div>
      <h1 className="mt-5 font-display text-2xl font-extrabold leading-tight">{t('Good morning')}, {me.name.split(' ')[0]}.<br /><span className="text-sun-300">Pest-free, worry-free.</span></h1></div>
    <div className="-mt-7 px-4"><div className="relative"><Search size={18} className="absolute left-4 top-3.5 text-ink-400" /><input value={q} onChange={e => setQ(e.target.value)} placeholder={t('Search pest control services')} className="input rounded-2xl py-3.5 !pl-11 shadow-pop" aria-label="Search services" /></div>
      {q && <div className="card mt-2 divide-y divide-ink-100 overflow-hidden">{results.length ? results.map(s => <Link key={s.id} to={`/customer/service/${s.id}`} className="flex items-center gap-3 p-3"><ServiceArt s={s} className="h-11 w-11 rounded-xl" /><div><p className="text-sm font-bold">{s.name}</p><p className="text-xs text-ink-500">{s.tagline}</p></div></Link>) : <EmptyState title="No services found" body={`Nothing matches “${q}”. Try “termite” or “rats”.`} />}</div>}</div>

    {active && <Link to={`/customer/booking/${active.id}`} className="mx-4 mt-4 flex items-center gap-3 rounded-3xl border border-brand-200 bg-brand-50 p-4"><span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-white"><Clock size={18} /><span className="absolute inset-0 animate-ping2 rounded-full bg-brand-500/40" /></span><div className="min-w-0 flex-1"><p className="text-xs font-semibold text-brand-700">Active booking • {active.id}</p><p className="truncate font-bold">{db.services.find(s => s.id === active.serviceId)?.name}</p><p className="text-xs text-ink-500">{STATUS_LABEL[active.status]}</p></div><ChevronRight size={18} /></Link>}

    <div className="mt-4 px-4">{loading ? <Skeleton className="h-36" /> : bn && <div key={bn.id} className={cx('relative animate-fadeUp overflow-hidden rounded-3xl bg-gradient-to-br p-5', tone[bn.tone])}>
      <svg className="absolute -right-6 -top-6 h-40 w-40 opacity-20" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="6" /><circle cx="50" cy="50" r="28" fill="none" stroke="currentColor" strokeWidth="6" /></svg>
      <p className="text-[11px] font-bold uppercase tracking-wider opacity-80">{bn.season}</p><h2 className="mt-1 max-w-[16rem] font-display text-xl font-extrabold leading-tight">{bn.title}</h2><p className="mt-1 text-sm opacity-80">{bn.subtitle}</p>
      <button onClick={() => nav(bn.serviceId ? (bn.serviceId === 'amc' ? '/customer/amc' : `/customer/service/${bn.serviceId}`) : '/customer/profile')} className="btn mt-3 rounded-full bg-white px-4 py-2 text-brand-800">{bn.cta} <ChevronRight size={14} /></button>
      <div className="absolute bottom-3 right-4 flex gap-1">{banners.map((_, k) => <span key={k} className={cx('h-1.5 rounded-full bg-current transition-all', k === bi % banners.length ? 'w-5 opacity-90' : 'w-1.5 opacity-40')} />)}</div></div>}</div>

    <Section title={t('Popular services')} link="/customer/services">
      <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1">{loading ? [0, 1, 2].map(i => <Skeleton key={i} className="h-48 w-40 shrink-0" />) : services.filter(s => s.popular).map(s => <Link key={s.id} to={`/customer/service/${s.id}`} className="card w-40 shrink-0 overflow-hidden transition hover:-translate-y-0.5">
        <ServiceArt s={s} className="h-24 w-full" /><div className="p-3"><p className="text-sm font-bold leading-tight">{s.name}</p><p className="mt-0.5 text-xs text-ink-500">from {inr(servicePrice(s, '1bhk', db.config))}</p><p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-brand-700"><Star size={11} className="fill-sun-400 text-sun-400" />4.8 • {s.warrantyMonths}m warranty</p></div></Link>)}</div></Section>

    <Section title="Browse by category"><div className="grid grid-cols-4 gap-2">{services.filter(s => s.id !== 'amc').slice(0, 8).map(s => <Link key={s.id} to={`/customer/service/${s.id}`} className="flex flex-col items-center gap-1.5 rounded-2xl bg-white p-2 py-3 text-center shadow-card"><ServiceArt s={s} className="h-11 w-11 rounded-2xl" /><span className="text-[10px] font-bold leading-tight">{s.name.replace(' Control', '').replace('Pre-construction Termite Treatment', 'Pre-construct')}</span></Link>)}</div></Section>

    <div className="mt-5 grid grid-cols-2 gap-3 px-4">
      <Link to="/customer/identify" className="card relative overflow-hidden p-4"><ScanSearch className="text-brand-600" /><p className="mt-2 text-sm font-bold">{t('Identify a pest with AI')}</p><p className="text-xs text-ink-500">Snap a photo</p><Sparkles size={14} className="absolute right-3 top-3 text-sun-500" /></Link>
      <Link to="/customer/assistant" className="card relative overflow-hidden p-4"><Bot className="text-brand-600" /><p className="mt-2 text-sm font-bold">{t('Ask YUVAS Assistant')}</p><p className="text-xs text-ink-500">Instant answers</p><Sparkles size={14} className="absolute right-3 top-3 text-sun-500" /></Link></div>

    <Link to="/customer/amc" className="mx-4 mt-4 flex items-center gap-3 rounded-3xl bg-gradient-to-r from-sun-100 to-sun-200 p-4"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sun-400"><ShieldCheck /></div><div className="flex-1"><p className="font-display font-bold">{t('Annual Maintenance')}</p><p className="text-xs text-ink-700">Monthly • Quarterly • Half-yearly • Annual plans</p></div><ChevronRight /></Link>

    {lastDone && <Section title="Book again"><Link to={`/customer/service/${lastDone.serviceId}`} className="card flex items-center gap-3 p-3"><ServiceArt s={db.services.find(s => s.id === lastDone.serviceId)!} className="h-14 w-14 rounded-2xl" /><div className="flex-1"><p className="font-bold">{db.services.find(s => s.id === lastDone.serviceId)?.name}</p><p className="text-xs text-ink-500">Last service {ago(lastDone.createdAt)}</p></div><span className="btn btn-primary px-3 py-2 text-xs">Repeat</span></Link></Section>}
    <LocationSheet open={loc} onClose={() => setLoc(false)} />
  </div>
}
const Section = ({ title, link, children }: { title: string; link?: string; children: React.ReactNode }) => <section className="mt-5 px-4"><div className="mb-3 flex items-end justify-between"><h2 className="font-display text-lg font-bold">{title}</h2>{link && <Link to={link} className="text-xs font-bold text-brand-700">See all</Link>}</div>{children}</section>

export function ServicesTab() {
  const db = useDB(); const { t } = useCustomer(); const [cat, setCat] = useState('all'); const loading = useLoading(300)
  const list = db.services.filter(s => s.enabled && (cat === 'all' || s.categoryId === cat)); const proposed = db.services.filter(s => s.proposed && !s.enabled)
  return <div className="px-4 pb-6 pt-5"><h1 className="font-display text-2xl font-extrabold">{t('All services')}</h1>
    <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4">{[{ id: 'all', name: 'All' }, ...db.categories].map(c => <button key={c.id} onClick={() => setCat(c.id)} className={cx('shrink-0 rounded-full px-4 py-2 text-xs font-bold', cat === c.id ? 'bg-brand-700 text-white' : 'bg-white text-ink-600 shadow-card')}>{c.name}</button>)}</div>
    <div className="mt-4 space-y-3">{loading ? [0, 1, 2, 3].map(i => <Skeleton key={i} className="h-28" />) : list.map(s => <Link key={s.id} to={s.id === 'amc' ? '/customer/amc' : `/customer/service/${s.id}`} className="card flex gap-3 overflow-hidden p-2.5 transition hover:shadow-pop"><ServiceArt s={s} className="h-24 w-24 shrink-0 rounded-2xl" /><div className="flex min-w-0 flex-1 flex-col justify-center"><p className="font-bold leading-tight">{s.name}</p><p className="mt-0.5 line-clamp-2 text-xs text-ink-500">{s.tagline}</p><div className="mt-2 flex items-center justify-between"><span className="text-sm font-extrabold text-brand-700">{s.id === 'amc' ? 'Plans from ₹1,499' : `from ${inr(servicePrice(s, '1bhk', db.config))}`}</span><span className="text-[10px] font-bold text-ink-500">{s.warrantyMonths ? `${s.warrantyMonths >= 12 ? s.warrantyMonths / 12 + ' yr' : s.warrantyMonths + ' mo'} warranty` : ''}</span></div></div></Link>)}</div>
    {!loading && proposed.length > 0 && <div className="mt-6 rounded-3xl border border-dashed border-ink-300 p-4"><p className="text-xs font-bold uppercase tracking-wide text-ink-500">Coming soon • proposed</p><div className="mt-2 flex flex-wrap gap-2">{proposed.map(s => <span key={s.id} className="rounded-full bg-ink-100 px-3 py-1.5 text-xs font-semibold text-ink-600">{s.name}</span>)}</div></div>}</div>
}

export function ServiceConfig({ svc, kind, open, onClose, onDone }: { svc: Service; kind: BookingKind; open: boolean; onClose: () => void; onDone: () => void }) {
  const db = useDB(); const { me, addToCart } = useCustomer(); const toast = useToast()
  const [pt, setPt] = useState<'residential' | 'commercial'>(me.type); const sizes = db.config.sizes.filter(s => s.type === pt); const [sizeId, setSizeId] = useState(sizes[0].id); const [notes, setNotes] = useState(''); const [photos, setPhotos] = useState<string[]>([])
  useEffect(() => { setSizeId(db.config.sizes.filter(s => s.type === pt)[0].id) }, [pt, db.config.sizes])
  const price = kind === 'inspection' ? 0 : servicePrice(svc, sizeId, db.config)
  const onFiles = async (fl: FileList | null) => { if (!fl) return; try { const imgs = await Promise.all([...fl].slice(0, 4 - photos.length).map(f => compressImage(f))); setPhotos(p => [...p, ...imgs].slice(0, 4)) } catch { toast({ title: 'Could not read that image', tone: 'warn' }) } }
  return <Sheet open={open} onClose={onClose} title={kind === 'inspection' ? 'Book free inspection' : kind === 'quote' ? 'Request customised quotation' : `Configure ${svc.name}`}
    footer={<div className="flex items-center gap-3"><div><p className="text-xs text-ink-500">{kind === 'quote' ? 'Estimate' : 'Price'}</p><p className="font-display text-xl font-extrabold">{kind === 'inspection' ? 'FREE' : inr(price)}</p></div><button className="btn btn-primary flex-1" onClick={() => { addToCart({ serviceId: svc.id, sizeId, propertyType: pt, photos, notes, kind }); onDone() }}>{kind === 'instant' ? 'Add & continue' : 'Continue'}</button></div>}>
    <div className="space-y-4 pb-2">
      <Field label="Property type"><Segmented value={pt} onChange={setPt} options={[{ v: 'residential', label: 'Residential' }, { v: 'commercial', label: 'Commercial' }]} /></Field>
      <Field label="Property size"><div className="grid gap-2">{sizes.map(s => <button key={s.id} onClick={() => setSizeId(s.id)} className={cx('flex items-center justify-between rounded-2xl border p-3 text-left text-sm font-semibold', sizeId === s.id ? 'border-brand-600 bg-brand-50' : 'border-ink-200')}>{s.label}{kind !== 'inspection' && <span className="text-brand-700">{inr(servicePrice(svc, s.id, db.config))}</span>}</button>)}</div></Field>
      <Field label="Photos of the problem (optional, up to 4)"><div className="flex flex-wrap gap-2">{photos.map((p, i) => <div key={i} className="relative"><img src={p} className="h-16 w-16 rounded-xl object-cover" alt="Upload" /><button aria-label="Remove" onClick={() => setPhotos(photos.filter((_, k) => k !== i))} className="absolute -right-1 -top-1 rounded-full bg-ink-900 p-0.5 text-white"><X size={12} /></button></div>)}{photos.length < 4 && <label className="flex h-16 w-16 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-ink-300 text-ink-400"><Camera size={18} /><input type="file" accept="image/*" multiple hidden onChange={e => onFiles(e.target.files)} /></label>}</div></Field>
      <Field label="Notes for the technician"><textarea className="input" rows={2} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Where are you seeing the pests?" /></Field>
    </div></Sheet>
}

export function ServiceDetail() {
  const { id } = useParams(); const db = useDB(); const nav = useNavigate(); const { cart } = useCustomer(); const svc = db.services.find(s => s.id === id)
  const [tab, setTab] = useState<'benefits' | 'procedure' | 'safety' | 'faq'>('benefits'); const [cfg, setCfg] = useState<BookingKind | null>(null); const [open, setOpen] = useState<number | null>(0)
  const reviews = useMemo(() => db.reviews.filter(r => r.serviceId === id).slice(0, 3), [db.reviews, id])
  useEffect(() => { if (id === 'amc') nav('/customer/amc', { replace: true }) }, [id, nav])
  if (!svc) return <div><Back title="Service" /><EmptyState title="Service not found" /></div>
  const avg = db.reviews.filter(r => r.serviceId === id); const rating = avg.length ? avg.reduce((a, r) => a + r.rating, 0) / avg.length : 4.8
  return <div className="pb-28"><div className="relative"><ServiceArt s={svc} big className="h-56 w-full" /><div className="absolute inset-x-0 top-0"><Back title="" right={<Link to="/customer/cart" className="rounded-full bg-white p-2 shadow-card" aria-label="Cart"><ShoppingCart size={18} />{cart.length > 0 && <span className="ml-1 text-xs font-bold">{cart.length}</span>}</Link>} /></div></div>
    <div className="-mt-6 rounded-t-[28px] bg-ink-50 px-4 pt-5"><div className="flex items-start justify-between gap-3"><div><h1 className="font-display text-2xl font-extrabold leading-tight">{svc.name}</h1><p className="text-sm text-ink-500">{svc.tagline}</p></div><div className="text-right"><p className="text-[11px] text-ink-500">from</p><p className="font-display text-xl font-extrabold text-brand-700">{inr(servicePrice(svc, '1bhk', db.config))}</p></div></div>
      <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold"><span className="flex items-center gap-1 rounded-full bg-white px-3 py-1.5 shadow-card"><Star size={12} className="fill-sun-400 text-sun-400" />{rating.toFixed(1)} ({avg.length || 120})</span><span className="flex items-center gap-1 rounded-full bg-white px-3 py-1.5 shadow-card"><Clock size={12} />{svc.duration}</span><span className="flex items-center gap-1 rounded-full bg-white px-3 py-1.5 shadow-card"><ShieldCheck size={12} />{svc.warrantyMonths >= 12 ? `${svc.warrantyMonths / 12}-year` : `${svc.warrantyMonths}-month`} warranty</span></div>
      <p className="mt-4 text-sm leading-relaxed text-ink-600">{svc.description}</p>
      <div className="mt-5"><Segmented value={tab} onChange={setTab} options={[{ v: 'benefits', label: 'Benefits' }, { v: 'procedure', label: 'Procedure' }, { v: 'safety', label: 'Safety' }, { v: 'faq', label: 'FAQs' }]} /></div>
      <div key={tab} className="card mt-3 animate-fadeUp p-4 text-sm">{tab === 'benefits' && <ul className="space-y-2">{svc.benefits.map(b => <li key={b} className="flex gap-2"><span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand-500" />{b}</li>)}</ul>}
        {tab === 'procedure' && <ol className="space-y-3">{svc.procedure.map((b, i) => <li key={b} className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-800">{i + 1}</span>{b}</li>)}</ol>}
        {tab === 'safety' && <ul className="space-y-2">{svc.safety.map(b => <li key={b} className="flex gap-2"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-brand-600" />{b}</li>)}</ul>}
        {tab === 'faq' && (svc.faqs.length ? svc.faqs.map((f, i) => <div key={f.q} className="border-b border-ink-100 py-2 last:border-0"><button className="flex w-full justify-between text-left font-bold" onClick={() => setOpen(open === i ? null : i)}>{f.q}<ChevronRight size={16} className={cx('transition', open === i && 'rotate-90')} /></button>{open === i && <p className="mt-1 text-ink-500">{f.a}</p>}</div>) : <EmptyState title="No FAQs yet" />)}</div>
      {reviews.length > 0 && <><h2 className="mb-2 mt-5 font-display text-lg font-bold">Customer reviews</h2><div className="space-y-2">{reviews.map(r => <div key={r.id} className="card p-3"><Stars value={r.rating} /><p className="mt-1 text-sm">{r.text}</p><p className="mt-1 text-xs text-ink-400">{ago(r.at)} • Demo review</p></div>)}</div></>}</div>
    <div className="absolute inset-x-0 bottom-0 z-20 border-t border-ink-100 bg-white/95 p-3 backdrop-blur"><div className="flex gap-2"><button className="btn btn-ghost flex-1 px-2 text-xs" onClick={() => setCfg('inspection')}>Free inspection</button><button className="btn btn-ghost flex-1 px-2 text-xs" onClick={() => setCfg('quote')}>Get quote</button><button className="btn btn-primary flex-[1.3]" onClick={() => setCfg('instant')}>Book now</button></div></div>
    {cfg && <ServiceConfig svc={svc} kind={cfg} open onClose={() => setCfg(null)} onDone={() => nav('/customer/cart')} />}</div>
}
