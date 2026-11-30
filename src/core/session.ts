import { useEffect, useState, useSyncExternalStore } from 'react'
import type { Role } from './types'
const k = (r: Role) => `yuvas.session.${r}`
const subs = new Set<() => void>()
export const getSession = (r: Role) => { try { return localStorage.getItem(k(r)) } catch { return null } }
export const setSession = (r: Role, id: string | null) => { try { id ? localStorage.setItem(k(r), id) : localStorage.removeItem(k(r)) } catch { /* ignore */ } subs.forEach(s => s()) }
export const useSession = (r: Role) => useSyncExternalStore(cb => { subs.add(cb); window.addEventListener('storage', cb); return () => { subs.delete(cb); window.removeEventListener('storage', cb) } }, () => getSession(r))

// ---- language (Tamil / English) ----
const TA: Record<string, string> = {
  Home: 'முகப்பு', Services: 'சேவைகள்', Bookings: 'முன்பதிவுகள்', Support: 'உதவி', Profile: 'சுயவிவரம்', 'Search pest control services': 'சேவைகளைத் தேடுங்கள்', 'Popular services': 'பிரபல சேவைகள்', 'All services': 'அனைத்து சேவைகள்',
  'Book now': 'இப்போது முன்பதிவு', 'Free inspection': 'இலவச ஆய்வு', 'Request quotation': 'விலைப்புள்ளி கோரவும்', 'Add to cart': 'கார்ட்டில் சேர்', Cart: 'கார்ட்', 'Confirm booking': 'முன்பதிவை உறுதிசெய்', 'Pay online': 'ஆன்லைன் கட்டணம்', 'Cash on service': 'சேவையின் போது ரொக்கம்',
  'Upcoming': 'வரவிருக்கும்', Past: 'கடந்தவை', 'Track technician': 'தொழில்நுட்பரைப் பின்தொடர', 'Rate your service': 'சேவையை மதிப்பிடுங்கள்', Language: 'மொழி', Logout: 'வெளியேறு', Notifications: 'அறிவிப்புகள்', 'Saved addresses': 'சேமித்த முகவரிகள்',
  'Annual Maintenance': 'ஆண்டு பராமரிப்பு', 'Good morning': 'காலை வணக்கம்', 'Your location': 'உங்கள் இடம்', 'Detect my location': 'என் இடத்தைக் கண்டறி', Benefits: 'நன்மைகள்', Procedure: 'செயல்முறை', Safety: 'பாதுகாப்பு', FAQs: 'கேள்விகள்', Warranty: 'உத்தரவாதம்',
  'Identify a pest with AI': 'AI மூலம் பூச்சியை அடையாளம் காண்க', 'Ask YUVAS Assistant': 'YUVAS உதவியாளரிடம் கேளுங்கள்', Continue: 'தொடரவும்', 'Get started': 'தொடங்குங்கள்', 'Send OTP': 'OTP அனுப்பு', Verify: 'சரிபார்', Dashboard: 'டாஷ்போர்டு', Jobs: 'வேலைகள்', Earnings: 'வருமானம்',
  Accept: 'ஏற்கவும்', Reject: 'நிராகரி', Online: 'ஆன்லைன்', Offline: 'ஆஃப்லைன்', 'Download invoice': 'இன்வாய்ஸ் பதிவிறக்கம்', 'Repeat service': 'மீண்டும் பதிவு',
}
let lang: 'en' | 'ta' = (() => { try { return (localStorage.getItem('yuvas.lang') as 'en' | 'ta') || 'en' } catch { return 'en' } })()
const lsubs = new Set<() => void>()
export const setLang = (l: 'en' | 'ta') => { lang = l; try { localStorage.setItem('yuvas.lang', l) } catch { /* */ } lsubs.forEach(s => s()) }
export function useLang() {
  const l = useSyncExternalStore(cb => { lsubs.add(cb); return () => { lsubs.delete(cb) } }, () => lang)
  return { lang: l, t: (s: string) => (l === 'ta' && TA[s]) || s }
}
export function useTick(ms = 1000) { const [n, setN] = useState(0); useEffect(() => { const i = setInterval(() => setN(x => x + 1), ms); return () => clearInterval(i) }, [ms]); return n }
