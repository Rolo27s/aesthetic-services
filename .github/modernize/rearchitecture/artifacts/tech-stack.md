# Tech Stack

- Language: TypeScript.
- Frontend: React and Vite.
- Backend: Supabase PostgreSQL, Auth and server-side functions.
- Hosting: Cloudflare Pages.
- Payments: Stripe Checkout and webhooks.
- Email: Resend.
- Source control: GitHub.
- PWA: Web App Manifest and service worker.
- Existing project state: no application source or build manifest was present in the workspace.
- Runtime requirements:
  - Use a supported Node.js LTS release.
  - Deploy the frontend as static assets in `dist`.
  - Store public configuration in `VITE_*` variables.
  - Store Stripe secret keys and provider credentials only in backend secrets.
- Provider limitations documented by the source README must be rechecked before production:
  - Supabase plan and pause behavior.
  - Supabase backup behavior.
  - Provider usage limits and availability.
