-- Align is_admin() with page-level check: allow role='admin' OR @getdavid.ai email
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
      AND (role = 'admin' OR email LIKE '%@getdavid.ai')
  );
$$;
