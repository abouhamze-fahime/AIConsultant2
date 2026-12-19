import { AnswerSources } from "@/features/admin/answer-sources";
import { Controls } from "@/features/admin/controls";
import { draft } from "@/features/admin/library";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { ready, requireAdmin } from "@/features/admin/auth";
import { manageRequest, approve, login, logout, resolveGap } from "@/features/admin/actions";
import { database } from "@/features/admin/db";
import { Editor } from "@/features/admin/editor";
import "./admin.css";

const sections = {
  "": "Overview",
  emails: "Emails",
  "ai-settings": "AI settings",
  documents: "Documents",
  requests: "Requests",
  reviews: "AI reviews",
  bookings: "Bookings",
  "knowledge-gaps": "Knowledge gaps",
  business: "Business",
  services: "Services",
  pricing: "Pricing",
  faq: "FAQs",
  "ai-usage": "AI usage",
  "answer-sources": "Answer sources",
  passages: "Document passages",
  notifications: "Notification jobs",
  "rate-limits": "Rate limits",
};
const messages = {
  failed: "Unable to complete that action. Check your details and configuration.",
  invalid: "Nothing published. Check required fields, unique IDs and chat topics, scheduling URL, working hours and currency.",
  conflict: "Nothing published. Reload and check for other edits or database errors.",
  saved: "Changes saved.",
  approved: "Reply approved and saved. No email was sent.",
};
const unavailable = <p role="alert">Data unavailable. Check your Supabase connection and admin migration.</p>;
const date = (value: string) => new Date(value).toLocaleString("en-CA", { timeZone: "America/Vancouver" });

