# the skin edit — Prelaunch

A prelaunch landing page for **the skin edit**, featuring the Micro Spicule Serum collection:

- **Melanin Care** — brightening & tone
- **Hydrating** — moisture & plump
- **PDRN** — repair & renewal

## Run locally

Open `index.html` in your browser, or serve with any static server:

```bash
npx serve .
```

Then visit `http://localhost:3000`.

## Structure

- `index.html` — landing page
- `css/styles.css` — styles
- `js/main.js` — scroll animations and waitlist form (stores emails in `localStorage` for demo)

## Waitlist (Brevo — growing list)

1. Create a free account at [brevo.com](https://www.brevo.com)
2. **Contacts → Lists** → create “the skin edit waitlist”
3. **Contacts → Forms** → create a signup form linked to that list
4. Copy the form **action URL** (`sibforms.com/serve/...`)
5. Paste it into `js/config.js` as `brevoFormAction`
6. Optional: turn on email notifications in Brevo if you want inbox alerts

Signups show up under **Contacts** (your list).

## Launch checklist

- [ ] Add Brevo form action URL in `js/config.js`
- [ ] Confirm test signup appears in Brevo Contacts
- [ ] Add Google Analytics (optional)
- [ ] Deploy (Vercel, Netlify, GitHub Pages, etc.)
