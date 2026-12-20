/**
 * Booking and ordering widgets placed on the page. Only https addresses on
 * these services' own domains are framed. Same list as Embed.php in
 * rest-wordpress and rest-drupal.
 */
export const EMBED_HOSTS: Record<string, string> = {
  'opentable.com': 'OpenTable',
  'resy.com': 'Resy',
  'exploretock.com': 'Tock',
  'sevenrooms.com': 'SevenRooms',
  'toasttab.com': 'Toast',
  'square.site': 'Square',
  'squareup.com': 'Square',
  'chownow.com': 'ChowNow',
  'olo.com': 'Olo',
  'yelp.com': 'Yelp',
  'waitwhile.com': 'Waitwhile',
};

/** The service name for an embeddable address, or '' when it may not be framed. */
export function embedService(url?: string): string {
  if (!url || /[\s\\\x00-\x1f]/.test(url)) return '';
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return '';
  }
  if (u.protocol !== 'https:' || u.username || u.password || u.port) return '';
  const host = u.hostname.toLowerCase();
  for (const [domain, name] of Object.entries(EMBED_HOSTS)) {
    if (host === domain || host.endsWith(`.${domain}`)) return name;
  }
  return '';
}
