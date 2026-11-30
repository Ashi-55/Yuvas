import { useState } from 'react'
import { NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { LayoutDashboard, Briefcase, Wallet, User, Clock, ChevronLeft, Camera } from 'lucide-react'
import { api, useDB } from '@/core/store'
import { setSession, useSession } from '@/core/session'
import { AREAS, AREA_GEO } from '@/core/constants'
import { PhoneShell } from '@/ui/PhoneShell'
import { useNotifToasts } from '@/ui/shared'
import { Logo, Field, useToast, cx, Avatar, Segmented } from '@/ui/kit'
import { compressImage } from '@/core/format'
import type { Technician } from '@/core/types'
import { TechDashboard, JobsTab, JobDetail } from './Jobs'
import { Earnings, TechNotifications, TechProfile, Performance, TechSupport } from './Money'

function Login() {
  const db = useDB(); const toast = useToast(); const [phone, setPhone] = useState(''); const [step, setStep] = useState<'phone' | 'otp' | 'reg'>('phone'); const [otp, setOtp] = useState('')
  const full = '+91 ' + phone.replace(/\D/g, '').replace(/^(\d{5})(\d{5}).*/, '$1 $2')
  return <div className="flex h-full flex-col bg-brand-900 p-6 text-white">
    <div className="mb-10 mt-4 flex items-center justify-between"><Logo light /><span className="rounded-full bg-sun-400 px-3 py-1 text-[11px] font-extrabold text-ink-900">PARTNER</span></div>
    {step === 'phone' && <div className="animate-fadeUp"><h1 className="font-display text-3xl font-extrabold">Earn on your schedule.</h1><p className="mb-6 mt-2 text-brand-200">Log in to receive pest control jobs near you.</p>
      <label className="label text-brand-200">Mobile number</label><input className="input" inputMode="numeric" maxLength={10} placeholder="90000 20001" value={phone} onChange={e => setPhone(e.target.value)} />
      <button className="btn btn-sun mt-4 w-full" onClick={() => { if (phone.replace(/\D/g, '').length !== 10) return toast({ title: 'Enter a valid number', tone: 'warn' }); setStep('otp'); toast({ title: 'Demo OTP: 1234', body: 'No real SMS is sent', tone: 'info' }) }}>Send OTP</button>
      <button className="btn mt-2 w-full bg-white/10 text-white" onClick={() => setPhone('9000020001')}>Use demo technician number</button>
      <button className="mt-8 w-full text-center text-sm font-semibold text-sun-300" onClick={() => setStep('reg')}>New technician? Register here →</button></div>}
    {step === 'otp' && <div className="animate-fadeUp"><h1 className="font-display text-3xl font-extrabold">Enter OTP</h1><p className="mb-6 mt-2 text-brand-200">Demo OTP is <b>1234</b></p><input className="input text-center font-display text-3xl tracking-[.6em]" maxLength={4} inputMode="numeric" value={otp} onChange={e => setOtp(e.target.value)} aria-label="OTP" />
      <button className="btn btn-sun mt-4 w-full" onClick={() => { if (otp !== '1234') return toast({ title: 'Incorrect OTP', tone: 'warn' }); const t = db.technicians.find(x => x.phone === full); if (t) setSession('tech', t.id); else setStep('reg') }}>Verify</button></div>}
    {step === 'reg' && <Register phone={phone ? full : ''} onBack={() => setStep('phone')} />}
  </div>
}

function Register({ phone, onBack }: { phone: string; onBack: () => void }) {
  const db = useDB(); const toast = useToast(); const [s, setS] = useState(0)
  const [f, setF] = useState({ name: '', phone, email: '', address: '', experience: 2, skills: [] as string[], areas: [] as string[], holder: '', account: '', ifsc: '', photo: '', docs: { 'Aadhaar card': false, 'PAN card': false, 'Police verification': false, 'Training certificate': false } as Record<string, boolean> })
  const set = (p: Partial<typeof f>) => setF(x => ({ ...x, ...p })); const tog = (k: 'skills' | 'areas', v: string) => set({ [k]: f[k].includes(v) ? f[k].filter(x => x !== v) : [...f[k], v] } as never)
  const next = () => {
    if (s === 0 && (!f.name || f.phone.length < 10 || !f.address)) return toast({ title: 'Fill name, phone and address', tone: 'warn' })
    if (s === 1 && (!f.skills.length || !f.areas.length)) return toast({ title: 'Pick at least one specialisation and area', tone: 'warn' })
    if (s === 2 && Object.values(f.docs).some(v => !v)) return toast({ title: 'Upload all identity documents', tone: 'warn' })
    if (s < 3) return setS(s + 1)
    if (!f.account || !f.ifsc) return toast({ title: 'Add bank details', tone: 'warn' })
    const t = api.registerTech({ name: f.name, phone: f.phone, email: f.email || 'tech@example.com', address: f.address, experience: f.experience, skills: f.skills, areas: f.areas, photo: f.photo || undefined, docs: Object.keys(f.docs).map(k => ({ kind: k, file: k.toLowerCase().replace(/ /g, '_') + '_demo.jpg', verified: false })), bank: { holder: f.holder || f.name, account: f.account, ifsc: f.ifsc } })
    setSession('tech', t.id)
  }
  return <div className="animate-fadeUp overflow-y-auto text-ink-900"><div className="mb-3 flex items-center gap-2 text-white"><button onClick={() => (s ? setS(s - 1) : onBack())} aria-label="Back" className="rounded-full bg-white/10 p-2"><ChevronLeft size={16} /></button><h1 className="font-display text-xl font-bold">Partner registration</h1><span className="ml-auto text-xs text-brand-200">Step {s + 1}/4</span></div>
    <div className="mb-4 flex gap-1">{[0, 1, 2, 3].map(i => <span key={i} className={cx('h-1 flex-1 rounded-full', i <= s ? 'bg-sun-400' : 'bg-white/20')} />)}</div>
    <div className="card space-y-3 p-4">
      {s === 0 && <><div className="flex items-center gap-3"><label className="relative cursor-pointer">{f.photo ? <img src={f.photo} className="h-16 w-16 rounded-full object-cover" alt="Profile" /> : <span className="flex h-16 w-16 items-center justify-center rounded-full bg-ink-100 text-ink-400"><Camera /></span>}<input hidden type="file" accept="image/*" onChange={async e => e.target.files?.[0] && set({ photo: await compressImage(e.target.files[0], 240) })} /></label><p className="text-xs text-ink-500">Profile photograph</p></div>
        <Field label="Full name"><input className="input" value={f.name} onChange={e => set({ name: e.target.value })} /></Field><Field label="Mobile"><input className="input" value={f.phone} onChange={e => set({ phone: e.target.value })} /></Field><Field label="Email"><input className="input" value={f.email} onChange={e => set({ email: e.target.value })} /></Field><Field label="Address"><textarea className="input" rows={2} value={f.address} onChange={e => set({ address: e.target.value })} /></Field></>}
      {s === 1 && <><Field label="Years of experience"><input type="number" min={0} className="input" value={f.experience} onChange={e => set({ experience: +e.target.value })} /></Field><p className="label">Pest control specialisations</p><div className="flex flex-wrap gap-2">{db.services.filter(x => x.enabled && x.id !== 'amc').map(x => <Chip key={x.id} on={f.skills.includes(x.id)} onClick={() => tog('skills', x.id)}>{x.name.replace(' Control', '')}</Chip>)}</div><p className="label">Service areas</p><div className="flex flex-wrap gap-2">{AREAS.map(a => <Chip key={a} on={f.areas.includes(a)} onClick={() => tog('areas', a)}>{a}</Chip>)}</div></>}
      {s === 2 && <><p className="text-sm text-ink-500">Upload clear photos of your documents. (Demo: tap to simulate upload.)</p>{Object.keys(f.docs).map(k => <button key={k} onClick={() => set({ docs: { ...f.docs, [k]: !f.docs[k] } })} className={cx('flex w-full items-center justify-between rounded-2xl border p-3 text-sm font-semibold', f.docs[k] ? 'border-brand-600 bg-brand-50' : 'border-dashed border-ink-300')}>{k}<span className={f.docs[k] ? 'text-brand-700' : 'text-ink-400'}>{f.docs[k] ? '✓ Uploaded' : 'Tap to upload'}</span></button>)}</>}
      {s === 3 && <><Field label="Account holder"><input className="input" value={f.holder} onChange={e => set({ holder: e.target.value })} placeholder={f.name} /></Field><Field label="Account number"><input className="input" value={f.account} onChange={e => set({ account: e.target.value })} /></Field><Field label="IFSC"><input className="input" value={f.ifsc} onChange={e => set({ ifsc: e.target.value.toUpperCase() })} /></Field><p className="rounded-xl bg-sun-50 p-3 text-xs text-sun-700">Your account needs admin approval before you can receive jobs.</p></>}
      <button className="btn btn-primary w-full" onClick={next}>{s < 3 ? 'Continue' : 'Submit for approval'}</button></div></div>
}
const Chip = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) => <button onClick={onClick} className={cx('rounded-full border px-3 py-1.5 text-xs font-bold', on ? 'border-brand-600 bg-brand-700 text-white' : 'border-ink-200')}>{children}</button>

