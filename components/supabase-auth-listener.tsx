"use client";
import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

export function SupabaseAuthListener() {
  const supabase = createClient();

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange(async (event, session) => {
      try {
        await fetch("/auth/refresh", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ event, session }),
        });
      } catch (e) {
        console.error("Failed to refresh server session", e);
      }
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  return null;
}
