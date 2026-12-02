# Abdullah Dental Care — website

Marketing site and appointment booking for **Abdullah Dental Care**, Phase 2, Hayatabad, Peshawar.

Static HTML, CSS and JavaScript. No build step, no dependencies, no tracking. Host it anywhere (GitHub Pages, Netlify, Vercel, Cloudflare Pages).

## Run locally

```bash
python3 -m http.server 3000
```

Open http://localhost:3000.

## Files

| Path | Purpose |
| --- | --- |
| `index.html` | The whole site: hero, treatments, full fee schedule, team, booking form, FAQs, contact, structured data |
| `assets/css/styles.css` | Design system and layout |
| `assets/js/main.js` | Navigation, pricing tabs, appointment → WhatsApp message builder |
| `assets/img/clinic-room.jpg` | Hero photograph — treatment room (1248×832) |
| `assets/img/digital-dentistry.jpg` | About photograph — shade matching and scanning (1184×880) |
| `assets/img/og-image.jpg` | Link-preview card for WhatsApp, Facebook, X, LinkedIn, iMessage (1200×630) |
| `assets/img/*.webp` | WebP versions of clinic photos for faster loading (picture element with JPG fallback) |
| `treatments/*.html` | 8 treatment landing pages (root canal, implants, braces/aligners, veneers, whitening, kids, wisdom tooth, gum care) with Service + FAQPage + BreadcrumbList schema |
| `ur/index.html` | Urdu-language homepage (RTL) with hreflang alternates |
| `CITATIONS.md` | Free local-SEO citation checklist + NAP template + IndexNow key |
| `829c9ffcb61d4f73916fd138f63eda38.txt` | IndexNow verification key for instant Bing/Yandex indexing |
| `assets/img/favicon.svg` | Brand mark / favicon |
| `robots.txt`, `sitemap.xml`, `llms.txt` | Crawler access, sitemap, and a plain-text clinic profile for AI answer engines |
| `404.html` | Not-found page |

## Booking flow

The booking form builds a formatted appointment request in the browser and hands it to WhatsApp. Nothing is stored on the site. Two buttons send the same message to the main line (+92 334 5822622) or the second line (+92 332 5822622).

WhatsApp links can only open a chat with **one** number at a time, so a booking is delivered to the line the patient taps. To have every submission delivered to both numbers automatically you need the WhatsApp Business Platform (Cloud API) or a WhatsApp Business inbox with both numbers as agents.

### Making one submission notify both numbers

1. Create a WhatsApp Business account and a Meta app with the WhatsApp product.
2. Add both clinic numbers as recipients (or as inbox agents in WhatsApp Business).
3. Put a small serverless endpoint behind the form that calls the Cloud API `messages` endpoint for each number, with the access token held server-side.
4. Keep the current `wa.me` buttons as the fallback when the endpoint is unavailable.

The form markup and message builder in `assets/js/main.js` are already structured for that swap (`buildMessage()` returns the plain-text request).

## Before going live

1. **Domain.** Canonical, Open Graph/Twitter, `sitemap.xml`, `robots.txt` and `llms.txt` all use `https://ahmedakg.github.io/abdullah-dental-care-website/`. If the site moves to a custom domain, replace that base in those files (and set the repo's homepage) — social previews only work while the absolute image URLs resolve.
2. **Clinic photography.** The hero (`clinic-room.jpg`) and about (`digital-dentistry.jpg`) images are stock interiors standing in for the clinic. Replace them with photographs of the real rooms — keep the same filenames and rough aspect ratios (hero 3:2 landscape, about 4:3) and nothing else needs changing. Every preview and social card is already wired up.
3. **Link-preview image.** `assets/img/og-image.jpg` is a 1200×630 card built from the hero photograph in the site's palette, and is referenced by the Open Graph and Twitter tags plus `sitemap.xml`. If you swap the hero photo, regenerate the card at the same path so shares stay consistent.
4. **Google Business Profile.** Claim the listing, use the same address and 5:30–8:30 PM hours, and add the site URL. This is what drives the map pack.
5. **Search Console / Bing Webmaster Tools.** Verify the domain and submit `sitemap.xml`.
6. **Social handles.** The Facebook and Instagram links in `index.html` and the structured data must match the live profiles.

## SEO / AEO included

- Semantic HTML5 landmarks, one `h1`, descriptive `alt` text, skip link, visible focus states, keyboard-operable throughout
- `Dentist` + `MedicalClinic` + `LocalBusiness` JSON-LD with address, opening hours, clinicians, services and sample fees
- `Person` schema for the principal dentist, `FAQPage` schema matching the on-page answers, `WebSite` schema
- `ReserveAction` pointing at the WhatsApp booking flow
- Open Graph + Twitter cards, canonical URL, `max-image-preview:large`
- `robots.txt` explicitly allowing search engines and AI crawlers (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended, CCBot, Applebot-Extended, Amazonbot)
- `llms.txt` — a concise, quotable clinic profile for AI answer engines
- Self-contained CSS/JS, system-font fallbacks, no render-blocking requests beyond fonts
