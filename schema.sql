create table public.admins(user_id uuid primary key references auth.users on delete cascade);
create table public.site_draft(id int primary key default 1 check(id=1),data jsonb not null);
create table public.site_versions(id bigint generated always as identity primary key,data jsonb not null,author uuid default auth.uid(),created_at timestamptz default now());
create table public.media(id uuid primary key default gen_random_uuid(),name text,folder text,type text,url text,srcset text,paths text[],created_at timestamptz default now());
create function public.is_admin() returns boolean language sql stable security definer set search_path='' as $$select exists(select 1 from public.admins where user_id=auth.uid())$$;
alter table public.admins enable row level security; -- aucune règle : personne ne peut s'ajouter par l'API
alter table public.site_draft enable row level security;
alter table public.site_versions enable row level security;
alter table public.media enable row level security;
create policy a on public.site_draft for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy r on public.site_versions for select to authenticated using(public.is_admin());
create policy i on public.site_versions for insert to authenticated with check(public.is_admin());
create policy a on public.media for all to authenticated using(public.is_admin()) with check(public.is_admin());
grant select,insert,update,delete on public.site_draft,public.site_versions,public.media to authenticated;
create function public.published_content() returns jsonb language sql stable security definer set search_path='' as $$select data from public.site_versions order by id desc limit 1$$;
create function public.admin_stats() returns json language sql stable security definer set search_path='' as $$select case when public.is_admin() then json_build_object('users',(select count(*) from auth.users)) end$$;
grant execute on function public.published_content(),public.is_admin(),public.admin_stats() to anon,authenticated;
insert into storage.buckets(id,name,public) values('media','media',true) on conflict do nothing;
create policy onda_media_admin on storage.objects for all to authenticated using(bucket_id='media' and public.is_admin()) with check(bucket_id='media' and public.is_admin());
