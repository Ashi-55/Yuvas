# YUVAS Pest Control – Digital Platform Prototype

Presentation prototype for **YUVAS Pest Control Services, Coimbatore**: a Customer app, a Technician (Partner) app and an Admin dashboard, all reading and writing **one shared data store**, so every action shows up in the other two apps immediately.

> All customers, technicians, bookings and money figures are **fictional demonstration data**. Payments, OTP/SMS, maps/GPS, WhatsApp and push notifications are **simulated**. Nothing here touches the live yuvaspestcontrol.in site.

## Run it
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-checks + production build in dist/ (static, host anywhere)
```

## Demo script (≈ 5 minutes)
1. Open the portal → **Live Studio** (all three apps side by side) – or open each app in its own tab.
2. **Customer** (Karthik Raja): Services → Termite Control → *Book now* → checkout → pay (simulated) → confirmed.
3. **Technician** (Murugan S): the request appears instantly → *Accept job*. A second technician cannot accept it (atomic, first-wins).
4. **Customer**: sees technician + the service-start OTP; tracks the (simulated) live location.
5. **Technician**: Start travel → Arrived → enter OTP → checklist, photos, chemicals, signature → *Mark job completed*.
6. **Customer**: invoice download, warranty, rate & review. **Admin**: dashboard, finance and technician performance update live.
7. Extras: withdraw a job (free before start / admin approval after), quotations, AMC plans, AI pest identification, AI assistant, campaigns, auto-allocation. **Reset demo data** is in the portal and the admin header.

Demo logins are one-click. Manual login uses any seeded number with OTP `1234` (customer `90000 10001`, technician `90000 20001`).

## What is covered
- **Customer app** – onboarding, OTP login, registration, location detect/manual, search, banners, categories, service pages (benefits / procedure / safety / FAQ), property type & size pricing, photo upload, free inspection, instant booking, quotation request, cart, coupons, simulated online payment / cash, live status timeline, technician profile, tracking map, start OTP, invoices, warranty, AMC subscriptions, history, repeat booking, reviews, support tickets, WhatsApp link, notifications, saved addresses, Tamil/English.
- **Technician app** – registration (documents, skills, areas, bank) with admin approval gate, online/offline, matched job requests, accept/reject, navigation link, OTP, checklist, before/after photos, chemicals, signature, earnings (day/week/month), wallet, withdrawals, performance, notifications, support.
- **Admin dashboard** – KPIs and charts, bookings (manual create, assign/auto-assign with AI ranking, reschedule, cancel, quotations, invoices, withdrawal approvals), customers (repeat tagging), technicians (verify docs, approve/suspend, skills & areas, payouts), services & pricing (CRUD, images, property multipliers, AMC packages), finance (online/cash/pending/refunds, GST, CSV export), marketing (banners, coupons, referral, campaigns, renewal reminders), AMC contracts, support & reviews, AI insights & automated follow-ups.
- **Allocation rules** – only *approved + online + skilled + in-area* technicians are notified; `acceptBooking` is a compare-and-set so only one wins; admin is notified; pre-start withdrawal releases the job, post-start needs admin approval.

## Architecture
```
src/core      domain types, seed data (50 customers, 15 technicians, 100 bookings…), store (api.*), pricing, AI helpers
src/ui        design system (kit), phone shell, shared widgets (payment sheet, tracking map, timeline, invoice)
src/apps      customer/  tech/  admin/   – independent UIs over the same store
src/portal    demo landing page + Live Studio
supabase/     0001_init.sql – full schema, RLS policies, atomic accept_booking(), realtime publication
```
The prototype store persists to `localStorage` and syncs across tabs/iframes with the `storage` event, standing in for **Supabase Postgres + Realtime**. Every UI action goes through `api.*` in `src/core/store.ts`, which maps one-to-one onto Supabase RPC/table calls – swapping the backend means re-implementing that file, not the screens.

## Going to production (not done in this prototype)
Expo (React Native) apps reusing `src/core`, Next.js admin, Supabase Auth + RLS (`supabase/migrations`), Edge Functions for allocation/notifications, Razorpay or PhonePe, an OTP provider, Google Maps, FCM and WhatsApp Business API – each needs YUVAS's accounts and explicit authorisation. Real service photography should replace the illustrated service art (admin → Services → upload image, or set `Service.image`). The additional services shown as "proposed" (mosquito, ant, sanitisation, garden care) are disabled by default and need confirming with the company.
