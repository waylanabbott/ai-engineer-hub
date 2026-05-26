-- Allow admins to update profiles (for changing engineer level)
DROP POLICY IF EXISTS "admins_update_all_profiles" ON profiles;
CREATE POLICY "admins_update_all_profiles" ON profiles
  FOR UPDATE TO authenticated
  USING (is_admin());

-- Set Waylan to Jr. AI Eng I (level 3) — grandfathered into the program
UPDATE profiles SET current_level = 3
WHERE email = 'waylan@getdavid.ai';
