# Activate the assistant

The website owns Supabase, OpenAI billing and Resend. The separate Node agent owns discovery, channel routing and temporary sessions. Changes are local until deployed. Do not put credentials in the chat, source files or public environment variables.

## 1. Upgrade the database before using the new admin pages

Run [the read-only inventory](scripts/check-assistant.sql) in Supabase SQL Editor first. Manual SQL may leave history unrecorded. Skip phases with an empty missing_objects list. If only some objects are missing or a recorded migration has missing objects, investigate before applying SQL. This checks names and enabled triggers only. Repeat after upgrading.

Back up the intended project. Apply only missing SQL files in Supabase SQL Editor in this order. A fresh project needs all earlier consultation and admin migrations first.

1. [Intake](supabase/migrations/20261212000200_intake.sql) adds consent and request details and reuses the existing transaction.
2. [Delivery](supabase/migrations/20261212000300_delivery.sql) queues receipts and staff alerts for new requests only. Leave delivery disabled while testing.
3. [Assistant](supabase/migrations/20261212000400_assistant.sql) creates settings, usage reservations and cleanup.
4. [Documents](supabase/migrations/20261212000500_documents.sql) enables vector in extensions and creates restricted document tables.
5. [Spending](supabase/migrations/20261212000600_spend.sql) reports monthly estimated charges and outstanding reservations.

Use Node 24, run npm ci in AIConsultant2, and keep the existing .env.local. Add new entries from .env.example, starting with ASSISTANT_SETTINGS=true. Maintain SITE_KNOWLEDGE_DB=true and leave external switches off. Restart npm run dev. Use the exact SITE_URL. The sibling agent starts automatically when CHAT_AGENT_URL is blank.

Try Request expert review in the widget. Edit the visitor text before confirming. The form goes directly to the website. Contact fields bypass the model. Confirm one entry in /admin/requests and two pending records in /admin/emails. Ordinary chat messages are not saved as consultation requests. The browser prefill is an editable excerpt of visitor turns, not an AI summary. Do not use genuine customer addresses for tests.

## 2. OpenAI and sources

Set OPENAI_API_KEY and OPENAI_MODEL for a model supporting Responses and web search. Set conservative input and output USD prices per million tokens from your account's pricing. Set EMBED_USD_PER_M for text-embedding-3-small, and SEARCH_MAX_CENTS for the maximum additional search charge per call. Missing settings disable corresponding calls. Use provider spending controls as a second safeguard. The USD 30 internal monthly limit uses estimated ceilings and rounds up each request to a cent. Actual invoices may differ. Errors retain reservations through month-end.

Enable AI_ENABLED after reviewing data processing and notice wording. Restart. Use /admin/ai-settings to edit rules, limits and retention. New confirmed chat requests attempt an English private draft after the save. Staff can retry from the request page. The draft must be reviewed and approved separately. Never paste secrets into business rules.

In /admin/documents upload trusted text PDFs, DOCX, Markdown or plain text, or paste public page text. Check the extraction before approving. Text only, no OCR or automatic site crawling. Enable DOCUMENT_SEARCH to retrieve approved passages. Remove outdated entries before replacing them. Each indexing or retrieval call can incur costs.

WEB_SEARCH enables cited external tool research for recognized English queries. Search receives a fixed topic assembled from known product names. See [web search](https://developers.openai.com/api/docs/guides/tools-web-search/). OpenAI generation can still receive redacted chat context. Check cited links and multilingual output before launch. Model instructions and filters cannot guarantee factual accuracy.

## 3. Delivery and cleanup

Configure RESEND_API_KEY, a verified MAIL_FROM and STAFF_EMAIL. Inspect the entire mail_outbox before enabling delivery, including test entries. Each worker run can deliver 20 pending messages. Do not run any older notification sender in parallel. Enable MAIL_ENABLED only in a controlled environment and schedule the following every minute from AIConsultant2.

```sh
node --env-file=.env.local scripts/mail-worker.mjs
```

Approval saves the reviewed reply. Queue this copy for email freezes one outgoing reply per request. Include an approved booking link in the reviewed text if appropriate. Further edits do not replace queued mail. Provider acceptance does not prove inbox delivery. Check failed and uncertain records against Resend before manual recovery. See [Resend idempotency](https://resend.com/docs/dashboard/emails/idempotency-keys).

After reviewing backup and deletion requirements, schedule SELECT public.cleanup_assistant() daily in Supabase Cron. This deletes expired closed requests with dependent records, old outgoing email records, usage and gaps. The default is 12 months. Staff must close completed requests. The schedule is not installed by migrations. Review platform backups separately.

## 4. Production and Telegram

Set a shared random CHAT_AGENT_SECRET of at least 32 characters on both servers and use CHAT_AGENT_URL=http://127.0.0.1:4100 on the same host. Set WEBSITE_URL on the agent to the deployed origin. Keep internal routes private and enforce reverse proxy request size and rate limits. Use HTTPS for the public site. Start the website and agent separately. See ../chatbot-backend/.env.example.

```sh
cd chatbot-backend
node --env-file=.env src/server.mjs
# Separate process after configuring TELEGRAM_TOKEN and TELEGRAM_ENABLED=true
node --env-file=.env src/telegram.mjs
```

The optional poller uses [Telegram getUpdates](https://core.telegram.org/bots/api#getupdates). Use a dedicated test bot first. Only private text is handled. Telegram consultation links go to the website form. No contacts or chat history are copied across channels.

## 5. Verification

Run npm test, npm run lint, npm run typecheck and npm run build -- --webpack. Then run node scripts/admin-smoke.mjs and node scripts/chat-smoke.mjs with the sibling project present. Run node --test ../chatbot-backend/src/agent.test.mjs. Use scripts/verify-assistant.sql only in a disposable, empty database after all migrations. Never run this fixture against real customer data.

Before public deployment check a real test email, a paid model response with a citation, retrieval after document removal, a Telegram turn, Supabase permissions, provider costs and retention schedules. To pause external operations stop the mail worker and Telegram poller, disable AI_ENABLED, WEB_SEARCH and DOCUMENT_SEARCH and restart. Keep the form and existing SQL data in place.
