-- Add admin role support and review tracking

-- Add role to profiles (engineer = default, admin = manager)
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'engineer';

-- Add review tracking to submissions
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS reviewed_by uuid REFERENCES profiles(id);
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS review_notes text;

-- Rename reviewer_notes to review_notes if old column exists
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='submissions' AND column_name='reviewer_notes') THEN
    ALTER TABLE submissions RENAME COLUMN reviewer_notes TO review_notes;
  END IF;
EXCEPTION WHEN duplicate_column THEN
  NULL;
END $$;

-- Create indexes for admin queries
CREATE INDEX IF NOT EXISTS idx_submissions_status ON submissions(status);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);

-- RLS: admins can read all submissions
DROP POLICY IF EXISTS "admins_read_all_submissions" ON submissions;
CREATE POLICY "admins_read_all_submissions" ON submissions
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- RLS: admins can update all submissions (for approve/reject)
DROP POLICY IF EXISTS "admins_update_all_submissions" ON submissions;
CREATE POLICY "admins_update_all_submissions" ON submissions
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- RLS: admins can read all profiles
DROP POLICY IF EXISTS "admins_read_all_profiles" ON profiles;
CREATE POLICY "admins_read_all_profiles" ON profiles
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );
