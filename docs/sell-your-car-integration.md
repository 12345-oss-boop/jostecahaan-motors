# Sell Your Car: secure server integration plan

Status: **not implemented**. Today the form prepares a WhatsApp message in the
customer's browser (`submissionMode = 'whatsapp'` in
`src/features/sell-your-car/submit.ts`). Nothing is stored or uploaded by the
website.

The form has **no photo picker**. It shows a checklist of the photos to send
(`src/features/sell-your-car/photoChecklist.ts`), and customers attach them in
the WhatsApp chat. The server version below adds photo selection back, with
signed uploads and its own size and type checks.

This is the plan for storing submissions and photos in Supabase (Step 3+)
**without** public database writes or exposed admin credentials.

## Principles

1. **The browser never writes to the database directly.** The `sell_requests`
   table has Row Level Security enabled with **no** `insert`/`select` policy
   for the public (`anon`) role.
2. **All writes go through one server-side endpoint**, a Supabase Edge
   Function `submit-sell-request`, which uses the service-role key held only in
   Supabase's server environment. It is never in the website code or the
   repository.
3. **Photos go to a private bucket** (`sell-request-photos`, not public). The
   browser uploads only with short-lived, single-use **signed upload URLs**
   issued by the Edge Function, into a per-request folder.
4. **Only the administrator can read** requests and photos, via RLS policies
   tied to the admin account (Step 5), and short-lived signed download URLs.

## Request flow

1. The browser validates with `validateSellForm` and gets a bot-protection
   token (e.g. Cloudflare Turnstile).
2. `POST /functions/v1/submit-sell-request` sends the JSON `SellRequest`, the
   token and the photo metadata (count, sizes, types). No files are sent yet.
3. The Edge Function:
   - verifies the bot token with the provider's secret key (server-side);
   - rate-limits by IP and phone number (e.g. 5 per hour);
   - **re-runs the same validation**; browser checks are never trusted;
   - inserts the row with status `pending_photos`;
   - returns one signed upload URL per photo (max 12, ≤ 10 MB each, image MIME
     types only).
4. The browser uploads each photo to its signed URL.
5. The browser calls `finalise` and the function marks the request `new`, then
   optionally notifies the dealership (e.g. by email). Requests left in
   `pending_photos` are cleaned up by a scheduled job.

## Data and retention

- Table `sell_requests`: the `SellRequest` fields plus `id`, `created_at`,
  `status`, `photo_paths text[]`. No IP addresses are stored beyond the
  rate-limit window.
- Retention: delete unsuccessful requests and their photos after an agreed
  period (to be confirmed with the dealership, e.g. 90 days).

## Before switching on

- [ ] Update the **Privacy Policy** (`src/pages/legal/PrivacyPolicyPage.tsx`):
      data now stored by us in Supabase (state the region), photos uploaded, the
      retention period, and the bot-protection provider.
- [ ] Confirm ODPC registration status and the contact email for privacy
      requests.
- [ ] Set `submissionMode` to `'server'` and implement the `server` branch of
      `submitSellRequest`.
- [ ] Test RLS with the anon key: direct `insert`/`select` on `sell_requests`
      and direct access to the bucket must all be **denied**.
