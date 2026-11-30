import type { Service, ServiceCategory, Plan, Coupon, Banner } from './types'

export const CATEGORIES: ServiceCategory[] = [
  { id: 'cat-wood', name: 'Termite & Wood Care', tint: '#8F5806' },
  { id: 'cat-house', name: 'Household Pests', tint: '#1B6A44' },
  { id: 'cat-rodent', name: 'Rodent Control', tint: '#4A5147' },
  { id: 'cat-pack', name: 'Home & Business Packages', tint: '#2A8355' },
  { id: 'cat-amc', name: 'Annual Protection', tint: '#C27806' },
]

const base = { onlinePay: true, cashPay: true, enabled: true, discountPct: 0 }
const safetyStd = ['Government-approved, low-odour formulations', 'Technicians use masks, gloves and protective footwear', 'Keep children & pets away for 2–3 hours after service']

export const SERVICES: Service[] = [
  {
    ...base, id: 'termite', categoryId: 'cat-wood', name: 'Termite Control', tagline: 'Stop silent damage to wood & walls', icon: 'bug', hue: '#8F5806', popular: true,
    description: 'Complete anti-termite treatment for homes and offices using drill-and-inject soil treatment, wood treatment and monitoring so colonies are eliminated at the source – not just on the surface.',
    benefits: ['Protects furniture, doors and structure', 'Eliminates colony, not just visible termites', '5-year warranty with free re-treatment', 'Odour-free, family-safe chemicals'],
    procedure: ['Free inspection & moisture mapping', 'Drilling along skirting, floor joints and wall cracks', 'Injection of termiticide into drilled points', 'Spray treatment on wood & furniture', 'Sealing of holes and post-service report'],
    safety: safetyStd, faqs: [{ q: 'How long does the treatment take?', a: 'A 2 BHK home typically takes 3–4 hours. Larger properties may need a second visit.' }, { q: 'Do I need to vacate the house?', a: 'No. Just keep family and pets out of treated rooms for 2–3 hours.' }, { q: 'What does the warranty cover?', a: 'Any fresh termite activity in treated areas within the warranty period gets free re-treatment.' }],
    basePrice: 2499, inspectionCharge: 0, warrantyMonths: 60, duration: '3–4 hrs',
  },
  {
    ...base, id: 'cockroach', categoryId: 'cat-house', name: 'Cockroach Control', tagline: 'Gel-based, kitchen-safe treatment', icon: 'bug', hue: '#1B6A44', popular: true,
    description: 'Odourless gel-bait and spray treatment targeting hideouts in kitchens, bathrooms and drains. Gel breaks the breeding cycle so roaches do not return.',
    benefits: ['Odourless – no need to empty kitchen', 'Kills hidden nests via gel transfer effect', '3-month service warranty', 'Safe around kids & pets after drying'],
    procedure: ['Inspection of kitchen, bath & drains', 'Gel placement in cracks & hinges', 'Spray on skirting and pipes', 'Drain treatment', 'Usage & hygiene advice'],
    safety: safetyStd, faqs: [{ q: 'Will I see more roaches after service?', a: 'Yes, for 2–3 days as they leave hideouts. Do not clean treated spots for 5 days.' }, { q: 'Do I need to empty the kitchen?', a: 'No, gel treatment does not require emptying cabinets.' }],
    basePrice: 899, inspectionCharge: 0, warrantyMonths: 3, duration: '1–2 hrs',
  },
  {
    ...base, id: 'rodent', categoryId: 'cat-rodent', name: 'Rodent Control', tagline: 'Traps, baits and proofing', icon: 'rat', hue: '#4A5147',
    description: 'Integrated rodent management – entry-point proofing, glue boards, tamper-proof bait stations and follow-up visits to remove rats and mice safely.',
    benefits: ['Seals entry points to stop re-entry', 'Safe tamper-proof bait stations', 'Follow-up visit included', 'Protects wiring and stored goods'],
    procedure: ['Survey of burrows & droppings', 'Entry-point proofing advice and sealing', 'Placement of traps / bait stations', 'Follow-up check in 7 days', 'Final clean-up and report'],
    safety: ['Baits are placed in locked stations away from reach', ...safetyStd.slice(1)], faqs: [{ q: 'Will a dead rodent smell?', a: 'We use methods that minimise this and retrieve carcasses on follow-up.' }, { q: 'Are traps safe for pets?', a: 'Stations are tamper-proof; we plan placement around pets.' }],
    basePrice: 1199, inspectionCharge: 0, warrantyMonths: 3, duration: '2 hrs + follow-up',
  },
  {
    ...base, id: 'bedbug', categoryId: 'cat-house', name: 'Bed Bug Control', tagline: 'Mattress-to-wall treatment', icon: 'bed', hue: '#B8432A', popular: true,
    description: 'Two-step treatment on mattresses, bed frames, sofas and wall crevices with residual spray and steam-assist to break the bed bug life cycle.',
    benefits: ['Targets eggs and adults', 'Safe on mattresses & upholstery', '3-month warranty', 'Free follow-up spray'],
    procedure: ['Inspection of bed, sofa and seams', 'Residual spray on frames and crevices', 'Mattress treatment', 'Follow-up spray after 14 days'],
    safety: safetyStd, faqs: [{ q: 'Do I need to wash bedding?', a: 'Yes – hot-wash bedding before service for best results.' }],
    basePrice: 1299, inspectionCharge: 0, warrantyMonths: 3, duration: '2 hrs',
  },
  {
    ...base, id: 'fly', categoryId: 'cat-house', name: 'Fly Control', tagline: 'Flies out of kitchens & restaurants', icon: 'wind', hue: '#2A8355',
    description: 'Residual spray, fogging and breeding-source treatment for houseflies and fruit flies – ideal for restaurants, bakeries, hostels and homes.',
    benefits: ['Targets breeding sources', 'Fogging for fast knockdown', 'Food-industry friendly', 'Monthly plan available'],
    procedure: ['Source identification', 'Larvicide in drains and waste areas', 'Residual spray at resting points', 'Cold fogging (optional)'],
    safety: safetyStd, faqs: [{ q: 'Is it suitable for restaurants?', a: 'Yes, with food-grade covering and HACCP-friendly service reports.' }],
    basePrice: 999, inspectionCharge: 0, warrantyMonths: 1, duration: '1–2 hrs',
  },
  {
    ...base, id: 'woodborer', categoryId: 'cat-wood', name: 'Wood Borer Control', tagline: 'Save furniture, doors & frames', icon: 'trees', hue: '#8F5806',
    description: 'Injection and surface treatment for powder-post beetles and wood borers that tunnel through furniture, door frames and wooden flooring.',
    benefits: ['Stops internal wood damage', 'Penetrating wood treatment', '1-year warranty', 'Polish-safe formulation'],
    procedure: ['Identify exit holes & frass', 'Injection into holes', 'Surface brushing/spray', 'Re-inspection after 30 days'],
    safety: safetyStd, faqs: [{ q: 'Can already-damaged wood be saved?', a: 'We stop the infestation; badly hollowed wood may need replacement.' }],
    basePrice: 1799, inspectionCharge: 0, warrantyMonths: 12, duration: '2–3 hrs',
  },
  {
    ...base, id: 'general', categoryId: 'cat-pack', name: 'General Pest Control', tagline: 'Ants, spiders, silverfish & more', icon: 'shield', hue: '#1B6A44', popular: true,
    description: 'All-round spray and gel treatment covering ants, spiders, silverfish, lizards and other common crawling insects across the whole property.',
    benefits: ['Single visit covers multiple pests', 'Indoor + outdoor perimeter', '3-month warranty', 'Budget-friendly'],
    procedure: ['Inspection', 'Perimeter spray', 'Gel / dust in cracks', 'Advisory on prevention'],
    safety: safetyStd, faqs: [{ q: 'Which pests are covered?', a: 'Ants, spiders, silverfish, crickets, lizards and similar crawling insects.' }],
    basePrice: 799, inspectionCharge: 0, warrantyMonths: 3, duration: '1–2 hrs',
  },
  {
    ...base, id: 'residential', categoryId: 'cat-pack', name: 'Residential Pest Control', tagline: 'Complete home protection package', icon: 'home', hue: '#2A8355',
    description: 'A complete home package – cockroach, ant, general pest and mosquito-harbourage treatment for apartments, villas and independent houses.',
    benefits: ['One package, many pests', 'Free re-service within warranty', 'Eco-conscious formulations', 'Priority scheduling'],
    procedure: ['Full-home inspection', 'Kitchen & bath gel treatment', 'Perimeter & balcony spray', 'Drain treatment', 'Service report'],
    safety: safetyStd, faqs: [{ q: 'Can I add termite control?', a: 'Yes, add it to the cart and save on the combined visit.' }],
    basePrice: 1099, inspectionCharge: 0, warrantyMonths: 3, duration: '2–3 hrs',
  },
  {
    ...base, id: 'commercial', categoryId: 'cat-pack', name: 'Commercial Pest Control', tagline: 'Offices, restaurants, warehouses', icon: 'building', hue: '#14543A',
    description: 'Audit-ready pest management for restaurants, hotels, hospitals, warehouses and offices with documented service reports and scheduled visits.',
    benefits: ['Audit-ready service logs', 'Flexible after-hours scheduling', 'Dedicated account manager', 'Customised quotation'],
    procedure: ['Site survey', 'Risk assessment & plan', 'Treatment & monitoring stations', 'Monthly report'],
    safety: safetyStd, faqs: [{ q: 'Do you provide certificates?', a: 'Yes, service certificates with each visit.' }],
    basePrice: 3499, inspectionCharge: 0, warrantyMonths: 1, duration: 'Based on site',
  },
  {
    ...base, id: 'preconstruction', categoryId: 'cat-wood', name: 'Pre-construction Termite Treatment', tagline: 'Protect your new building from day one', icon: 'construction', hue: '#C27806',
    description: 'Soil poisoning at foundation, plinth beam and column pits during construction – the most effective, lowest-cost protection against termites for 10+ years.',
    benefits: ['Builds a chemical barrier in soil', '10-year warranty', 'Complies with IS 6313', 'Lower cost than post-construction'],
    procedure: ['Site visit at foundation stage', 'Soil treatment in pits & trenches', 'Plinth beam & backfill treatment', 'Apron & service pipe treatment', 'Certificate issued'],
    safety: safetyStd, faqs: [{ q: 'When should it be done?', a: 'Before the PCC / plinth stage, at foundation excavation.' }],
    basePrice: 3999, inspectionCharge: 0, warrantyMonths: 120, duration: 'Staged visits',
  },
  {
    ...base, id: 'amc', categoryId: 'cat-amc', name: 'Annual Maintenance Contracts', tagline: 'Scheduled visits, worry-free year', icon: 'calendar', hue: '#C27806', popular: true,
    description: 'Monthly, quarterly, half-yearly or annual protection plans for homes and businesses with scheduled visits, priority support and automatic renewal reminders.',
    benefits: ['Fixed yearly cost', 'Scheduled visits – no calling', 'Priority emergency service', 'Multi-property support'],
    procedure: ['Choose property & plan', 'Schedule of visits generated', 'Technician visits on due dates', 'Renewal reminder 30 days before expiry'],
    safety: safetyStd, faqs: [{ q: 'Can I manage several properties?', a: 'Yes, add a plan per property under one account.' }],
    basePrice: 2999, inspectionCharge: 0, warrantyMonths: 12, duration: 'Per visit 1–2 hrs',
  },
  // Proposed additional services – to be confirmed with YUVAS management
  { ...base, id: 'mosquito', categoryId: 'cat-house', name: 'Mosquito Control', tagline: 'Fogging & larvicide', icon: 'wind', hue: '#2A8355', description: 'Fogging, larvicide and breeding-source treatment for gardens and apartment complexes.', benefits: ['Reduces dengue risk', 'Quick knock-down'], procedure: ['Survey', 'Larvicide', 'Thermal fogging'], safety: safetyStd, faqs: [], basePrice: 999, inspectionCharge: 0, warrantyMonths: 1, duration: '1–2 hrs', enabled: false, proposed: true },
  { ...base, id: 'ant', categoryId: 'cat-house', name: 'Ant Control', tagline: 'Colony-level baiting', icon: 'bug', hue: '#B8432A', description: 'Targeted bait and perimeter treatment for ant colonies.', benefits: ['Colony elimination'], procedure: ['Trail mapping', 'Baiting', 'Perimeter'], safety: safetyStd, faqs: [], basePrice: 699, inspectionCharge: 0, warrantyMonths: 2, duration: '1 hr', enabled: false, proposed: true },
  { ...base, id: 'sanitise', categoryId: 'cat-pack', name: 'Disinfection & Sanitisation', tagline: 'Hygiene for homes & offices', icon: 'shield', hue: '#14543A', description: 'Surface disinfection and fogging for homes, clinics and offices.', benefits: ['Kills 99.9% germs'], procedure: ['Prep', 'Fogging', 'Surface wipe'], safety: safetyStd, faqs: [], basePrice: 1499, inspectionCharge: 0, warrantyMonths: 0, duration: '2 hrs', enabled: false, proposed: true },
  { ...base, id: 'garden', categoryId: 'cat-pack', name: 'Garden & Lawn Pest Care', tagline: 'Protect plants & lawns', icon: 'trees', hue: '#2A8355', description: 'Plant-safe treatment for grubs, mealybugs and garden pests.', benefits: ['Plant-safe'], procedure: ['Survey', 'Treatment'], safety: safetyStd, faqs: [], basePrice: 1299, inspectionCharge: 0, warrantyMonths: 1, duration: '2 hrs', enabled: false, proposed: true },
]

