-- Rede de árvores de Natal: cole em Supabase › SQL Editor › New query › Run.
-- Pode rodar de novo sem problema.

-- ========== perfis (um por conta) ==========
create table if not exists public.perfis (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null check (char_length(nome) between 1 and 40),
  criado_em timestamptz not null default now()
);
alter table public.perfis enable row level security;
drop policy if exists "perfis visiveis" on public.perfis;
create policy "perfis visiveis" on public.perfis for select to anon, authenticated using (true);
drop policy if exists "edito meu perfil" on public.perfis;
create policy "edito meu perfil" on public.perfis for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- cria o perfil sozinho quando alguém se cadastra (e-mail, link mágico ou Google)
create or replace function public.novo_perfil() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.perfis (id, nome) values (
    new.id,
    left(coalesce(nullif(new.raw_user_meta_data->>'nome', ''), nullif(new.raw_user_meta_data->>'full_name', ''),
                  nullif(new.raw_user_meta_data->>'name', ''), split_part(new.email, '@', 1), 'Alguém'), 40)
  ) on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists ao_criar_conta on auth.users;
create trigger ao_criar_conta after insert on auth.users for each row execute function public.novo_perfil();

-- ========== árvores (cada pessoa pode ter várias) ==========
create table if not exists public.arvores (
  id uuid primary key default gen_random_uuid(),
  dono uuid not null default auth.uid() references public.perfis (id) on delete cascade,
  codigo text not null unique default substr(md5(random()::text || clock_timestamp()::text), 1, 8),
  titulo text not null check (char_length(titulo) between 1 and 60),
  tema text not null default 'classica' check (tema in ('classica', 'nevada', 'dourada', 'rosa')),
  publica boolean not null default true,
  criado_em timestamptz not null default now()
);
alter table public.arvores enable row level security;
drop policy if exists "arvores por link" on public.arvores;
create policy "arvores por link" on public.arvores for select to anon, authenticated using (true);
drop policy if exists "crio minhas arvores" on public.arvores;
create policy "crio minhas arvores" on public.arvores for insert to authenticated with check (dono = auth.uid());
drop policy if exists "edito minhas arvores" on public.arvores;
create policy "edito minhas arvores" on public.arvores for update to authenticated using (dono = auth.uid()) with check (dono = auth.uid());
drop policy if exists "apago minhas arvores" on public.arvores;
create policy "apago minhas arvores" on public.arvores for delete to authenticated using (dono = auth.uid());

-- ========== enfeites (mensagens) ==========
create table if not exists public.enfeites (
  id uuid primary key default gen_random_uuid(),
  arvore_id uuid not null references public.arvores (id) on delete cascade,
  autor uuid not null default auth.uid() references public.perfis (id) on delete cascade,
  autor_nome text not null check (char_length(autor_nome) between 1 and 40),
  texto text not null check (char_length(texto) between 1 and 500),
  cor text not null default '#d7263d' check (cor ~ '^#[0-9a-fA-F]{6}$'),
  forma text not null default 'bola' check (forma in ('bola', 'estrela', 'sino', 'bengala', 'presente')),
  x real not null check (x between 0 and 100),
  y real not null check (y between 0 and 100),
  criado_em timestamptz not null default now()
);
create index if not exists enfeites_arvore on public.enfeites (arvore_id);
alter table public.enfeites enable row level security;

-- pendurar: precisa estar logado, e o enfeite fica no seu nome
drop policy if exists "penduro enfeite" on public.enfeites;
create policy "penduro enfeite" on public.enfeites for insert to authenticated with check (autor = auth.uid());

-- ler o TEXTO: só quem escreveu ou o dono da árvore
drop policy if exists "leio meus enfeites" on public.enfeites;
create policy "leio meus enfeites" on public.enfeites for select to authenticated using (
  autor = auth.uid() or exists (select 1 from public.arvores a where a.id = arvore_id and a.dono = auth.uid())
);

-- apagar: quem escreveu ou o dono da árvore
drop policy if exists "apago enfeite" on public.enfeites;
create policy "apago enfeite" on public.enfeites for delete to authenticated using (
  autor = auth.uid() or exists (select 1 from public.arvores a where a.id = arvore_id and a.dono = auth.uid())
);

-- o que todo mundo vê na árvore: o enfeite e quem pendurou, SEM o texto
create or replace view public.enfeites_publicos as
  select id, arvore_id, autor, autor_nome, cor, forma, x, y, criado_em from public.enfeites;
grant select on public.enfeites_publicos to anon, authenticated;

-- permissões da API (as regras acima continuam valendo)
grant select on public.perfis, public.arvores to anon, authenticated;
grant update on public.perfis to authenticated;
grant insert, update, delete on public.arvores to authenticated;
grant select, insert, delete on public.enfeites to authenticated;

-- a visão pública é só pra LER; visitante sem conta não escreve em nada
revoke insert, update, delete, truncate on public.enfeites_publicos from anon, authenticated;
revoke insert, update, delete, truncate on public.perfis, public.arvores, public.enfeites from anon;
