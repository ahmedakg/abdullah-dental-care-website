"""One-off patch: align the site's Dentist JSON-LD with Google's local business guidance.

Applies four exact edits to index.html and inserts the same clinic markup into ur/index.html.
Installed temporarily by .github/workflows/seo-jsonld-fix.yml and removed in the commit it makes.
"""

import json
import pathlib
import re
import sys


def sub(text, old, new, label):
    count = text.count(old)
    if count != 1:
        sys.exit(f"{label}: expected exactly 1 match, found {count}")
    return text.replace(old, new, 1)


def ld_blocks(html):
    return re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.S)


# ---------------------------------------------------------------- index.html
index = pathlib.Path("index.html")
html = index.read_text(encoding="utf-8")

html = sub(
    html,
    '<link rel="canonical" href="https://ahmedakg.github.io/abdullah-dental-care-website/">\n'
    '<meta name="geo.region" content="PK-KP">\n'
    '<meta name="geo.placename" content="Hayatabad, Peshawar">\n',
    '<link rel="canonical" href="https://ahmedakg.github.io/abdullah-dental-care-website/">\n',
    "duplicate geo meta tags",
)

html = sub(
    html,
    '      "@type": ["Dentist", "MedicalClinic", "LocalBusiness"],',
    '      "@type": "Dentist",',
    "clinic type",
)

html = sub(
    html,
    '        "addressLocality": "Phase 2, Hayatabad, Peshawar",',
    '        "addressLocality": "Peshawar",',
    "addressLocality",
)

html = sub(
    html,
    '          "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],\n'
    '          "opens": "17:30",\n'
    '          "closes": "20:30"\n'
    "        }\n"
    "      ],",
    '          "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],\n'
    '          "opens": "17:30",\n'
    '          "closes": "20:30"\n'
    "        },\n"
    "        {\n"
    '          "@type": "OpeningHoursSpecification",\n'
    '          "dayOfWeek": "Sunday",\n'
    '          "opens": "00:00",\n'
    '          "closes": "00:00"\n'
    "        }\n"
    "      ],",
    "Sunday closed hours",
)

index.write_text(html, encoding="utf-8")

# ----------------------------------------------------------------- ur/index.html
ur_page = pathlib.Path("ur/index.html")
ur = ur_page.read_text(encoding="utf-8")

if '"@id": "https://ahmedakg.github.io/abdullah-dental-care-website/#clinic"' in ur:
    sys.exit("ur page already carries the clinic node")

clinic = {
    "@context": "https://schema.org",
    "@type": "Dentist",
    "@id": "https://ahmedakg.github.io/abdullah-dental-care-website/#clinic",
    "name": "Abdullah Dental Care",
    "alternateName": [
        "عبداللہ ڈینٹل کیئر",
        "Abdullah Dental Care Hayatabad",
        "Abdullah Dental Clinic Peshawar",
    ],
    "description": "ہیات آباد فیز 2، پشاور میں 2009 سے قائم کاسمیٹک اور فیملی ڈینٹل کلینک۔ ڈاکٹر احمد عبداللہ (BDS, MPH) کی سربراہی میں وینیئرز، زرکونیا کراؤنز، ڈینٹل امپلانٹس، روٹ کینال، بریسز اور بچوں کی ڈینٹسٹری۔",
    "url": "https://ahmedakg.github.io/abdullah-dental-care-website/ur/",
    "telephone": "+923345822622",
    "email": "ahmedakg@gmail.com",
    "foundingDate": "2009",
    "priceRange": "PKR 1,000 – 1,200,000",
    "currenciesAccepted": "PKR",
    "paymentAccepted": "Cash, Bank transfer, Card",
    "image": [
        "https://ahmedakg.github.io/abdullah-dental-care-website/assets/img/og-image.jpg",
        "https://ahmedakg.github.io/abdullah-dental-care-website/assets/img/clinic-room.jpg",
    ],
    "logo": "https://ahmedakg.github.io/abdullah-dental-care-website/assets/img/favicon.svg",
    "address": {
        "@type": "PostalAddress",
        "addressLocality": "Peshawar",
        "addressRegion": "Khyber Pakhtunkhwa",
        "addressCountry": "PK",
    },
    "areaServed": [
        {"@type": "City", "name": "Peshawar"},
        {"@type": "Place", "name": "Hayatabad Phase 1–7"},
        {"@type": "City", "name": "Nowshera"},
        {"@type": "City", "name": "Charsadda"},
        {"@type": "City", "name": "Mardan"},
        {"@type": "City", "name": "Swabi"},
        {"@type": "City", "name": "Attock"},
        {"@type": "City", "name": "Rawalpindi"},
        {"@type": "City", "name": "Islamabad"},
    ],
    "openingHoursSpecification": [
        {
            "@type": "OpeningHoursSpecification",
            "dayOfWeek": [
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday",
            ],
            "opens": "17:30",
            "closes": "20:30",
        },
        {
            "@type": "OpeningHoursSpecification",
            "dayOfWeek": "Sunday",
            "opens": "00:00",
            "closes": "00:00",
        },
    ],
    "medicalSpecialty": ["Dentistry", "Orthodontic", "Pediatric", "Surgical"],
    "isAcceptingNewPatients": True,
    "sameAs": [
        "https://fb.com/abdullahdentalcare",
        "https://www.instagram.com/abdullahdentalcare",
    ],
    "potentialAction": {
        "@type": "ReserveAction",
        "name": "Book a dental appointment",
        "target": {
            "@type": "EntryPoint",
            "urlTemplate": "https://wa.me/923345822622",
            "actionPlatform": [
                "http://schema.org/DesktopWebPlatform",
                "http://schema.org/MobileWebPlatform",
            ],
        },
        "result": {"@type": "Reservation", "name": "Dental appointment"},
    },
}

block = (
    "\n<!-- Structured data: clinic -->\n"
    '<script type="application/ld+json">\n'
    + json.dumps(clinic, ensure_ascii=False, indent=2)
    + "\n</script>\n"
)

anchor = '<meta name="twitter:card" content="summary_large_image">\n'
ur = sub(ur, anchor, anchor + block, "ur twitter card anchor")

ur_page.write_text(ur, encoding="utf-8")

# ------------------------------------------------------------------ validation
for path in ("index.html", "ur/index.html"):
    page = pathlib.Path(path).read_text(encoding="utf-8")
    blocks = ld_blocks(page)
    if not blocks:
        sys.exit(f"{path}: no JSON-LD found")
    for i, raw in enumerate(blocks, 1):
        try:
            data = json.loads(raw)
        except Exception as exc:  # noqa: BLE001
            sys.exit(f"{path} block {i}: invalid JSON — {exc}")
    print(f"{path}: {len(blocks)} JSON-LD block(s) valid")

index_html = pathlib.Path("index.html").read_text(encoding="utf-8")
assert index_html.count('name="geo.region"') == 1, "duplicate geo.region remains"
assert index_html.count('name="geo.placename"') == 1, "duplicate geo.placename remains"
print("geo metas: one region + one placename")