export const PLANS: Plan[] = [
  { id: 'plan-m-res', name: 'Home Monthly', frequency: 'monthly', visits: 12, propertyType: 'residential', price: 5999, blurb: 'A visit every month – ideal for restaurants-adjacent homes & pest-prone flats.', active: true },
  { id: 'plan-q-res', name: 'Home Quarterly', frequency: 'quarterly', visits: 4, propertyType: 'residential', price: 3499, blurb: 'Four seasonal visits covering all common pests.', active: true },
  { id: 'plan-h-res', name: 'Home Half-yearly', frequency: 'half-yearly', visits: 2, propertyType: 'residential', price: 2299, blurb: 'Two comprehensive visits a year.', active: true },
  { id: 'plan-a-res', name: 'Home Annual', frequency: 'annual', visits: 1, propertyType: 'residential', price: 1499, blurb: 'One yearly deep treatment with free emergency call-out.', active: true },
  { id: 'plan-m-com', name: 'Business Monthly', frequency: 'monthly', visits: 12, propertyType: 'commercial', price: 14999, blurb: 'Audit-ready monthly service logs for food & hospitality.', active: true },
  { id: 'plan-q-com', name: 'Business Quarterly', frequency: 'quarterly', visits: 4, propertyType: 'commercial', price: 8999, blurb: 'Quarterly service for offices & warehouses.', active: true },
  { id: 'plan-h-com', name: 'Business Half-yearly', frequency: 'half-yearly', visits: 2, propertyType: 'commercial', price: 5999, blurb: 'Two scheduled visits with certificates.', active: true },
  { id: 'plan-a-com', name: 'Business Annual', frequency: 'annual', visits: 1, propertyType: 'commercial', price: 3999, blurb: 'Annual treatment & compliance certificate.', active: true },
]

