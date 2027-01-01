-- Fix recursive RLS evaluation on admin_profiles.
-- Previous policies referenced admin_profiles from within admin_profiles policies.

drop policy if exists "admin_profiles_select_self_or_admin" on public.admin_profiles;
drop policy if exists "admin_profiles_admin_insert" on public.admin_profiles;
drop policy if exists "admin_profiles_admin_update" on public.admin_profiles;
drop policy if exists "admin_profiles_admin_delete" on public.admin_profiles;

create policy "admin_profiles_select_own"
on public.admin_profiles
for select
to authenticated
using ((select auth.uid()) = id);

create policy "admin_profiles_insert_own"
on public.admin_profiles
for insert
to authenticated
with check ((select auth.uid()) = id);

create policy "admin_profiles_update_own"
on public.admin_profiles
for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy "admin_profiles_delete_own"
on public.admin_profiles
for delete
to authenticated
using ((select auth.uid()) = id);
