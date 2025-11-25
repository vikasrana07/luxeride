"use client";
import { createClient } from "@/lib/supabase/client";

export async function authFetch(url: string, options: RequestInit = {}) {
  const supabase = createClient();
  const { data } = await supabase.auth.getSession();

  const accessToken = data.session?.access_token;
    console.log('authFetch accessToken:', accessToken);

  if (!accessToken) {
    throw new Error("No access token found. User might not be authenticated.");
  }
  const headers = {
    ...(options.headers || {}),
    Authorization: `Bearer ${accessToken}`,
    "Content-Type": "application/json",
  };

  return fetch(url, {
    ...options,
    headers,
  });
}
