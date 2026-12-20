# rest-next

Server-rendered Next.js frontend for the **rest-wordpress** and **rest-drupal**
starters: restaurants, bars, cafés and restaurant groups. Built for US
restaurants by default (English and Spanish, USD, the 9 major allergens,
12-hour clock), three switchable designs, and one reservation and inquiry form
that sends to either CMS.

*Česky níže.*

## Designs

| `REST_THEME` | Look |
|---|---|
| `calm` | Lots of white space, serif headings, short texts |
| `bistro` | Warm colors, rounded cards, photos first |
| `night` | Dark with a gold accent, for bars and wine bars |
| `fresh` | Bright and quick: order and menu up front, big buttons (fast casual, takeout) |

`/designs` shows all four with the same content. `tests/themes.test.ts`
checks every text color against its background for WCAG AA contrast.

## What a site gets

- Home: an "Order online" button when a location has its own ordering, the
  locations, booking form next to gift cards, catering, private dining, rewards.
- Location pages with the same headings in the same order: find us (cuisine,
  price range, hours, accessibility), holiday hours, today's specials, menus,
  order pickup and delivery, booking, events, gift cards, catering, private
  dining, stay, guest quotes and review links, rewards, other locations.
- Ordering: your own online ordering first (Toast, Square, ChowNow, Olo: no
  commission), then DoorDash, Uber Eats, Grubhub and ezCater for catering;
  pickup hours, curbside, a delivery note and a waitlist link. An outside
  booking system (OpenTable, Resy, Tock, SevenRooms, Yelp) replaces the form.
- Menus: brunch, lunch, dinner, happy hour, kids, drinks and more, with served
  times; only current menus show; PDF downloads.
- Dishes by section with price, portion, calories, diet labels (vegan, gluten
  free, dairy free, halal, kosher…) and "Contains: milk, wheat" from the 9 US
  major allergens, plus the allergy notice, the raw or undercooked advisory and
  the 2,000-calorie statement. `REST_MARKET=eu` or `cz` shows the 14 EU
  allergens as numbers with a legend instead.
- Menu filter on US menus: "leave out peanuts, show only vegan". Dishes without
  allergen information are left out while a filter is on; the full menu stays
  in the page, so it works without JavaScript. Optional nutrition facts
  (sodium, fat, carbs, sugars, protein) under each dish and in structured data.
- "Open now · closes 10 PM" on location pages, from the hours and today's
  holiday notice, in the restaurant's time zone (`REST_TIMEZONE`).
- Booking and ordering widgets in the page (`booking_embed`, `order_embed`),
  framed and sandboxed only from OpenTable, Resy, Tock, SevenRooms, Toast,
  Square, ChowNow, Olo, Yelp or Waitwhile over https.
- `/team` (chef and team, Person structured data, "Meet the team" on each
  location), `/faq` (parking, dress code, kids, dogs, corkage, allergies, with
  FAQPage structured data and "Good to know" on each location) and `/press`
  (awards first, then press; awards in the Restaurant structured data).
- `/reservations`: one phone-friendly form for tables, gift cards, private
  events, catering and rooms. Checked on the server, then sent to the CMS,
  which validates it again, stores it and emails the location and the guest.
  Works without JavaScript; honeypot and timing instead of a CAPTCHA.
- Gift cards (eGift or physical, balance link), catering packages (serves,
  price per person, lead time, order link), private dining (capacity,
  minimum), events, careers, holiday hours as a banner on every page.
- Reviews: "Review us on Google / Yelp / Tripadvisor / OpenTable" links (only
  to the real platforms) and guest quotes published only with consent; no
  self-made star ratings in structured data.
- Rewards program block (`REST_LOYALTY_URL`, Toast, Square, Thanx, Punchh…).
- Newsletter sign-up in the footer with consent; the CMS sends the
  confirmation email.
- Languages: `REST_LANGUAGES=en,es` serves `/` and `/es/…` with a language
  switch, `<html lang>` and hreflang; Czech and German stay available.
- Structured data: Restaurant with cuisine, price range, opening hours read
  from plain text ("Mon thru Thu 11am–10pm"), holiday hours, OrderAction and
  review pages; Menu with sections, items, USD prices, calories and diets;
  Event, JobPosting, Offer, EventVenue, Organization with its locations.

Each feature shows only when its section is on (`REST_SECTIONS`) and the CMS
has content for it, so switching a plugin or module off in the CMS hides it
here too.

## Content sources

| `REST_SOURCE` | Reads | Sends requests to |
|---|---|---|
| `demo` (default) | Built-in sample group | Validates only |
| `wordpress` | `wp-json/wp/v2/<type>` (meta `rest_<key>`), `?lang=` for other languages | `wp-json/rest-site/v1/requests`, `…/subscribe` |
| `drupal` | JSON:API `jsonapi/node/<type>` (fields `field_<type>_<key>`), `/<lang>/jsonapi/…` for other languages | `api/rest/requests?_format=json`, `api/rest/subscribe?_format=json` |

On Drupal, apply the `rest_headless` recipe (`drush recipe ../recipes/rest_headless`:
core JSON:API, read-only); venue and detail pages use the node id.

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

Next.js frontend pro restaurace a skupiny restaurací, napojitelný na WordPress
i Drupal, výchozí nastavení pro USA: angličtina a španělština, USD, 9 hlavních
US alergenů, 12hodinový čas. Čtyři designy (`calm`, `bistro`, `night`, `fresh`), stránky
podniků se stejnými sekcemi, vlastní objednávky a rozvoz (DoorDash, Uber Eats,
Grubhub, ezCater), rezervace přes formulář nebo OpenTable/Resy/Tock, dárkové
karty, catering, soukromé akce, recenze, věrnostní program, kalorie a
strukturovaná data pro vyhledávače. Pro evropské podniky `REST_MARKET=cz`
(14 alergenů EU) a `REST_LANGUAGES=cs,en,de`.
