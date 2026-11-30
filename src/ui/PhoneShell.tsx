import type { ReactNode } from 'react'
import { ToastHost } from './kit'
import { useEmbed } from './embed'
/** On desktop the app is shown inside a device frame; on a real phone (or embed mode) it fills the screen. */
export function PhoneShell({ children, label }: { children: ReactNode; label: string }) {
  const embed = useEmbed()
  return <div className={embed ? 'h-full bg-ink-100' : 'flex min-h-full items-center justify-center bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 p-0 sm:p-6'}>
    <div className={embed ? 'relative mx-auto h-full w-full max-w-[430px] overflow-hidden bg-ink-50' : 'relative h-[100dvh] w-full overflow-hidden bg-ink-50 sm:h-[820px] sm:max-h-[94vh] sm:w-[392px] sm:rounded-[44px] sm:border-[10px] sm:border-ink-900 sm:shadow-[0_30px_80px_rgba(0,0,0,.45)]'} aria-label={label}>
      <ToastHost>{children}</ToastHost>
    </div></div>
}
