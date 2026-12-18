"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "./auth";
import { database } from "./db";
import { prepareDraft, embed } from "./intelligence";

export async function saveRules(form: FormData) {
  await requireAdmin();
  const updates = Object.fromEntries(
    ["messages", "searches", "words", "session_minutes", "retention_months"].map((k) => [
      k,
      Number(form.get(k)),
    ]),
  );
  const { error } = await database()
    .from("assistant_settings")
    .update({
      ...updates,
      budget_cents: Math.round(Number(form.get("budget")) * 100),
      rules: String(form.get("rules")).slice(0, 2000),
    })
    .eq("id", 1);
  redirect("/admin/ai-settings?status=" + (error ? "invalid" : "saved"));
}

export async function draft(form: FormData) {
  await requireAdmin();
  const id = z.uuid().parse(form.get("id"));
  const status = (await prepareDraft(id)) ? "saved" : "failed";
  redirect("/admin/requests/" + id + "?status=" + status);
}

async function extract(file: File) {
  if (file.size > 800000 || !file.size) throw Error();
  const buffer = Buffer.from(await file.arrayBuffer());
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf")) {
    const { PDFParse } = await import("pdf-parse");
    const pdf = new PDFParse({ data: new Uint8Array(buffer) });
    try {
      const info = await pdf.getInfo();
      if (info.total > 50) throw Error();
      return (await pdf.getText()).text;
    } finally {
      await pdf.destroy();
    }
  }
  if (name.endsWith(".docx")) {
    const mammoth = await import("mammoth");
    return (await mammoth.extractRawText({ buffer })).value;
  }
  if (!/\.(md|txt)$/.test(name)) throw Error();
  return buffer.toString("utf8");
}

export async function library(form: FormData) {
  const user = await requireAdmin();
  const db = database();
  const docs = db.from("assistant_documents");
  const action = form.get("action");
  let status = "failed";
  try {
    if (action === "upload") {
      const file = form.get("file");
      const content = (
        file instanceof File && file.size ? await extract(file) : String(form.get("content") ?? "")
      ).trim();
      const title = z.string().trim().min(1).max(160).parse(form.get("title"));
      if (content.length < 10 || content.length > 30000 || content.includes("\0")) throw Error();
      await docs.insert({ title, content }).throwOnError();
    } else {
      const id = z.uuid().parse(form.get("id"));
      if (action === "remove") await docs.delete().eq("id", id).throwOnError();
      if (action === "approve") {
        const { data } = await docs
          .select("content")
          .eq("id", id)
          .is("approved_at", null)
          .single()
          .throwOnError();
        const passages = String(data.content).match(/[\s\S]{1,1400}/gu) ?? [];
        const embeddings = await embed(passages);
        await db
          .from("assistant_chunks")
          .upsert(
            passages.map((passage, position) => ({
              document_id: id,
              position,
              passage,
              embedding: JSON.stringify(embeddings[position].embedding),
            })),
          )
          .throwOnError();
        await docs
          .update({ approved_at: new Date().toISOString(), approved_by: user })
          .eq("id", id)
          .throwOnError();
      }
    }
    status = "saved";
  } catch {
    /* Rejected files and failed indexing stay unpublished. */
  }
  redirect("/admin/documents?status=" + status);
}
