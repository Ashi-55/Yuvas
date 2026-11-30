# YUVAS customer app (clickable prototype)

A single-file, mobile-first customer app for YUVAS Pest Control Services, Coimbatore, in Urban Company style.

- `app.html` is the source (page body only). `index.html` is the standalone build: run `./build.sh` after editing `app.html`.
- Open `index.html` in any browser. On a wide screen it shows inside a phone frame; on a phone it fills the screen.
- No build tools or dependencies. Fonts load from Google Fonts.

Flow: Home → service page (sections, packages, Add / stepper) → cart (add-ons, coupon, address, slot, payment) → booking confirmed (OTP) → live status → rating and "Book again".

**Everything marked Sample or Example is a placeholder**: prices, coupons (YUVAS15, MONSOON10), ratings, review counts, the technician, the profile and the past booking. Payment, location, calls and tracking are simulated.
