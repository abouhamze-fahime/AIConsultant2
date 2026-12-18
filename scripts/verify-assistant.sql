-- Run only against an isolated database after all migrations.
begin;
set local role service_role;
do $$
declare
 k uuid:=gen_random_uuid(); r record; replay record;
 v extensions.vector(1536):=array_fill(0.01::real,array[1536])::extensions.vector;
 doc uuid;
begin
 select * into r from public.save_chat_request('Test','t@example.invalid','Individual','1-4','Reduce manual work',null,k,sha256('a'),'{"consent":true}');
 select * into replay from public.save_chat_request('Test','t@example.invalid','Individual','1-4','Reduce manual work',null,k,sha256('a'),'{"consent":true}');
 assert replay.outcome='duplicate_same_payload' and replay.request_id=r.request_id;
 assert (select count(*)=2 from public.mail_outbox where request_id=r.request_id);
 assert (select count(*)=1 from public.expert_reviews where request_id=r.request_id);
 update public.expert_reviews set reviewer_id=gen_random_uuid(),approved_at=now(),approved_reply='Approved text' where request_id=r.request_id;
 begin
   perform public.queue_reply(r.request_id,'Changed text');
   raise exception 'Changed text accepted' using errcode='22000';
 exception when raise_exception then null;
 end;
 perform public.queue_reply(r.request_id,'Approved text');
 assert (select count(*)=3 from public.mail_outbox where request_id=r.request_id);
 update public.assistant_settings set budget_cents=3000;
 assert public.reserve_ai('test',3000) is not null;
 assert public.reserve_ai('test',1) is null;
 insert into public.assistant_documents(title,content) values ('Synthetic','Test text') returning id into doc;
 insert into public.assistant_chunks values(doc,1,'Test text',v);
 assert not exists(select from public.find_passages(v));
 update public.assistant_documents set approved_at=now() where id=doc;
 assert exists(select from public.find_passages(v));
 delete from public.assistant_documents where id=doc;
 assert not exists(select from public.find_passages(v));
 update public.consultation_requests set closed_at=now()-interval '13 months' where id=r.request_id;
 perform public.cleanup_assistant();
 assert not exists(select from public.mail_outbox where request_id=r.request_id);
end $$;
rollback;
