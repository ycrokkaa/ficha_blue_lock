-- Ficha BL: fichas por conta, campanhas (com as classes da campanha) e painel do mestre.
-- Rode tudo isto no Supabase: SQL Editor > New query > Run. Pode rodar de novo sem problema.

create table if not exists public.fichas (
  user_id   uuid    not null default auth.uid() references auth.users(id) on delete cascade,
  id        text    not null,
  nome      text    not null default '',
  dados     jsonb   not null,
  updated   bigint  not null,              -- horário da última edição, em milissegundos
  apagada   boolean not null default false, -- marca de exclusão, para sincronizar entre aparelhos
  criada_em timestamptz not null default now(),
  primary key (user_id, id)
);

-- Cada pessoa só enxerga e altera as próprias fichas.
alter table public.fichas enable row level security;

drop policy if exists "ler as próprias fichas" on public.fichas;
drop policy if exists "criar as próprias fichas" on public.fichas;
drop policy if exists "editar as próprias fichas" on public.fichas;
drop policy if exists "apagar as próprias fichas" on public.fichas;

create policy "ler as próprias fichas" on public.fichas
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "criar as próprias fichas" on public.fichas
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "editar as próprias fichas" on public.fichas
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "apagar as próprias fichas" on public.fichas
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Visitantes sem login não têm acesso nenhum.
revoke all on public.fichas from anon;
grant select, insert, update, delete on public.fichas to authenticated;

-- ============ CAMPANHAS ============
-- Quem cria a campanha é o mestre. Os jogadores entram pelo link de convite, ligando uma ficha à campanha.
-- O mestre só LÊ as fichas ligadas; não edita. As classes da campanha ficam na coluna "classes".

create table if not exists public.campanhas (
  id        uuid primary key default gen_random_uuid(),
  mestre_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome      text not null default 'Minha campanha',
  criada_em timestamptz not null default now()
);
alter table public.campanhas add column if not exists classes jsonb not null default '[]'::jsonb;
alter table public.campanhas add column if not exists tipos jsonb not null default '{}'::jsonb;  -- posições e tipos de chute/passe criados pelo mestre
alter table public.campanhas add column if not exists torneio jsonb not null default '{}'::jsonb;  -- torneio por fases (só o mestre, pela RLS da tabela)
alter table public.campanhas enable row level security;

drop policy if exists "mestre gerencia a campanha" on public.campanhas;
create policy "mestre gerencia a campanha" on public.campanhas
  for all to authenticated
  using ((select auth.uid()) = mestre_id)
  with check ((select auth.uid()) = mestre_id);

revoke all on public.campanhas from anon;
grant select, insert, update, delete on public.campanhas to authenticated;

alter table public.fichas add column if not exists campanha_id uuid references public.campanhas(id) on delete set null;
create index if not exists fichas_campanha_idx on public.fichas (campanha_id);

drop policy if exists "mestre lê as fichas da campanha" on public.fichas;
create policy "mestre lê as fichas da campanha" on public.fichas
  for select to authenticated
  using (campanha_id in (select c.id from public.campanhas c where c.mestre_id = (select auth.uid())));

-- Quem tem o link descobre o nome da campanha, se é o mestre dela e as classes e tipos que ela usa.
drop function if exists public.campanha_info(uuid);
create or replace function public.campanha_info(cid uuid)
returns table (nome text, sou_mestre boolean, classes jsonb, tipos jsonb)
language sql stable security definer set search_path = ''
as $$
  select c.nome, c.mestre_id = auth.uid(), c.classes, c.tipos from public.campanhas c where c.id = cid;
$$;
revoke all on function public.campanha_info(uuid) from public, anon;
grant execute on function public.campanha_info(uuid) to authenticated;

-- O mestre tira uma ficha da campanha dele (ela continua na conta do jogador).
create or replace function public.campanha_tirar_ficha(cid uuid, dono uuid, fid text)
returns void
language sql volatile security definer set search_path = ''
as $$
  update public.fichas f
     set campanha_id = null,
         dados = jsonb_set(f.dados, '{campId}', '""'::jsonb),
         updated = (extract(epoch from now()) * 1000)::bigint  -- mais nova: o site do jogador aceita a mudança
  where f.user_id = dono and f.id = fid and f.campanha_id = cid
    and exists (select 1 from public.campanhas c where c.id = cid and c.mestre_id = auth.uid());
$$;
revoke all on function public.campanha_tirar_ficha(uuid, uuid, text) from public, anon;
grant execute on function public.campanha_tirar_ficha(uuid, uuid, text) to authenticated;
