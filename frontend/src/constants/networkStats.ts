/**
 * Public headline figures. Every public page reads them from here so they
 * can't drift apart. `companies` and `clubs` describe what the site lists on
 * /communities/industries and /communities/clubs; update them with those pages.
 */
export const NETWORK_STATS = {
  alumni: "10,000+",
  countries: "50+",
  companies: "100+",
  clubs: "49",
} as const;
