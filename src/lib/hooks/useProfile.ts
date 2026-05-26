"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Profile = {
  id: string;
  email: string;
  display_name: string | null;
  role: string;
  has_admin_access: boolean;
};

export function useProfile() {
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      supabase
        .from("profiles")
        .select("id, email, display_name, role")
        .eq("id", user.id)
        .single()
        .then(({ data }) => {
          if (data) {
          const d = data as Omit<Profile, "has_admin_access">;
          setProfile({
            ...d,
            has_admin_access:
              d.role === "admin" || d.email.endsWith("@getdavid.ai"),
          });
        }
        });
    });
  }, []);

  return profile;
}
