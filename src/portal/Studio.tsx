import { Link } from 'react-router-dom'
import { ArrowLeft, RotateCcw } from 'lucide-react'
import { api } from '@/core/store'
import { setSession } from '@/core/session'
import { useEffect } from 'react'
/** Presenter view: all three apps live side by side. They share one store, so changes appear in all three instantly. */
export default function Studio() {
  useEffect(() => { setSession('customer', 'c1'); setSession('tech', 't1'); setSession('admin', 'a1'); try { localStorage.setItem('yuvas.onboarded', '1') } catch { /* */ } }, [])
  const frame = (src: string, title: string, cls: string) => <div className={`flex flex-col ${cls}`}><p className="mb-2 text-center text-xs font-bold uppercase tracking-widest text-brand-200">{title}</p><iframe title={title} src={`${location.pathname}#/${src}?embed=1`} className="min-h-0 flex-1 rounded-[28px] border-4 border-ink-900 bg-white shadow-pop" /></div>
  return <div className="flex h-full flex-col bg-brand-900 p-4 text-white"><div className="mb-3 flex items-center justify-between"><Link to="/" className="flex items-center gap-2 text-sm font-semibold text-brand-200"><ArrowLeft size={16} />Demo portal</Link><p className="font-display font-bold">Live Studio <span className="text-sm font-normal text-brand-300">– book on the left, accept in the middle, watch the admin on the right</span></p><button className="btn bg-white/10 px-3 py-2 text-xs text-white" onClick={() => { if (confirm('Reset demo data?')) api.resetDemo() }}><RotateCcw size={14} />Reset</button></div>
    <div className="flex min-h-0 flex-1 gap-4">{frame('customer', 'Customer', 'w-[340px] shrink-0')}{frame('tech', 'Technician', 'w-[340px] shrink-0')}{frame('admin', 'Admin', 'min-w-0 flex-1')}</div></div>
}
