const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;

/** Public origin used for metadata, link previews, robots.txt and the sitemap. */
export const SITE_URL = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ||
    (vercelHost ? `https://${vercelHost}` : `http://localhost:${process.env.PORT || 3000}`),
);
