# Mashallah Pulao Kabab — Website

Static restaurant website. Zero external dependencies — no CDN, no frameworks, no build step.

---

## Project structure

```
mashallah-restaurant/
├── index.html                  ← Shell (mount-points only)
├── 404.html                    ← Custom not-found page
├── robots.txt
├── sitemap.xml                 ← Update YOUR_DOMAIN before deploying
├── netlify.toml                ← Netlify deploy config + cache headers
│
├── css/
│   └── style.css               ← All styles, system fonts, fully responsive
│
├── js/
│   ├── renderer.js             ← Fetches JSON → builds entire DOM
│   └── script.js               ← Interactions (hamburger, tabs, scroll-spy, etc.)
│
├── data/
│   ├── site.json               ← Brand, SEO, hero, about, gallery, contact, nav
│   └── menu.json               ← Menu categories, items, prices
│
└── assets/
    ├── images/                 ← Add all food photography here
    └── icons/
        ├── favicon.svg         ← SVG favicon (works in all modern browsers)
        ├── favicon.ico         ← Fallback (create with any favicon generator)
        ├── apple-touch-icon.png
        └── site.webmanifest
```

---

## Editing content — JSON only, never touch HTML

### Menu items & prices → `data/menu.json`

```jsonc
// To show prices:
"showPrices": true,

// Then fill in each item's price:
{ "id": "chicken-tikka-biryani", "price": 450 }

// Currency symbol set at top of file:
"currencySymbol": "Rs"
```

### Add a new menu item

```jsonc
{
  "id": "my-new-dish",
  "name": "My New Dish",
  "category": "biryani",          // must match a category id
  "description": "Short desc.",
  "image": "assets/images/my-new-dish.jpg",
  "popular": false,               // true = appears in Popular section
  "price": null                   // or a number when showPrices is true
}
```

### Add a new category

Add to `categories` array — tabs auto-generate from this list.

---

### Contact details → `data/site.json`

```jsonc
"contact": {
  "phone":        "+92 300 1234567",
  "whatsapp":     "+923001234567",   // digits only for wa.me link
  "address":      "Shop 5, Main Blvd, DHA Phase 2, Karachi",
  "openingHours": "Mon–Sun: 12:00 PM – 11:00 PM",
  "mapsEmbedUrl": "https://www.google.com/maps/embed?pb=...",
  "mapsLink":     "https://maps.google.com/?q=..."
}
```

When `phone` or `whatsapp` are filled, a **sticky CTA bar** automatically appears on mobile with Call / WhatsApp / Menu buttons.

---

### Hero / taglines / section text → `data/site.json`

All section eyebrows, titles, subtitles, hero headline, body copy and CTAs live under `hero` and `sections` keys.

---

## Images

Drop files into `assets/images/` using the filenames referenced in `menu.json` and `site.json`.

| Use case       | Min size    | Format |
|----------------|-------------|--------|
| Hero           | 1200 × 800  | JPEG   |
| Menu / cards   | 800 × 600   | JPEG   |
| Gallery        | 1000 × 700  | JPEG   |
| About          | 900 × 700   | JPEG   |

Optimise all images to < 200 KB before deploying (use squoosh.app or tinypng.com — both free).

---

## SEO

- `data/site.json → seo` controls `<title>`, `<meta description>`, Open Graph and Twitter Card tags.
- `data/site.json → seo.canonical` — set to your domain once live (e.g. `https://mashallah-pulao.netlify.app`).
- `sitemap.xml` — replace `YOUR_DOMAIN` with your real domain.
- JSON-LD `Restaurant` schema is built automatically from `site.json` data.
- `robots.txt` is in root — no changes needed.

---

## Deploying to Netlify (free)

1. Push this folder to a GitHub (or GitLab) repo.
2. Go to [netlify.com](https://netlify.com) → New site → Import from Git.
3. Select the repo. Build command: *(leave blank)*. Publish directory: `.` (dot).
4. Click Deploy. Done.

`netlify.toml` handles all caching and security headers automatically.

**After deploy:**
- Uncomment the www-redirect in `netlify.toml` and replace `YOUR_DOMAIN`.
- Update `seo.canonical` and `sitemap.xml` with the live URL.

---

## Font note

No Google Fonts, no CDN. The site uses:
- **Headings:** `Palatino Linotype / Palatino / Book Antiqua / Georgia` — serif, built into every OS.
- **Body:** System UI stack (`-apple-system / BlinkMacSystemFont / Segoe UI / Roboto`).

This eliminates all external HTTP requests beyond the page itself, giving maximum speed on Netlify's free CDN.
