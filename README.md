# EK Designs — site, funnel and owner dashboard

Countertop fabrication site for EK Designs (Laveen, AZ) with a working lead funnel, a booking flow,
an AI stone assistant and an owner dashboard that runs on demo data in the browser.

## Public site
- `index.html` — home, services, gallery preview, reviews, FAQ, service area, LocalBusiness + FAQ schema
- `services.html`, `gallery.html`, `process.html`
- `quote.html` — four step funnel: contact first, then project, stone and size, then a real price range
- `book.html` — measure, showroom or install consult with day and time slots
- `assets/js/assistant.js` — the stone assistant, opens on every page, answers and captures the lead
- `robots.txt`, `sitemap.xml`

## Owner dashboard
- `login.html` — access screen, code `ek2026`
- `admin.html` — dashboard, EK Agent, leads, jobs, quotes and invoices, schedule, campaigns, SEO,
  locations, messages, team, settings. Gated by the same code.

## How the pieces connect
Anything the funnel, the booking page or the assistant captures is written to `localStorage`
(`ek_leads_v1`, `ek_bookings_v1`). The dashboard reads those on load, so a lead submitted on the
public site shows up at the top of Leads with its answers and its range, and a booked measure
appears on the Schedule.

## Notes
- All figures come from one place: the stone rate table in Settings, which drives estimates,
  quotes and invoices.
- The dashboard never claims a carrier or a third party returned a number it did not return.
  Invoices, texts and campaigns are drafts until approved.
- Demo data only. No real client records.
