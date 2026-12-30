# Data Model

## Entities

- `users`: Supabase authentication-backed administrators.
- `customers`: customer name, phone and email used for reservations.
- `services`: public service name and price.
- `staff`: professionals available for appointments.
- `availability`: time windows and recurring or date-specific availability.
- `appointments`: selected service, professional, customer, start/end time and status.
- `payments`: Stripe session/payment identifiers, amount and payment state.

## Relationships

- Each appointment belongs to one customer and one service.
- An appointment may belong to one staff member.
- Availability belongs to staff and/or a date/time window.
- Payments belong to the associated appointment.
- A customer can have multiple appointments.

## Key Rules

- Reservation creation must validate service, availability and staff atomically.
- The backend must reject overlapping appointments.
- Public reads must expose only public service and availability data.
- RLS must restrict administrative operations to authenticated administrators.
- Customer identity is not required for booking.
