# Production readiness notes

## Required Vercel environment variables

Set these in Vercel for Production (and Preview only if needed):

- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` (server-side only; never use the `NEXT_PUBLIC_` prefix)
- `ADMIN_PASSWORD`
- `ADMIN_SESSION_SECRET` (use a different, random value from the admin password)
- `NEXT_PUBLIC_SITE_URL` (canonical public site origin)

Optional Telegram variables: `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHANNEL_ID`.

## Data and security

- Supabase must be configured and reachable in production; local JSON files are not durable storage on serverless hosting.
- Keep Supabase Row Level Security enabled and ensure public users have read-only access to published job data.
- Admin writes require the server-side service role key and the signed admin session.
- Job summary and description are reduced to safe text before they are written through the admin API.
- Logo uploads accept raster image formats only; SVG uploads are disabled to avoid serving active markup as an image.

## AdSense readiness (approval not yet established)

AdSense approval is not guaranteed by the code. For site verification and review, use the real `NEXT_PUBLIC_ADSENSE_ID` supplied by your AdSense account. Individual ad units stay hidden unless `NEXT_PUBLIC_ADSENSE_ADS_ENABLED=true`, the admin ad setting is enabled, and a real numeric ad-unit ID is configured; leave this environment flag `false` until approval. Never use placeholder IDs. Publish the exact seller line provided by AdSense in `public/ads.txt`. For traffic in the EEA, UK, or Switzerland, configure a Google-certified CMP and the required consent settings before serving ads.

Before applying, verify the live site has original, useful content; confirm every job and its sources, dates, and application links; remove expired or unverified listings; and correct contact/social links. The current live site review found a placeholder-only `ads.txt`, stale active job listings, and social links resolving to the site's own homepage. These need to be fixed in the production data/settings as well as in code.

## Before production

1. Run `npm ci`, `npm run lint`, and `npm run build`.
2. Verify the Supabase schema and RLS policies are applied.
3. Test admin create, edit, and delete operations against Supabase.
4. Confirm the production canonical origin matches `NEXT_PUBLIC_SITE_URL`.
5. Test a real job page's JSON-LD and verify expired or results posts are not marked as open jobs.


## Security hardening update
- Job descriptions are rendered as sanitized text instead of raw editor HTML.
- JSON-LD output escapes HTML-significant characters before embedding.
- Logo uploads accept JPEG, PNG, and WEBP only and validate file signatures; SVG is rejected.
- Admin login has a best-effort per-instance attempt limiter. Configure Vercel Firewall or a shared rate-limit store for cross-instance enforcement.
- Baseline browser security headers are configured in `next.config.ts`.