async function Records({ section, id, page }: { section: string; id?: string; page: number }) {
  const db = database();
  if (id) {
    if (!z.uuid().safeParse(id).success) notFound();
    const { data: item, error } = await db
      .from("consultation_requests")
      .select(
        "id,name,email,business_name,team_size,website,main_challenge,consent_at,context,closed_at,created_at,expert_reviews(ai_draft,approved_reply,approved_at)",
      )
      .eq("id", id)
      .maybeSingle();
    if (error) return unavailable;
    if (!item) notFound();
    const review = Array.isArray(item.expert_reviews) ? item.expert_reviews[0] : item.expert_reviews;
    return (
      <>
        <Link href="/admin/requests">← All requests</Link>
        <article>
          <h2>{item.name}</h2>
          <p>
            {item.email} · {date(item.created_at)} Vancouver
          </p>
          <p>
            {item.business_name} · {item.team_size} employees · {item.website}
          </p>
          <h3>Original request</h3>
          <p>{item.main_challenge}</p>
          {["tools", "goal", "budget", "timeline", "language"].map(
            (key) =>
              item.context?.[key] && (
                <p key={key}>
                  {key} · {item.context[key]}
                </p>
              ),
          )}
          <h3>AI draft</h3>
          <p>{review?.ai_draft || "No draft supplied."}</p>
        </article>
        {item.closed_at ? (
          <p>Closed {date(item.closed_at)}</p>
        ) : (
          <>
            {item.consent_at && !review?.approved_at && (
              <form action={draft}>
                <input type="hidden" name="id" value={id} />
                <button className="button">Prepare private AI assessment</button>
              </form>
            )}
            <form action={approve}>
              <input type="hidden" name="id" value={id} />
              <label>
                Expert reply
                <textarea
                  name="reply"
                  rows={9}
                  required
                  maxLength={10000}
                  defaultValue={review?.approved_reply ?? review?.ai_draft}
                />
              </label>
              {review?.approved_at && <p>Last approved {date(review.approved_at)} Vancouver</p>}
              <button className="button">Approve and save reply</button>
            </form>
            {review?.approved_reply && (
              <form action={manageRequest}>
                <input type="hidden" name="id" value={id} />
                <input type="hidden" name="approved" value={review.approved_reply} />
                <article>
                  <h3>Approved copy</h3>
                  <p>{review.approved_reply}</p>
                  <button className="button">Queue this copy for email</button>
                </article>
              </form>
            )}
            <form action={manageRequest}>
              <input type="hidden" name="id" value={id} />
              <button name="action" value="close">
                Close request
              </button>
            </form>
          </>
        )}
      </>
    );
  }
  if (section === "emails") {
    const { data, error } = await db
      .from("mail_outbox")
      .select("id,request_id,kind,state,created_at,attempts")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) return unavailable;
    return (
      <>
        <p>
          Latest 100 messages. Accepted means the provider accepted the message. Reconcile uncertain sends
          before retrying.
        </p>
        {data.map((m) => (
          <article key={m.id}>
            <Link href={"/admin/requests/" + m.request_id}>
              {date(m.created_at)} · {m.kind}
            </Link>{" "}
            · {m.state} · {m.attempts} attempts
          </article>
        ))}
      </>
    );
  }
  if (!section) {
    const tables = {
      requests: "consultation_requests",
      reviews: "expert_reviews",
      bookings: "bookings",
      "knowledge-gaps": "knowledge_gaps",
    } as const;
    return (
      <div className="metrics">
        {await Promise.all(
          Object.entries(tables).map(async ([key, table]) => {
            const { count } = await db.from(table).select("*", { count: "exact", head: true });
            return (
              <Link key={key} href={"/admin/" + key}>
                {sections[key as keyof typeof tables]}
                <strong>{count ?? "Unavailable"}</strong>
              </Link>
            );
          }),
        )}
      </div>
    );
  }
  const activity = {
    "ai-usage": {
      description: "Estimated costs in USD cents. An outstanding reservation counts toward the monthly limit.",
      query: db.from("assistant_usage").select("id,kind,created_at,reserved,charged")
        .order("created_at", { ascending: false }).order("id"),
    },
    passages: {
      description: "Indexed text grouped by document. Only approved documents are eligible for search.",
      query: db.from("assistant_chunks").select("document_id,position,passage,assistant_documents(title,approved_at)")
        .order("document_id").order("position"),
    },
    notifications: {
      description: "Staff notification jobs. See Emails for outgoing messages and delivery status.",
      query: db.from("notification_jobs").select("id,request_id,state,attempt_count,max_attempts,created_at,last_error_category")
        .order("created_at", { ascending: false }).order("id"),
    },
    "rate-limits": {
      description: "Request counts per anonymous bucket and time window. Expired entries may remain until cleanup.",
      query: db.from("rate_limit_buckets").select("window_start,count,expires_at")
        .order("window_start", { ascending: false }).order("bucket_key"),
    },
  };
  const view = Object.hasOwn(activity, section) ? activity[section as keyof typeof activity] : undefined;
  const query = view?.query ??
    (section === "bookings"
      ? db
          .from("bookings")
          .select("id,starts_at,ends_at,status,request_id")
          .order("starts_at", { ascending: false })
      : section === "knowledge-gaps"
        ? db
            .from("knowledge_gaps")
            .select("id,anonymized_question,occurrence_count")
            .eq("resolved", false)
            .order("last_seen_at", { ascending: false })
        : db
            .from("consultation_requests")
            .select(
              section === "reviews"
                ? "id,name,business_name,created_at,expert_reviews!inner(approved_at)"
                : "id,name,business_name,created_at,expert_reviews(approved_at)",
            )
            .order("created_at", { ascending: false }));
  const { data, error } = await query.range(page * 25, page * 25 + 25);
  if (error) return unavailable;
  const href = "/admin/" + section + "?page=";
  return (
    <>
      {view && <p>{view.description} Read only. Times shown in Vancouver time.</p>}
      {!data.length && <p>No records to display.</p>}
      {data.slice(0, 25).map((row, index) => {
        if ("reserved" in row)
          return (
            <article key={row.id}>
              <strong>{row.kind}</strong> · {date(row.created_at)}
              <p>Reserved {row.reserved}¢ · {row.charged == null ? "Outstanding" : "Estimated charge " + row.charged + "¢"}</p>
            </article>
          );
        if ("passage" in row) {
          const doc = Array.isArray(row.assistant_documents) ? row.assistant_documents[0] : row.assistant_documents;
          return (
            <article key={row.document_id + ":" + row.position}>
              <details>
                <summary>{doc?.title ?? "Untitled"} · Passage {row.position + 1} · {doc?.approved_at ? "Approved" : "Unapproved"}</summary>
                <p>{row.passage}</p>
              </details>
            </article>
          );
        }
        if ("attempt_count" in row)
          return (
            <article key={row.id}>
              <Link href={"/admin/requests/" + row.request_id}>Request · {date(row.created_at)}</Link>
              <p>{row.state} · {row.attempt_count} of {row.max_attempts} attempts</p>
              {row.last_error_category && <p>Last error · {row.last_error_category}</p>}
            </article>
          );
        if ("window_start" in row)
          return (
            <article key={index}>
              <strong>Request count · {row.count}</strong>
              <p>{date(row.window_start)} – {date(row.expires_at)}</p>
            </article>
          );
        if ("starts_at" in row)
          return (
            <article key={row.id}>
              {date(row.starts_at)} – {date(row.ends_at)} Vancouver · {row.status}
              {row.request_id && <Link href={"/admin/requests/" + row.request_id}> View request</Link>}
            </article>
          );
        if ("anonymized_question" in row)
          return (
            <article key={row.id}>
              <p>
                {row.anonymized_question} · {row.occurrence_count} occurrences
              </p>
              <form action={resolveGap}>
                <input type="hidden" name="id" value={row.id} />
                <button className="button">Mark resolved</button>
              </form>
            </article>
          );
        const review = Array.isArray(row.expert_reviews) ? row.expert_reviews[0] : row.expert_reviews;
        return (
          <article key={row.id}>
            <Link href={"/admin/requests/" + row.id}>
              {row.name} · {row.business_name}
            </Link>
            <p>
              {date(row.created_at)} Vancouver ·{" "}
              {review?.approved_at ? "Approved" : review ? "Awaiting review" : "New"}
            </p>
          </article>
        );
      })}
      {page > 0 && <Link href={href + (page - 1)}>Previous </Link>}
      {data.length > 25 && <Link href={href + (page + 1)}>Next</Link>}
    </>
  );
}

