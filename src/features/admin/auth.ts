import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { database } from "./db";
import { getConsultationConfig } from "@/features/consultation/server/supabase";

export const cookieName = "consultant-admin";
export function allowed(id: string) {
  return !!id && process.env.ADMIN_USER_IDS?.split(",").some(value => value.trim() === id);
}
export function ready() {
  return !!(process.env.ADMIN_USER_IDS?.trim() && getConsultationConfig());
}
export async function requireAdmin() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token || !ready()) redirect("/admin/login");
  const { data: { user } } = await database().auth.getUser(token);
  if (!user || !allowed(user.id)) redirect("/admin/login");
  return user.id;
}
