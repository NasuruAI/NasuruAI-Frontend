/**
 * A recognisable landmark photo per destination, keyed by the uppercase
 * two-letter country code the API returns. Shared by the country guide hero and
 * the route guide banner so a destination looks the same wherever it appears.
 * Unsplash CDN (allow-listed in next.config.ts); sized per use via the query.
 */
const BASE = "https://images.unsplash.com/photo-";
const Q = "?auto=format&fit=crop&w=1400&q=70";

export const COUNTRY_PHOTO: Record<string, string> = {
  DE: `${BASE}1560969184-10fe8719e047${Q}`,
  GB: `${BASE}1513635269975-59663e0ac1ad${Q}`,
  CA: `${BASE}1517935706615-2717063c2225${Q}`,
  IE: `${BASE}1549918864-48ac978761a4${Q}`,
  NL: `${BASE}1534351590666-13e3e96b5017${Q}`,
  CH: `${BASE}1527668752968-14dc70a27c95${Q}`,
  US: `${BASE}1496442226666-8d4d0e62e6e9${Q}`,
};
