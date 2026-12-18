-- Run the whole script in SQL Editor. Only temporary copies receive data.
-- Defaults and checks are copied, not triggers or foreign keys.
begin;
set local search_path = pg_temp, public, extensions;
create temp table demo_site_knowledge (like public.site_knowledge including defaults including constraints) on commit drop;
create temp table demo_assistant_settings (like public.assistant_settings including defaults including constraints) on commit drop;
create temp table demo_assistant_documents (like public.assistant_documents including defaults including constraints) on commit drop;
create temp table demo_assistant_chunks (like public.assistant_chunks including defaults including constraints) on commit drop;
create temp table demo_consultation_requests (like public.consultation_requests including defaults including constraints) on commit drop;
create temp table demo_expert_reviews (like public.expert_reviews including defaults including constraints) on commit drop;
create temp table demo_bookings (like public.bookings including defaults including constraints) on commit drop;
create temp table demo_notification_jobs (like public.notification_jobs including defaults including constraints) on commit drop;
create temp table demo_mail_outbox (like public.mail_outbox including defaults including constraints) on commit drop;
create temp table demo_knowledge_gaps (like public.knowledge_gaps including defaults including constraints) on commit drop;
create temp table demo_assistant_usage (like public.assistant_usage including defaults including constraints) on commit drop;
create temp table demo_rate_limit_buckets (like public.rate_limit_buckets including defaults including constraints) on commit drop;

insert into demo_site_knowledge (id,revision,content) values (1,1,$facts$
{
 "business":{"name":"Sample Workflow Studio","timezone":"America/Vancouver",
 "email":"hello@example.invalid","workingHours":{"days":["Monday","Tuesday","Wednesday","Thursday","Friday"],"start":"09:00","end":"17:00"}},
 "services":[{"id":"invoice-review","title":"Invoice workflow review",
 "description":"Identify repeated data entry in accounts payable.",
 "activity":"Trace one invoice from inbox to approval.",
 "outcome":"A workflow map and a proposed pilot."}],
 "pricing":{"initialConsultationFree":true,"note":"We quote implementation after reviewing the workflow."},
 "faq":[{"question":"Can we keep our accounting software?","answer":"We first check whether your current system supports imports or integrations."},
 {"question":"What should I bring to a consultation?","answer":"Bring a list of tools, your monthly invoice volume and a redacted example."}],
 "links":{"consultation":"/consultation#consultation-form","services":"/services","privacy":"/privacy"}
}
$facts$);
insert into demo_assistant_settings (id,rules,budget_cents,messages,searches,words,retention_months,session_minutes)
values (1,'Ask which accounting tool the visitor uses. Never promise savings or approve payments. Offer a consultant review for a quote.',3000,30,3,300,12,30);

insert into demo_assistant_documents (title,content,approved_at,approved_by)
values ('Invoice pilot guide','Extract supplier, invoice number and total into a draft. Flag duplicate invoice numbers and send exceptions to a reviewer. Require human approval before posting.',now(),gen_random_uuid());
-- Placeholder vector for display only. Real approval generates embeddings.
insert into demo_assistant_chunks (document_id,position,passage,embedding)
select id,0,content,array_fill(0.01::real,array[1536])::extensions.vector from demo_assistant_documents;

insert into demo_consultation_requests (name,email,business_name,team_size,main_challenge,idempotency_key,payload_fingerprint,source,context,consent_at)
values ('Alex Example','alex@example.invalid','Sample Books','5-10','We copy 400 emailed invoices into our accounting system each month.',gen_random_uuid(),sha256('demo-invoice'::bytea),'chat','{"consent":true,"tools":"Outlook and Excel","goal":"Reduce duplicate entry"}',now());
insert into demo_expert_reviews (request_id,ai_draft)
select id,'Confirm import support and test draft extraction on ten redacted invoices. Compare errors and review time.' from demo_consultation_requests;
insert into demo_bookings (provider_booking_id,starts_at,ends_at,status,request_id)
select 'demo-meeting-01',now()+interval '7 days',now()+interval '7 days 30 minutes','confirmed',id from demo_consultation_requests;
insert into demo_notification_jobs (request_id,provider_idempotency_key)
select id,'demo-staff-'||id from demo_consultation_requests;
insert into demo_mail_outbox (request_id,kind,recipient,body)
select id,'receipt',email,'We received your request. A consultant will review it.' from demo_consultation_requests
union all
select id,'staff',null,'A new consultation is ready for review.' from demo_consultation_requests;
insert into demo_knowledge_gaps (anonymized_question,occurrence_count)
values ('Does the invoice pilot support multilingual PDFs?',3),('Can invoices be imported from a shared mailbox?',2);
insert into demo_assistant_usage (kind,reserved,charged) values ('answer',5,2),('embedding',1,1);
insert into demo_rate_limit_buckets (bucket_key,window_start,count,expires_at)
values (sha256('demo-visitor'::bytea),now(),3,now()+interval '1 minute');

-- Return one result grid. Shorten the embedding for readability.
select 'site_knowledge' as table_name, to_jsonb(d) as sample_row from demo_site_knowledge d
union all
select 'assistant_settings' as table_name, to_jsonb(d) as sample_row from demo_assistant_settings d
union all
select 'assistant_documents' as table_name, to_jsonb(d) as sample_row from demo_assistant_documents d
union all
select 'assistant_chunks' as table_name, (to_jsonb(d)-'embedding') || jsonb_build_object('embedding','[1536 placeholder values]') as sample_row from demo_assistant_chunks d
union all
select 'consultation_requests' as table_name, to_jsonb(d) as sample_row from demo_consultation_requests d
union all
select 'expert_reviews' as table_name, to_jsonb(d) as sample_row from demo_expert_reviews d
union all
select 'bookings' as table_name, to_jsonb(d) as sample_row from demo_bookings d
union all
select 'notification_jobs' as table_name, to_jsonb(d) as sample_row from demo_notification_jobs d
union all
select 'mail_outbox' as table_name, to_jsonb(d) as sample_row from demo_mail_outbox d
union all
select 'knowledge_gaps' as table_name, to_jsonb(d) as sample_row from demo_knowledge_gaps d
union all
select 'assistant_usage' as table_name, to_jsonb(d) as sample_row from demo_assistant_usage d
union all
select 'rate_limit_buckets' as table_name, to_jsonb(d) as sample_row from demo_rate_limit_buckets d;
commit;
