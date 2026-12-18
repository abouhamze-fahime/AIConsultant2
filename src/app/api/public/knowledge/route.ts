import { published, publicData } from "@/content/published";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return Response.json(publicData(await published()), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Knowledge unavailable" }, { status: 503 });
  }
}
