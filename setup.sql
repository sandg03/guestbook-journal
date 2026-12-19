begin;
create table public.journal_entries (
  id bigint generated always as identity primary key,
  author text not null,
  message text not null check (char_length(message) between 1 and 500 and message ~ '[^[:space:]]'),
  created_at timestamptz not null default now()
);
alter table public.journal_entries enable row level security;
revoke all on public.journal_entries from public, anon, authenticated;
grant select on public.journal_entries to anon, authenticated;
create policy read_journal on public.journal_entries for select to anon, authenticated using (true);

-- Only the server sets the author and timestamp. No client edits or deletes.
create function public.sign_journal(body text) returns void
language plpgsql security definer set search_path = '' as $$
declare handle text;
begin
  select coalesce(identity_data->>'user_name', identity_data->>'preferred_username')
    into handle from auth.identities
    where user_id = auth.uid() and provider = 'github' limit 1;
  if nullif(handle,'') is null then
    raise exception 'GitHub identity required';
  end if;
  insert into public.journal_entries(author,message) values (handle, btrim(body));
end;
$$;
revoke all on function public.sign_journal(text) from public, anon;
grant execute on function public.sign_journal(text) to authenticated;
commit;
