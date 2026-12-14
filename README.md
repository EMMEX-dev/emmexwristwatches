# Emmex Luxury Wristwatches

Production-oriented Next.js 16 e-commerce application for Emmex, with Supabase authentication/database/storage, Paystack payments, customer accounts, admin management, and order tracking.

## Technology

- Next.js App Router and TypeScript
- Tailwind CSS
- Supabase PostgreSQL, Auth, Storage, Realtime, and RLS
- Paystack API
- Lucide React
- Vercel

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local`.
3. Configure the variables described below.
4. Apply the Supabase migrations in order:
   - `supabase/migrations/202612140001_stage4_stage6.sql`
   - `supabase/migrations/202612140002_table_grants.sql`
   - `supabase/migrations/202612140003_admin_bootstrap.sql`
   - `supabase/migrations/202612140004_secure_order_creation.sql`
5. Start the application:

   ```bash
   npm run dev
   ```

## Supabase setup

1. Create a Supabase project.
2. In Authentication, enable email/password authentication.
3. Configure email confirmation and the site URL.
4. Add `http://localhost:3000/auth/callback` for local development to the allowed redirect URLs.
5. Add the production callback URL when deploying.
6. Run the migrations in order:
   - `supabase/migrations/202612140001_stage4_stage6.sql`
   - `supabase/migrations/202612140002_table_grants.sql`
   - `supabase/migrations/202612140003_admin_bootstrap.sql`
   - `supabase/migrations/202612140004_secure_order_creation.sql`
7. Create a public Storage bucket for product images if uploads are managed externally.

The first migration creates the application tables, RLS policies, payment functions, and Realtime publication. The second grants database privileges required by the app while preserving RLS policies. The third allows the initial admin role to be assigned from the trusted SQL Editor.

## Admin setup

Normal accounts receive the `customer` role. To grant an authorized administrator:

1. Create your account at `/signup` and verify the email.
2. In Supabase **SQL Editor**, first run `supabase/migrations/202612140003_admin_bootstrap.sql`.
3. Then run this query, replacing the email with the one you registered:

   ```sql
   update public.profiles as p
   set role = 'admin'
   from auth.users as u
   where p.id = u.id
     and u.email = 'your-email@example.com';
   ```

4. Sign out and back in, then open `/admin`.

Never use the frontend to grant admin roles. The bootstrap migration permits role changes only from the trusted SQL editor when there is no signed-in user context; ordinary customer sessions cannot promote themselves.

## Paystack setup

1. Obtain Paystack test/live API keys from the Paystack dashboard.
2. Set `PAYSTACK_SECRET_KEY` and `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY`.
3. Set `PAYSTACK_WEBHOOK_SECRET` to a dedicated webhook secret or use the Paystack secret key.
4. Add `https://your-domain/api/payments/webhook` as the webhook URL.
5. Set `NEXT_PUBLIC_SITE_URL` to the deployed site origin.
6. Set `DELIVERY_FEE_KOBO` in integer kobo values.

Payment verification uses the Paystack verification endpoint. Webhook signatures are checked before database updates.

## Environment variables

See `.env.example`. Server-only secrets must never be placed in `NEXT_PUBLIC_*` variables.

## Validation

Run:

```bash
npm run lint
npm run build
```

Before launch, test registration and email verification, login/logout, profile and address updates, catalogue filters, cart persistence, checkout, Paystack test payments, callbacks, webhook delivery, inventory deduction, order privacy, realtime tracking, and admin mutations.

## Notifications

Notification events are stored with `provider_status = 'not_configured'` until an email or WhatsApp provider is configured. The application does not claim providers have delivered messages until integration credentials are added.

## Vercel deployment

1. Import the repository in Vercel.
2. Configure all required environment variables.
3. Set `NEXT_PUBLIC_SITE_URL` to the production domain.
4. Add the production auth callback and Paystack callback URLs.
5. Deploy.
6. Add the custom domain in Vercel and configure the DNS records shown by Vercel.
