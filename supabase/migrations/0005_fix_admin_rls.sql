-- Fix infinite recursion in admin RLS policies
-- The admin policies on submissions/profiles both query profiles,
-- which triggers the profiles RLS policy, causing infinite recursion.
-- Solution: SECURITY DEFINER function bypasses RLS for the admin check.

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- Recreate admin policies using is_admin()
DROP POLICY IF EXISTS "admins_read_all_submissions" ON submissions;
CREATE POLICY "admins_read_all_submissions" ON submissions
  FOR SELECT TO authenticated
  USING (is_admin());

DROP POLICY IF EXISTS "admins_update_all_submissions" ON submissions;
CREATE POLICY "admins_update_all_submissions" ON submissions
  FOR UPDATE TO authenticated
  USING (is_admin());

DROP POLICY IF EXISTS "admins_read_all_profiles" ON profiles;
CREATE POLICY "admins_read_all_profiles" ON profiles
  FOR SELECT TO authenticated
  USING (is_admin());
