"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { published, schema, validBooking } from "@/content/published";
import { allowed, cookieName, ready, requireAdmin } from "./auth";
import { database } from "./db";

export async function login(form: FormData) {
  if (!ready()) redirect("/admin/login?status=failed");
  const { data } = await database().auth.signInWithPassword({
    email: String(form.get("email")).trim(), password: String(form.get("password")),
  });
  if (!data.session || !allowed(data.session.user.id)) redirect("/admin/login?status=failed");
  (await cookies()).set(cookieName, data.session.access_token, {
    httpOnly: true, secure: process.env.SITE_ENV === "production", sameSite: "strict",
    path: "/admin", maxAge: Math.min(3600, data.session.expires_in),
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).set(cookieName, "", { path: "/admin", maxAge: 0 });
  redirect("/admin/login");
}

export async function publish(form: FormData) {
  await requireAdmin();
  if (process.env.SITE_KNOWLEDGE_DB !== "true") redirect("/admin?status=failed");
  const { revision, content } = await published();
  const section = z.enum(["business","services","pricing","faq"]).parse(form.get("section"));
  const path = "/admin/" + section;
  if (Number(form.get("revision")) !== revision) redirect(path + "?status=conflict");
  const value = (key: string) => String(form.get(key) ?? "").trim() || undefined;
  const next = { ...content } as Record<string, unknown>;
  if (section === "business") {
    next.business = {
      name: value("name"), timezone: content.business.timezone, email: value("email"),
      phone: value("phone"), address: value("address"),
      workingHours: { days: form.getAll("days"), start: value("start"), end: value("end") },
    };
    next.policies = { visits: value("visits"), security: value("security") };
    const url = value("booking");
    if (url && !validBooking(url)) redirect(path + "?status=invalid");
    next.links = { ...content.links, booking: value("booking") };
  } else if (section === "pricing") {
    next.pricing = {
      ...content.pricing, maintenance: value("maintenance"), approximateHourlyRate: value("rate") ? Number(value("rate")) : undefined,
      currency: value("currency")?.toUpperCase(),
    };
  } else {
    const keys = section === "services" ? ["id","title","description","activity","outcome","price","category"] : ["question","answer"];
    next[section] = Array.from({ length: content[section].length + 1 }, (_, i) => i)
      .filter(i => !form.has("remove-" + i))
      .map(i => Object.fromEntries(keys.map(key => [key, value(key + i)])))
      .filter(row => Object.values(row).some(Boolean));
  }
  const parsed = schema.safeParse(next);
  if (!parsed.success) redirect(path + "?status=invalid");
  const table = database().from("site_knowledge");
  const row = { id: 1, revision: revision + 1, content: parsed.data };
  const result = await (revision ? table.update(row).eq("id",1).eq("revision",revision) : table.insert(row)).select("revision");
  if (result.error || !result.data.length) redirect(path + "?status=conflict");
  revalidatePath("/", "layout");
  redirect(path + "?status=saved");
}

export async function approve(form: FormData) {
  const reviewer = await requireAdmin();
  const id = z.uuid().parse(form.get("id"));
  const reply = z.string().trim().min(1).max(10000).parse(form.get("reply"));
  const { error } = await database().from("expert_reviews").upsert({
    request_id: id, reviewer_id: reviewer, approved_reply: reply, approved_at: new Date().toISOString(),
  });
  redirect("/admin/requests/" + id + "?status=" + (error ? "failed" : "approved"));
}

export async function resolveGap(form: FormData) {
  await requireAdmin();
  const { error } = await database().from("knowledge_gaps").update({ resolved: true }).eq("id",z.uuid().parse(form.get("id")));
  redirect("/admin/knowledge-gaps?status=" + (error ? "failed" : "saved"));
}

export async function manageRequest(form:FormData) {
  await requireAdmin();
  const id=z.uuid().parse(form.get("id"));
  const db=database();
  const {error}=form.get("action")==="close" ?
    await db.from("consultation_requests").update({closed_at:new Date().toISOString()}).eq("id",id).is("closed_at",null) :
    await db.rpc("queue_reply",{p_id:id,p_reply:String(form.get("approved"))});
  redirect("/admin/requests/"+id+"?status="+(error?"failed":"saved"));
}
