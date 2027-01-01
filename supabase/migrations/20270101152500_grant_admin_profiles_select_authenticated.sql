-- Required for RLS policy checks that verify admin membership through admin_profiles.
-- Keep table protected with RLS; grant only SELECT to authenticated.

grant select on public.admin_profiles to authenticated;
