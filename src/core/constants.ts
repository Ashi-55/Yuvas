import type { BookingStatus } from './types'
export const AREAS = ['RS Puram', 'Gandhipuram', 'Peelamedu', 'Saibaba Colony', 'Race Course', 'Singanallur', 'Vadavalli', 'Ganapathy', 'Saravanampatti', 'Thudiyalur', 'Kuniyamuthur', 'Podanur']
export const AREA_GEO: Record<string, [number, number]> = {
  'RS Puram': [11.0069, 76.9505], Gandhipuram: [11.0183, 76.9725], Peelamedu: [11.0266, 77.0243], 'Saibaba Colony': [11.0256, 76.9493],
  'Race Course': [10.9988, 76.9686], Singanallur: [10.9998, 77.0287], Vadavalli: [11.0262, 76.9034], Ganapathy: [11.0447, 76.9899],
  Saravanampatti: [11.0791, 76.9965], Thudiyalur: [11.0775, 76.9392], Kuniyamuthur: [10.9391, 76.9609], Podanur: [10.9604, 76.9908],
}
export const SLOTS = ['08:00 – 10:00', '10:00 – 12:00', '12:00 – 14:00', '14:00 – 16:00', '16:00 – 18:00']
export const STATUS_ORDER: BookingStatus[] = ['requested', 'confirmed', 'assigned', 'on_the_way', 'arrived', 'otp_verified', 'in_progress', 'completed', 'payment_pending', 'payment_completed']
export const STATUS_LABEL: Record<BookingStatus, string> = {
  requested: 'Booking Requested', confirmed: 'Booking Confirmed', assigned: 'Technician Assigned', on_the_way: 'Technician On the Way',
  arrived: 'Technician Arrived', otp_verified: 'OTP Verified', in_progress: 'Service In Progress', completed: 'Service Completed',
  payment_pending: 'Payment Pending', payment_completed: 'Payment Completed', rescheduled: 'Rescheduled', cancelled: 'Cancelled',
}
export const STATUS_TONE: Record<BookingStatus, string> = {
  requested: 'bg-sun-100 text-sun-700', confirmed: 'bg-sky-100 text-sky-800', assigned: 'bg-indigo-100 text-indigo-800',
  on_the_way: 'bg-violet-100 text-violet-800', arrived: 'bg-fuchsia-100 text-fuchsia-800', otp_verified: 'bg-teal-100 text-teal-800',
  in_progress: 'bg-orange-100 text-orange-800', completed: 'bg-brand-100 text-brand-800', payment_pending: 'bg-amber-100 text-amber-800',
  payment_completed: 'bg-brand-600 text-white', rescheduled: 'bg-slate-200 text-slate-800', cancelled: 'bg-clay-50 text-clay-600',
}
export const ACTIVE_JOB: BookingStatus[] = ['assigned', 'on_the_way', 'arrived', 'otp_verified', 'in_progress', 'rescheduled']
export const CHECKLIST = ['Inspection of affected areas completed', 'Protective gear worn (mask, gloves, shoes)', 'Occupants & pets informed / moved away', 'Food & utensils covered', 'Treatment applied as per procedure', 'Entry points & hotspots sealed / treated', 'Work area cleaned after service']
export const CHEMICALS = ['Imidacloprid 30.5% SC', 'Fipronil 5% SC', 'Cypermethrin 10% EC', 'Deltamethrin 2.5% WP', 'Gel bait (Fipronil 0.05%)', 'Bromadiolone rodent bait', 'Pyrethrin ULV fog', 'IGR (Pyriproxyfen)']
export const DEMO_NOTE = 'Demonstration data – all names, numbers & figures are fictional.'
export const REVIEW_TAGS = ['On time', 'Professional', 'Clean work', 'Explained clearly', 'Great value', 'Friendly']
