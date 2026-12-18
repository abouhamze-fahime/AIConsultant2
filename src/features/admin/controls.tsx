import { database } from "./db";
import { library, saveRules } from "./library";

export async function Controls({ section }: { section: string }) {
  const db = database();
  if (section === "documents") {
    const { data, error } = await db
      .from("assistant_documents")
      .select("id,title,content,approved_at")
      .order("created_at", { ascending: false });
    if (error) return <p>Apply the document migration first.</p>;
    return (
      <>
        <form action={library}>
          <label>
            Document or page title
            <input required name="title" maxLength={160} />
          </label>
          <label>
            Upload a trusted file (up to 800 KB)
            <input type="file" name="file" accept=".docx,.md,.pdf,.txt" />
          </label>
          <label>
            Or paste approved website copy
            <textarea name="content" rows={5} maxLength={30000} />
          </label>
          <p>
            Review extracted text before indexing. Limit 30,000 characters and 50 PDF pages. Approval sends
            text to OpenAI for embedding.
          </p>
          <button className="button" name="action" value="upload">
            Save for review
          </button>
        </form>
        {data.map((doc) => (
          <article key={doc.id}>
            <h3>
              {doc.title} · {doc.approved_at ? "Indexed" : "Draft"}
            </h3>
            <details>
              <summary>Review text</summary>
              <p>{doc.content}</p>
            </details>
            <form action={library}>
              <input name="id" type="hidden" value={doc.id} />
              {!doc.approved_at && (
                <button className="button" name="action" value="approve">
                  Approve and index
                </button>
              )}{" "}
              <button name="action" value="remove">
                Remove document and index
              </button>
            </form>
          </article>
        ))}
      </>
    );
  }
  const { data: s } = await db.from("assistant_settings").select("*").single();
  if (!s) return <p>Apply the assistant settings migration first.</p>;
  const { data: usage } = await db.rpc("ai_spend");
  const fields = [
    ["messages", "Messages per session", 1, 200],
    ["searches", "Searches per session", 0, 10],
    ["words", "Words per answer", 50, 1000],
    ["session_minutes", "Session minutes", 1, 60],
    ["retention_months", "Retention in months after closure or logging", 1, 36],
  ] as const;
  return (
    <form action={saveRules}>
      <p>
        Month to date, including outstanding reservations ·{" "}
        {usage == null ? "Unavailable" : "USD " + (Number(usage) / 100).toFixed(2)}
      </p>
      <p>Model · {process.env.AI_ENABLED === "true" ? process.env.OPENAI_MODEL : "Local answers only"}</p>
      <label>
        Business rules
        <textarea name="rules" maxLength={2000} rows={6} defaultValue={s.rules} />
      </label>
      <label>
        Monthly AI budget in USD
        <input
          type="number"
          step=".01"
          min={0}
          max={1000}
          name="budget"
          required
          defaultValue={s.budget_cents / 100}
        />
      </label>
      {fields.map(([name, label, min, max]) => (
        <label key={name}>
          {label}
          <input type="number" required name={name} min={min} max={max} defaultValue={s[name]} />
        </label>
      ))}
      <button className="button">Save settings</button>
    </form>
  );
}
