# Architecture Index

## Implementation Guide

**This index is not the full contract. Do not implement from this file alone; follow the artifact paths below.**

The README at `/README.md` is the source of truth. These artifacts define implementation boundaries and preserve behavior.

## Global artifacts

- `unit_graph.yaml`: read first; find the assigned unit, entry points, dependencies and shared refs.
- `migration_boundary.yaml`: use `must_rewrite` and `copy_as_is` as the implementation scope.
- `wire_contracts.yaml`: filter by `unit == <assigned-unit>` or `unit == global`.
- `shared_modules.yaml`: filter by `used_by_units` containing the assigned unit.
- `cross_unit_state.yaml`: filter by `writer.unit` or `reader.unit`.
- `seams.yaml`: filter by `cut_between.migrated_side` or `cut_between.frozen_side`.
- `project-structure.md`, `tech-stack.md`, `data-model.md`: global implementation context.

### Unit: public-site
- external trigger: page `/`
- must read: `units/public-site/behavior.yaml`, `units/public-site/bindings.yaml`, `units/public-site/unit_decomposition.yaml`
- relevant globals: wire contracts for public-site; shared modules `ui-components`, `supabase-client`; cross-unit flow `public-availability-to-booking`
- completion evidence: responsive homepage, public service information and navigation; tests for mobile and desktop.

### Unit: catalog
- external trigger: page `/servicios`
- must read: `units/catalog/behavior.yaml`, `units/catalog/bindings.yaml`, `units/catalog/unit_decomposition.yaml`
- relevant globals: catalog wire contract; shared module `supabase-client`
- completion evidence: service and price data rendered, empty/error/loading states handled.

### Unit: booking-flow
- external trigger: page `/reservar`
- must read: `units/booking-flow/behavior.yaml`, `units/booking-flow/bindings.yaml`, `units/booking-flow/unit_decomposition.yaml`
- relevant globals: booking and availability contracts; shared `availability-store`, `supabase-client`, `domain-types`
- completion evidence: conflict-safe booking, no mandatory customer account, simultaneous reservations tested.

### Unit: admin-auth
- external trigger: routes `/login`, protected `/admin/*`
- must read: `units/admin-auth/behavior.yaml`, `units/admin-auth/bindings.yaml`, `units/admin-auth/unit_decomposition.yaml`
- relevant globals: auth wire contract; shared `auth-session`; RLS requirements
- completion evidence: unauthorized users blocked and all protected routes recover session safely.

### Unit: reservation-admin
- external trigger: `/admin/reservas`
- must read: `units/reservation-admin/behavior.yaml`, `units/reservation-admin/bindings.yaml`, `units/reservation-admin/unit_decomposition.yaml`
- relevant globals: appointments contract; shared `auth-session`, `domain-types`, `supabase-client`
- completion evidence: daily/weekly/monthly views and create/change/cancel operations verified.

### Unit: service-admin
- external trigger: `/admin/servicios`
- must read: `units/service-admin/behavior.yaml`, `units/service-admin/bindings.yaml`, `units/service-admin/unit_decomposition.yaml`
- relevant globals: service contract; shared `auth-session`, `domain-types`, `supabase-client`
- completion evidence: authorized service CRUD and price updates verified.

### Unit: staff-availability
- external trigger: `/admin/profesionales` and `/admin/disponibilidad`
- must read: `units/staff-availability/behavior.yaml`, `units/staff-availability/bindings.yaml`, `units/staff-availability/unit_decomposition.yaml`
- relevant globals: staff/availability contracts; shared `auth-session`, `availability-store`, `supabase-client`
- completion evidence: staff and blocked-period changes prevent invalid reservations.

### Unit: payments
- external trigger: Stripe Checkout session and Stripe webhook
- must read: `units/payments/behavior.yaml`, `units/payments/bindings.yaml`, `units/payments/unit_decomposition.yaml`
- relevant globals: Stripe contracts; `payments` seam; shared `supabase-client`
- completion evidence: checkout, successful payment, webhook and failure/cancellation states verified.

### Unit: notifications
- external trigger: appointment lifecycle jobs/handlers
- must read: `units/notifications/behavior.yaml`, `units/notifications/bindings.yaml`, `units/notifications/unit_decomposition.yaml`
- relevant globals: Resend contract; notification seam; shared `domain-types`
- completion evidence: confirmation, cancellation and reminder emails verified in test mode.
