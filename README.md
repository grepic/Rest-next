# rest-next

Server-rendered Next.js frontend for the **rest-wordpress** and **rest-drupal**
starters: restaurants, bars, cafés and venue groups. Czech by default, three
switchable designs, and one reservation form that sends to either CMS.

*Česky níže.*

## Designs

| `REST_THEME` | Look |
|---|---|
| `klid` | Lots of white space, serif headings, short texts |
| `bistro` | Warm colours, rounded cards, photos first |
| `noc` | Dark with a gold accent, for bars and wine bars |

`/designy` shows all three with the same content. `tests/themes.test.ts`
checks every text colour against its background for WCAG AA contrast.

## What a site gets

- Home: the group's venues, booking form next to gift vouchers, venue hire,
  apartments.
- Venue pages with the same headings in the same order: visit us, today's
  menu, menus, booking, vouchers, venue hire, apartments, other venues.
- Only current menus (dates from/to), PDF downloads.
- `/rezervace`: one phone-friendly form for tables, vouchers, venue hire and
  apartments. It is checked on the server, then sent to the CMS, which
  validates it again, stores it and emails the venue and the guest. Works
  without JavaScript; honeypot and timing instead of a CAPTCHA.
- Menu pages list dishes by section with price, portion, diet labels and the
  14 EU allergens, with a legend.
- Events (`/akce`, upcoming only), job offers (`/prace`), holiday hours on the
  venue page and as a banner on every page.
- Delivery buttons (Wolt, Foodora, Bolt Food, own e-shop) and takeaway hours;
  an outside booking system (Restu, Reservio, TheFork) replaces the form when
  the venue has its link.
- Newsletter sign-up in the footer with consent; the CMS sends the
  confirmation email.
- Several languages: `REST_LANGUAGES=cs,en,de` serves `/`, `/en/…` and
  `/de/…`, with a language switch, `<html lang>`, hreflang links in pages and
  in the sitemap. Content comes translated from the CMS (Drupal content
  translation, Polylang or WPML); the built-in demo content is Czech only.
- Structured data: Restaurant with opening hours read from plain text
  ("Po–Pá 11:00–23:00") and holiday hours, Menu with sections, items, prices
  and diets, Event, JobPosting, Offer, EventVenue, Organization with its
  venues. Canonical links and Open Graph on every page.

Each feature shows only when its section is on (`REST_SECTIONS`) and the CMS
has content for it, so switching a plugin or module off in the CMS hides it
here too.

## Content sources

| `REST_SOURCE` | Reads | Sends requests to |
|---|---|---|
| `demo` (default) | Built-in sample group | Validates only |
| `wordpress` | `wp-json/wp/v2/<type>` (meta `rest_<key>`), `?lang=` for other languages | `wp-json/rest-site/v1/requests`, `…/subscribe` |
| `drupal` | JSON:API `jsonapi/node/<type>` (fields `field_<type>_<key>`), `/<lang>/jsonapi/…` for other languages | `api/rest/requests?_format=json`, `api/rest/subscribe?_format=json` |

On Drupal, switch on core JSON:API; venue and detail pages use the node id.

## Run

```bash
cp .env.example .env.local
npm install
npm run dev
```

`npm test`, `npm run build`, `npm run typecheck`. CI builds the demo site and
checks that every page answers.

---

## Česky

Next.js frontend pro restaurace a skupiny podniků, napojitelný na WordPress
i Drupal. Tři designy (`klid`, `bistro`, `noc`), stránky podniků se stejnými
sekcemi, aktuální menu, dárkové poukazy hned vedle rezervací, pronájem prostor,
ubytování a jeden formulář pro rezervace a poptávky, který funguje i bez
JavaScriptu. Dále jídla s cenami a alergeny, akce, nabídky práce, mimořádná
otevírací doba, tlačítka rozvozu (Wolt, Foodora, Bolt Food), newsletter,
čeština, angličtina a němčina (`REST_LANGUAGES=cs,en,de`) a strukturovaná data
pro vyhledávače (otevírací doba, menu s cenami, akce, pracovní nabídky).
