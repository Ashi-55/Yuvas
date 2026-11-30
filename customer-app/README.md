# YUVAS customer app (clickable prototype)

A single-file, mobile-first customer app for YUVAS Pest Control Services, Coimbatore, in Urban Company style.

## Deploy
`index.html` is the whole app. Upload it to any static host:
- Netlify: drag the folder holding `index.html` onto https://app.netlify.com/drop
- Or GitHub Pages, Vercel, cPanel `public_html`, etc.

It fills the screen on phones and switches to a wide website layout on tablets and desktops (at 720px and wider).

## Edit
- `app.html` is the source (page body only). After editing it, run `./build.sh` to regenerate `index.html`.
- Colour themes are set in the CSS block starting `/* Colour themes */` and the `SKINS` list in the script. The picker is the palette button on Home and the "App colours" row in Account. The chosen theme is remembered in the browser.
- Services, packages and prices are in the `SV` list in the script.

## Placeholders
Everything marked Sample or Example is a placeholder: prices, coupons (YUVAS15, MONSOON10), ratings, review counts, the technician, the profile and the past booking. Payment, location, calls and tracking are simulated.