function Pending({ t }: { t: Technician }) {
  const rejected = t.approval === 'rejected' || t.approval === 'suspended'
  return <div className="flex h-full flex-col items-center justify-center bg-white px-6 text-center"><div className={cx('mb-5 flex h-20 w-20 items-center justify-center rounded-full', rejected ? 'bg-clay-50 text-clay-600' : 'bg-sun-100 text-sun-700')}><Clock size={36} /></div>
    <h1 className="font-display text-2xl font-extrabold">{t.approval === 'pending' ? 'Awaiting admin approval' : t.approval === 'suspended' ? 'Account suspended' : 'Application rejected'}</h1>
    <p className="mt-2 max-w-xs text-ink-500">{t.approval === 'pending' ? 'Our team is verifying your documents. This screen updates automatically the moment you are approved.' : 'Please contact YUVAS support for details.'}</p>
    {t.approval === 'pending' && <p className="mt-4 rounded-xl bg-brand-50 p-3 text-xs text-brand-800">Presenter tip: open the Admin Dashboard → Technicians → approve {t.name}.</p>}
    <button className="btn btn-ghost mt-6" onClick={() => setSession('tech', null)}>Log out</button></div>
}

function Shell({ me }: { me: Technician }) {
  const loc = useLocation(); useNotifToasts(me.id); const db = useDB(); const unread = db.notifications.filter(n => n.to === me.id && !n.read).length
  const tabs = [{ to: '/tech', end: true, I: LayoutDashboard, l: 'Home' }, { to: '/tech/jobs', I: Briefcase, l: 'Jobs' }, { to: '/tech/earnings', I: Wallet, l: 'Earnings' }, { to: '/tech/profile', I: User, l: 'Profile' }]
  const root = ['/tech', '/tech/jobs', '/tech/earnings', '/tech/profile'].includes(loc.pathname.replace(/\/$/, '') || '/tech')
  return <div className="flex h-full flex-col"><div key={loc.pathname} className="min-h-0 flex-1 animate-fadeUp overflow-y-auto"><Routes>
    <Route index element={<TechDashboard me={me} unread={unread} />} /><Route path="jobs" element={<JobsTab me={me} />} /><Route path="job/:id" element={<JobDetail me={me} />} /><Route path="earnings" element={<Earnings me={me} />} />
    <Route path="profile" element={<TechProfile me={me} />} /><Route path="alerts" element={<TechNotifications me={me} />} /><Route path="performance" element={<Performance me={me} />} /><Route path="support" element={<TechSupport />} /></Routes></div>
    {root && <nav className="grid grid-cols-4 border-t border-ink-100 bg-white px-1 pb-3 pt-1.5">{tabs.map(x => <NavLink key={x.to} to={x.to} end={x.end} className={({ isActive }) => cx('flex flex-col items-center gap-0.5 py-1.5 text-[10px] font-bold', isActive ? 'text-brand-700' : 'text-ink-400')}>{({ isActive }) => <><span className={cx('rounded-full px-4 py-1', isActive && 'bg-brand-100')}><x.I size={20} /></span>{x.l}</>}</NavLink>)}</nav>}</div>
}

export default function TechApp() {
  const db = useDB(); const sid = useSession('tech'); const me = db.technicians.find(t => t.id === sid)
  return <PhoneShell label="YUVAS Partner Technician App">{!me ? <Login /> : me.approval !== 'approved' ? <Pending t={me} /> : <Shell me={me} />}</PhoneShell>
}
