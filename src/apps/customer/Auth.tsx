import { useState } from 'react'
import { ArrowRight, ShieldCheck, CalendarCheck, MapPin, ChevronLeft } from 'lucide-react'
import { api, useDB } from '@/core/store'
import { setSession } from '@/core/session'
import { AREAS, AREA_GEO } from '@/core/constants'
import { Logo, Field, useToast, Segmented, cx } from '@/ui/kit'

const SLIDES = [
  { i: ShieldCheck, t: 'Pest-free, protected homes', b: 'Certified technicians, safe chemicals and written warranty on every service.', c: 'from-brand-700 to-brand-900' },
  { i: CalendarCheck, t: 'Book in under a minute', b: 'Pick a service, choose a slot and pay online or on service. No phone calls.', c: 'from-sun-500 to-sun-700' },
  { i: MapPin, t: 'Track your technician live', b: 'Know who is coming, when they arrive and share the OTP only when you are ready.', c: 'from-brand-600 to-brand-800' },
]
export function Onboarding({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0); const S = SLIDES[i]
  return <div className={cx('flex h-full flex-col bg-gradient-to-b p-6 text-white transition-colors duration-500', S.c)}>
    <div className="flex items-center justify-between"><Logo light /><button className="text-sm font-semibold opacity-80" onClick={onDone}>Skip</button></div>
    <div key={i} className="flex flex-1 flex-col items-center justify-center text-center animate-fadeUp"><div className="mb-8 flex h-40 w-40 items-center justify-center rounded-[44px] bg-white/15 backdrop-blur"><S.i size={72} strokeWidth={1.5} /></div><h1 className="font-display text-3xl font-extrabold leading-tight">{S.t}</h1><p className="mt-3 max-w-xs text-white/80">{S.b}</p></div>
    <div className="mb-6 flex justify-center gap-2">{SLIDES.map((_, k) => <span key={k} className={cx('h-2 rounded-full transition-all', k === i ? 'w-8 bg-white' : 'w-2 bg-white/40')} />)}</div>
    <button className="btn btn-sun w-full" onClick={() => (i < 2 ? setI(i + 1) : onDone())}>{i < 2 ? 'Next' : 'Get started'} <ArrowRight size={16} /></button>
  </div>
}

export function Login() {
  const db = useDB(); const toast = useToast()
  const [step, setStep] = useState<'phone' | 'otp' | 'register'>('phone'); const [phone, setPhone] = useState(''); const [otp, setOtp] = useState('')
  const [f, setF] = useState({ name: '', email: '', type: 'residential' as 'residential' | 'commercial', area: 'RS Puram' })
  const full = '+91 ' + phone.replace(/\D/g, '').replace(/^(\d{5})(\d{5}).*/, '$1 $2')
  const send = () => { if (phone.replace(/\D/g, '').length !== 10) return toast({ title: 'Enter a valid 10-digit number', tone: 'warn' }); setStep('otp'); toast({ title: 'Demo OTP sent', body: 'Use 1234 – no real SMS is sent in this prototype', tone: 'info' }) }
  const verify = () => {
    if (otp !== '1234') return toast({ title: 'Incorrect OTP', body: 'Demo OTP is 1234', tone: 'warn' })
    const existing = db.customers.find(c => c.phone === full); if (existing) setSession('customer', existing.id); else setStep('register')
  }
  const register = () => {
    if (!f.name.trim()) return toast({ title: 'Please enter your name', tone: 'warn' })
    const [la, ln] = AREA_GEO[f.area]
    const c = api.registerCustomer({ name: f.name, phone: full, email: f.email || 'demo@example.com', type: f.type, address: { id: 'tmp', label: f.type === 'commercial' ? 'Shop / Office' : 'Home', line: '12, Demo Street', area: f.area, pin: '641002', lat: la, lng: ln } })
    setSession('customer', c.id)
  }
  return <div className="flex h-full flex-col bg-white p-6">
    <div className="mb-8 mt-4 flex items-center justify-between"><Logo />{step !== 'phone' && <button onClick={() => setStep('phone')} aria-label="Back" className="rounded-full bg-ink-100 p-2"><ChevronLeft size={18} /></button>}</div>
    {step === 'phone' && <div className="animate-fadeUp"><h1 className="font-display text-3xl font-extrabold">Welcome 👋</h1><p className="mb-6 mt-1 text-ink-500">Log in with your mobile number</p>
      <Field label="Mobile number"><div className="flex gap-2"><span className="input w-16 text-center">+91</span><input className="input" inputMode="numeric" maxLength={10} placeholder="90000 10001" value={phone} onChange={e => setPhone(e.target.value)} /></div></Field>
      <button className="btn btn-primary mt-5 w-full" onClick={send}>Send OTP</button>
      <button className="btn btn-ghost mt-3 w-full" onClick={() => { setPhone('9000010001'); }}>Use demo customer number</button>
      <p className="mt-6 text-center text-xs text-ink-400">By continuing you agree to YUVAS Terms. Demo environment – no SMS is sent.</p></div>}
    {step === 'otp' && <div className="animate-fadeUp"><h1 className="font-display text-3xl font-extrabold">Verify OTP</h1><p className="mb-6 mt-1 text-ink-500">Sent to {full}. <b>Demo OTP: 1234</b></p>
      <input className="input text-center font-display text-3xl tracking-[.6em]" inputMode="numeric" maxLength={4} value={otp} onChange={e => setOtp(e.target.value)} aria-label="OTP" autoFocus />
      <button className="btn btn-primary mt-5 w-full" onClick={verify}>Verify & continue</button><button className="btn mt-2 w-full text-brand-700" onClick={() => setOtp('1234')}>Autofill demo OTP</button></div>}
    {step === 'register' && <div className="animate-fadeUp space-y-4"><h1 className="font-display text-3xl font-extrabold">Create your profile</h1>
      <Field label="Full name"><input className="input" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} placeholder="Your name" /></Field>
      <Field label="Email (optional)"><input className="input" type="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} placeholder="you@example.com" /></Field>
      <Field label="I am booking for"><Segmented value={f.type} onChange={v => setF({ ...f, type: v })} options={[{ v: 'residential', label: 'Home' }, { v: 'commercial', label: 'Business' }]} /></Field>
      <Field label="Area"><select className="input" value={f.area} onChange={e => setF({ ...f, area: e.target.value })}>{AREAS.map(a => <option key={a}>{a}</option>)}</select></Field>
      <button className="btn btn-primary w-full" onClick={register}>Create account</button></div>}
  </div>
}
