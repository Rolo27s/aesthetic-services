# Project Structure

- Project type: fullstack web application delivered as a React/Vite frontend and Supabase backend.
- Functional domains: public site, service catalog, booking, administration, availability, payments and notifications.
- Recommended source structure:
  - `src/app`: root providers, router and application shell.
  - `src/pages`: externally triggerable public and admin routes.
  - `src/features/booking`: booking workflow and atomic availability checks.
  - `src/features/catalog`: service and professional presentation.
  - `src/features/admin`: protected administration units.
  - `src/features/payments`: Stripe Checkout integration.
  - `src/features/notifications`: email templates and lifecycle dispatch.
  - `src/components`: reusable responsive UI components.
  - `src/lib`: Supabase client, validation and configuration helpers.
  - `src/types`: domain types.
  - `supabase/migrations`: database schema and RLS policies.
  - `supabase/functions`: secure operations that require backend authority.
- The frontend is independently deployable to Cloudflare Pages.
- Supabase owns PostgreSQL, authentication, RLS and secure server-side operations.