export default async function Admin({
  params,
  searchParams,
}: {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  const [section = "", id, extra] = (await params).path ?? [];
  const { status = "", page } = await searchParams;
  const message = Object.hasOwn(messages, status) && (
    <p role="status">{messages[status as keyof typeof messages]}</p>
  );
  if (section === "login" && !id)
    return (
      <section className="desk login">
        <h1>Administrator sign in</h1>
        {message}
        {ready() ? (
          <form action={login}>
            <label>
              Email
              <input name="email" type="email" required autoComplete="username" />
            </label>
            <label>
              Password
              <input name="password" type="password" required autoComplete="current-password" />
            </label>
            <button className="button">Sign in</button>
          </form>
        ) : (
          <p>Administrator sign-in is not configured. See the website README for setup.</p>
        )}
      </section>
    );
  await requireAdmin();
  if (!Object.hasOwn(sections, section) || extra || (id && section !== "requests")) notFound();
  return (
    <section className="desk">
      <header>
        <strong>Consultant workspace</strong>
        <form action={logout}>
          <button>Sign out</button>
        </form>
      </header>
      <nav>
        {Object.entries(sections).map(([key, title]) => (
          <Link
            key={key}
            href={key ? "/admin/" + key : "/admin"}
            aria-current={section === key ? "page" : undefined}
          >
            {title}
          </Link>
        ))}
      </nav>
      <h1>{sections[section as keyof typeof sections]}</h1>
      {message}
      {section === "answer-sources" ? <AnswerSources /> : ["business", "services", "pricing", "faq"].includes(section) ? (
        <Editor section={section} />
      ) : ["documents", "ai-settings"].includes(section) ? (
        <Controls section={section} />
      ) : (
        <Records section={section} id={id} page={Math.max(0, Math.floor(Number(page) || 0))} />
      )}
    </section>
  );
}
