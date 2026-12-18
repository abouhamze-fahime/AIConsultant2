-- Read-only inventory for Supabase SQL Editor. No customer rows are read.
with expected(version, phase, objects) as (values
 ('20261212000200','Intake',array['consultation_requests.source','consultation_requests.context','consultation_requests.consent_at','consultation_requests.closed_at','save_chat_request()']),
 ('20261212000300','Delivery',array['mail_outbox','queue_acknowledgements()','queue_reply()','take_mail()','sync_staff_mail()','notification_jobs#queue_new_mail','mail_outbox#sync_staff']),
 ('20261212000400','Assistant',array['assistant_settings','assistant_usage','reserve_ai()','cleanup_assistant()']),
 ('20261212000500','Documents',array['extensions.vector','assistant_documents','assistant_chunks','find_passages()']),
 ('20261212000600','Spending',array['ai_spend()'])
), missing as (
 select version, phase, array(
   select obj from unnest(objects) obj where not case
     when obj='extensions.vector' then to_regtype(obj) is not null
     when right(obj,2)='()' then exists (
       select from pg_proc where pronamespace='public'::regnamespace and proname=left(obj,-2))
     when strpos(obj,'#')>0 then exists (
       select from pg_trigger where tgrelid=to_regclass('public.'||split_part(obj,'#',1))
       and tgname=split_part(obj,'#',2) and tgenabled in ('O','A'))
     when strpos(obj,'.')>0 then exists (
       select from information_schema.columns where table_schema='public'
       and table_name=split_part(obj,'.',1) and column_name=split_part(obj,'.',2))
     else to_regclass('public.'||obj) is not null end
 ) as missing_objects
 from expected
)
select version, phase, case
 when to_regclass('supabase_migrations.schema_migrations') is null then 'unavailable'
 when not has_table_privilege('supabase_migrations.schema_migrations','SELECT') then 'unavailable'
 when xpath_exists('/table/row', query_to_xml(format(
   'select 1 from supabase_migrations.schema_migrations where version=%L',version),
   false,false,'')) then 'recorded'
 else 'unrecorded' end as history, missing_objects
from missing order by version;
