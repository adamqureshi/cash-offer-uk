# Cash Offer UK (MVP) — GitHub Pages

A simple, greyscale, mobile-first MVP holding page + intake flow for **OnlyUsedTesla.co.uk**.

## Pages
- `index.html` — marketing + start form (Reg/VIN, Postcode, Finance)
- `intake.html` — 4-step intake (mileage, MOT, docs, condition, photos, contact)
- `app.js` — localStorage + stepper + payload JSON (no backend)
- `styles.css` — greyscale UI

## Quick deploy (GitHub Pages)
1. Create a new repo: `cash-offer-uk`
2. Upload these files to the root of the repo
3. GitHub → Settings → Pages → Deploy from branch → `main` / `/root`
4. Your site will appear at `https://<username>.github.io/cash-offer-uk/`

## Hooking into production
Replace the intake `submit` handler in `app.js` with your API call:
- POST `/api/uk/cash-offer` with the payload JSON
- Trigger:
  - Email/SMS confirmation to seller
  - Notify buyers in radius
  - Dealer offer portal / link

## Notes
- Reg formatting is basic (client-side). Add server-side validation.
- Postcode formatting is basic. Use a proper UK postcode validator in production.
- This MVP stores lead data locally (browser) to demo the flow without backend.
