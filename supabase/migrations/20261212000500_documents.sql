begin;
create schema if not exists extensions;
grant usage on schema extensions to service_role;
create extension if not exists vector with schema extensions;
set local search_path=public,extensions;
create table public.assistant_documents(
 id uuid primary key default gen_random_uuid(), title text not null, content text not null,
 created_at timestamptz not null default now(), approved_at timestamptz, approved_by uuid
);
create table public.assistant_chunks(
 document_id uuid references public.assistant_documents on delete cascade,
 position int, passage text not null, embedding vector(1536) not null,
 primary key(document_id,position)
);
alter table public.assistant_documents enable row level security;
alter table public.assistant_chunks enable row level security;
revoke all on public.assistant_documents,public.assistant_chunks from public,anon,authenticated;
grant select,insert,delete,update on public.assistant_documents,public.assistant_chunks to service_role;
create function public.find_passages(query_vector vector(1536))
returns table(title text,passage text) language sql stable set search_path=extensions,public as $$
 select d.title,c.passage from public.assistant_chunks c join public.assistant_documents d on d.id=c.document_id
 where d.approved_at is not null and c.embedding <=> query_vector < 0.65
 order by c.embedding <=> query_vector limit 3
$$;
revoke all on function public.find_passages from public,anon,authenticated;
grant execute on function public.find_passages to service_role;
commit;
