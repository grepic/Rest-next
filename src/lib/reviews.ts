/** Review platforms and the hosts their links may use; same list as Reviews.php in the CMS modules. */
const PLATFORMS: Array<[string, string, string[]]> = [
  ['review_google', 'Google', ['g.page', 'google.com', 'maps.app.goo.gl', 'search.google.com', 'www.google.com', 'maps.google.com']],
  ['review_yelp', 'Yelp', ['yelp.com', 'www.yelp.com', 'm.yelp.com']],
  ['review_tripadvisor', 'Tripadvisor', ['tripadvisor.com', 'www.tripadvisor.com']],
  ['review_opentable', 'OpenTable', ['opentable.com', 'www.opentable.com']],
];

/** Review links whose host belongs to the platform, so a typo cannot send guests elsewhere. */
export function reviewLinks(fields: Record<string, string>): Array<{ name: string; url: string }> {
  const out: Array<{ name: string; url: string }> = [];
  for (const [key, name, hosts] of PLATFORMS) {
    const url = (fields[key] ?? '').trim();
    if (!/^https:\/\//i.test(url)) continue;
    try {
      if (hosts.includes(new URL(url).hostname.toLowerCase())) out.push({ name, url });
    } catch { /* not a URL */ }
  }
  return out;
}

/** Own ordering first (no commission), then marketplaces; same order as the CMS modules. */
export const ORDER_SERVICES: Array<[string, string]> = [
  ['order_online', ''], ['order_doordash', 'DoorDash'], ['order_ubereats', 'Uber Eats'], ['order_grubhub', 'Grubhub'], ['order_catering', 'ezCater'],
];
