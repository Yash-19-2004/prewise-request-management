
import { createSupabaseServerClient } from "./supabase/server";
import { supabase } from "./supabase";

export type AppRole = "Creator" | "Reviewer";

export async function getAuthenticatedUserWithRole() {
  const authClient = await createSupabaseServerClient();

  const {
    data: { user },
    error,
  } = await authClient.auth.getUser();

  if (error || !user || !user.email) {
    return null;
  }

  const { data: roleRecord, error: roleError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .single();

  if (roleError || !roleRecord) {
    return null;
  }

  if (
    roleRecord.role !== "Creator" &&
    roleRecord.role !== "Reviewer"
  ) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    role: roleRecord.role as AppRole,
  };
}