export const COUPONS: Coupon[] = [
  { id: 'cp1', code: 'WELCOME100', label: '₹100 off on your first booking', type: 'flat', value: 100, minOrder: 499, active: true, uses: 38, expires: '2027-03-31' },
  { id: 'cp2', code: 'YUVAS10', label: '10% off on any service', type: 'percent', value: 10, minOrder: 799, active: true, uses: 71, expires: '2027-01-31' },
  { id: 'cp3', code: 'MONSOON15', label: 'Monsoon special – 15% off termite & rodent', type: 'percent', value: 15, minOrder: 1000, active: true, uses: 24, expires: '2026-12-31' },
  { id: 'cp4', code: 'FAMILY200', label: '₹200 off orders above ₹1,999', type: 'flat', value: 200, minOrder: 1999, active: true, uses: 12, expires: '2027-02-28' },
  { id: 'cp5', code: 'DIWALI25', label: 'Festive 25% off (expired)', type: 'percent', value: 25, minOrder: 1500, active: false, uses: 55, expires: '2026-11-15' },
]

export const BANNERS: Banner[] = [
  { id: 'bn1', title: 'Termite-free home, 5-year warranty', subtitle: 'Free inspection • Odour-free treatment', cta: 'Book termite control', tone: 'green', serviceId: 'termite', active: true, season: 'All year' },
  { id: 'bn2', title: 'Monsoon rodent alert', subtitle: 'Use MONSOON15 for 15% off', cta: 'Get rodent control', tone: 'amber', serviceId: 'rodent', active: true, season: 'Monsoon' },
  { id: 'bn3', title: 'Save up to 40% with AMC', subtitle: 'Scheduled visits for homes & businesses', cta: 'Explore plans', tone: 'ink', serviceId: 'amc', active: true, season: 'All year' },
  { id: 'bn4', title: 'Refer a friend, earn ₹150', subtitle: 'Both of you get credit after first service', cta: 'Share code', tone: 'clay', active: true, season: 'All year' },
]
