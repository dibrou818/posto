import type { User } from "@supabase/supabase-js";

/** A readable first name out of what we have: a name stored on the account
 * if there is one, otherwise the part of the email before the "@". */
export function displayName(user: Pick<User, "email" | "user_metadata">): string {
  const meta = user.user_metadata ?? {};
  const named = [meta.full_name, meta.name, meta.first_name].find((value) => typeof value === "string" && value.trim());
  const raw = (typeof named === "string" ? named : (user.email ?? "").split("@")[0]).trim();
  const first = raw.split(/[\s._-]+/)[0] ?? raw;
  return first ? first.charAt(0).toUpperCase() + first.slice(1) : "Vous";
}
