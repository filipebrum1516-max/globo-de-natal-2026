-- Cole isto em Supabase › SQL Editor › New query › Run.
-- Cria a tabela dos recados e as regras de quem pode fazer o quê.

create table if not exists public.recados (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(nome) between 1 and 40),
  texto text not null check (char_length(texto) between 1 and 280),
  cor text check (cor ~ '^#[0-9a-fA-F]{6}$'),
  criado_em timestamptz not null default now()
);

alter table public.recados enable row level security;

-- Qualquer visitante pode DEIXAR um recado (mas não pode ler os dos outros).
drop policy if exists "visitante deixa recado" on public.recados;
create policy "visitante deixa recado" on public.recados
  for insert to anon with check (true);

-- Só quem entra com conta (você) pode LER e APAGAR.
drop policy if exists "dono le recados" on public.recados;
create policy "dono le recados" on public.recados
  for select to authenticated using (true);

drop policy if exists "dono apaga recados" on public.recados;
create policy "dono apaga recados" on public.recados
  for delete to authenticated using (true);
