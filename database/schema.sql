-- ============================================================================
-- DELIVERY INDEPENDENTE — JURERÊ INTERNACIONAL
-- Schema PostgreSQL para Supabase (com RLS, índices, seeds e RPCs seguras)
-- ============================================================================
-- Execute este script no SQL Editor do seu projeto Supabase.
-- Nunca exponha a chave service_role no front-end. Use apenas SUPABASE_ANON_KEY.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. TABELAS PRINCIPAIS
-- ----------------------------------------------------------------------------

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin' check (role in ('admin', 'superadmin')),
  created_at timestamptz not null default now()
);

create table if not exists public.survey_settings (
  id integer primary key default 1 check (id = 1),
  project_name text not null default 'Delivery Independente — Jurerê Internacional',
  voting_open boolean not null default true,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

insert into public.survey_settings (id, voting_open)
values (1, true)
on conflict (id) do nothing;

create table if not exists public.restaurants (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 120),
  category text not null default 'Não informado' check (char_length(trim(category)) between 2 and 60),
  neighborhood text default '' check (neighborhood is null or char_length(trim(neighborhood)) <= 80),
  responsible_name text check (responsible_name is null or char_length(trim(responsible_name)) <= 100),
  is_anonymous boolean not null default false,
  access_code_hash text not null check (char_length(access_code_hash) >= 32),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Evita duplicidade por nome normalizado (case-insensitive)
create unique index if not exists idx_restaurants_name_lower
  on public.restaurants (lower(trim(name)));

create index if not exists idx_restaurants_category on public.restaurants (category);
create index if not exists idx_restaurants_active on public.restaurants (active);

create table if not exists public.solutions (
  id integer primary key,
  code text not null unique,
  title text not null check (char_length(trim(title)) between 3 and 120),
  category text not null check (char_length(trim(category)) between 2 and 80),
  description text not null,
  how_it_works jsonb not null default '[]'::jsonb,
  benefits jsonb not null default '[]'::jsonb,
  complexity text not null default 'Média' check (complexity in ('Baixa', 'Média', 'Alta')),
  cooperation_potential text not null default 'Alto' check (cooperation_potential in ('Médio', 'Alto', 'Muito alto')),
  display_order integer not null default 1,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_solutions_order on public.solutions (display_order);
create index if not exists idx_solutions_active on public.solutions (active);

create table if not exists public.votes (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  solution_id integer not null references public.solutions(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text check (comment is null or char_length(comment) <= 500),
  allow_comment_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_votes_restaurant_solution unique (restaurant_id, solution_id)
);

create index if not exists idx_votes_restaurant on public.votes (restaurant_id);
create index if not exists idx_votes_solution on public.votes (solution_id);
create index if not exists idx_votes_created_at on public.votes (created_at);
create index if not exists idx_votes_rating on public.votes (rating);

-- ----------------------------------------------------------------------------
-- 2. TRIGGER DE updated_at
-- ----------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_restaurants_updated_at on public.restaurants;
create trigger trg_restaurants_updated_at
  before update on public.restaurants
  for each row execute function public.set_updated_at();

drop trigger if exists trg_solutions_updated_at on public.solutions;
create trigger trg_solutions_updated_at
  before update on public.solutions
  for each row execute function public.set_updated_at();

drop trigger if exists trg_votes_updated_at on public.votes;
create trigger trg_votes_updated_at
  before update on public.votes
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. FUNÇÃO AUXILIAR DE VERIFICAÇÃO ADMIN
-- ----------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users au
    where au.user_id = auth.uid()
  );
$$;

-- ----------------------------------------------------------------------------
-- 4. VIEWS PÚBLICAS SEGURAS (sem hashes e respeitando privacidade LGPD)
-- ----------------------------------------------------------------------------

create or replace view public.v_public_restaurants as
select
  r.id,
  r.name,
  r.category,
  r.neighborhood,
  r.is_anonymous,
  r.active,
  r.created_at
from public.restaurants r
where r.active = true;

create or replace view public.v_public_votes as
select
  v.id,
  v.restaurant_id,
  v.solution_id,
  v.rating,
  case when v.allow_comment_public then v.comment else null end as comment,
  v.allow_comment_public,
  v.created_at,
  v.updated_at
from public.votes v
join public.restaurants r on r.id = v.restaurant_id and r.active = true
join public.solutions s on s.id = v.solution_id and s.active = true;

-- ----------------------------------------------------------------------------
-- 5. FUNÇÕES RPC SEGURAS PARA PARTICIPAÇÃO E VOTAÇÃO
-- ----------------------------------------------------------------------------

-- Registra ou autentica um participante (identificado ou anônimo) usando token automático SHA-256.
create or replace function public.authenticate_or_register_restaurant(
  p_name text,
  p_category text,
  p_neighborhood text default '',
  p_responsible_name text default '',
  p_access_code_hash text default '',
  p_is_anonymous boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_clean_name text := trim(coalesce(p_name, ''));
  v_clean_category text := coalesce(nullif(trim(coalesce(p_category, '')), ''), 'Não informado');
  v_clean_neighborhood text := coalesce(trim(coalesce(p_neighborhood, '')), '');
  v_clean_responsible text := case when p_is_anonymous then null else nullif(trim(coalesce(p_responsible_name, '')), '') end;
  v_existing public.restaurants%rowtype;
begin
  if char_length(v_clean_name) < 2 then
    raise exception 'Informe o nome do restaurante ou participe de forma anônima.';
  end if;

  if char_length(coalesce(p_access_code_hash, '')) < 32 then
    raise exception 'Token de sessão inválido.';
  end if;

  if p_is_anonymous then
    select * into v_existing
    from public.restaurants
    where is_anonymous = true and access_code_hash = p_access_code_hash
    limit 1;
  else
    select * into v_existing
    from public.restaurants
    where lower(trim(name)) = lower(v_clean_name)
    limit 1;
  end if;

  if found then
    if not v_existing.active then
      raise exception 'Este restaurante está temporariamente desativado.';
    end if;

    if v_existing.access_code_hash <> p_access_code_hash then
      raise exception 'Este nome de restaurante já está registrado em outro dispositivo. Utilize o dispositivo original ou vote de forma anônima.';
    end if;

    update public.restaurants
    set category = v_clean_category,
        responsible_name = v_clean_responsible,
        updated_at = now()
    where id = v_existing.id
    returning * into v_existing;

    return jsonb_build_object(
      'id', v_existing.id,
      'name', v_existing.name,
      'category', v_existing.category,
      'neighborhood', coalesce(v_existing.neighborhood, ''),
      'responsible_name', v_existing.responsible_name,
      'is_anonymous', v_existing.is_anonymous,
      'active', v_existing.active,
      'created_at', v_existing.created_at,
      'is_new', false
    );
  end if;

  insert into public.restaurants (name, category, neighborhood, responsible_name, is_anonymous, access_code_hash, active)
  values (v_clean_name, v_clean_category, v_clean_neighborhood, v_clean_responsible, coalesce(p_is_anonymous, false), p_access_code_hash, true)
  returning * into v_existing;

  return jsonb_build_object(
    'id', v_existing.id,
    'name', v_existing.name,
    'category', v_existing.category,
    'neighborhood', coalesce(v_existing.neighborhood, ''),
    'responsible_name', v_existing.responsible_name,
    'is_anonymous', v_existing.is_anonymous,
    'active', v_existing.active,
    'created_at', v_existing.created_at,
    'is_new', true
  );
end;
$$;

-- Insere ou atualiza avaliação (impede duplicidade e valida período aberto + código de acesso)
create or replace function public.upsert_vote(
  p_restaurant_id uuid,
  p_access_code_hash text,
  p_solution_id integer,
  p_rating integer,
  p_comment text default null,
  p_allow_comment_public boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_open boolean;
  v_rest public.restaurants%rowtype;
  v_vote public.votes%rowtype;
  v_clean_comment text := nullif(left(trim(coalesce(p_comment, '')), 500), '');
begin
  select voting_open into v_open from public.survey_settings where id = 1;
  if not coalesce(v_open, true) then
    raise exception 'O período de votação está encerrado no momento.';
  end if;

  select * into v_rest from public.restaurants where id = p_restaurant_id and active = true;
  if not found then
    raise exception 'Restaurante não encontrado ou inativo.';
  end if;

  if v_rest.access_code_hash <> coalesce(p_access_code_hash, '') then
    raise exception 'Credencial do restaurante inválida.';
  end if;

  if p_rating < 1 or p_rating > 5 then
    raise exception 'A nota deve estar entre 1 e 5.';
  end if;

  if not exists (select 1 from public.solutions where id = p_solution_id and active = true) then
    raise exception 'Solução inválida ou inativa.';
  end if;

  insert into public.votes (restaurant_id, solution_id, rating, comment, allow_comment_public)
  values (p_restaurant_id, p_solution_id, p_rating, v_clean_comment, coalesce(p_allow_comment_public, false))
  on conflict (restaurant_id, solution_id) do update
  set rating = excluded.rating,
      comment = excluded.comment,
      allow_comment_public = excluded.allow_comment_public,
      updated_at = now()
  returning * into v_vote;

  return jsonb_build_object(
    'id', v_vote.id,
    'restaurant_id', v_vote.restaurant_id,
    'solution_id', v_vote.solution_id,
    'rating', v_vote.rating,
    'comment', v_vote.comment,
    'allow_comment_public', v_vote.allow_comment_public,
    'created_at', v_vote.created_at,
    'updated_at', v_vote.updated_at
  );
end;
$$;

-- Retorna os votos do próprio restaurante (inclusive comentários privados) mediante código
create or replace function public.get_my_votes(
  p_restaurant_id uuid,
  p_access_code_hash text
)
returns setof public.votes
language plpgsql
security definer
set search_path = public
as $$
declare
  v_rest public.restaurants%rowtype;
begin
  select * into v_rest from public.restaurants where id = p_restaurant_id and active = true;
  if not found or v_rest.access_code_hash <> coalesce(p_access_code_hash, '') then
    raise exception 'Credencial inválida.';
  end if;

  return query
    select * from public.votes
    where restaurant_id = p_restaurant_id
    order by solution_id asc;
end;
$$;

-- ----------------------------------------------------------------------------
-- 6. ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------

alter table public.admin_users enable row level security;
alter table public.survey_settings enable row level security;
alter table public.restaurants enable row level security;
alter table public.solutions enable row level security;
alter table public.votes enable row level security;

-- Admin users: apenas o próprio admin vê seu registro
drop policy if exists "admin_users_select_own" on public.admin_users;
create policy "admin_users_select_own" on public.admin_users
  for select using (auth.uid() = user_id);

-- Survey settings: leitura pública, escrita apenas admin
drop policy if exists "settings_public_read" on public.survey_settings;
create policy "settings_public_read" on public.survey_settings
  for select using (true);

drop policy if exists "settings_admin_write" on public.survey_settings;
create policy "settings_admin_write" on public.survey_settings
  for all using (public.is_admin()) with check (public.is_admin());

-- Solutions: leitura pública das ativas, tudo para admin
drop policy if exists "solutions_public_read" on public.solutions;
create policy "solutions_public_read" on public.solutions
  for select using (active = true or public.is_admin());

drop policy if exists "solutions_admin_write" on public.solutions;
create policy "solutions_admin_write" on public.solutions
  for all using (public.is_admin()) with check (public.is_admin());

-- Restaurants: acesso direto apenas admin (público usa view/RPC sem expor hash)
drop policy if exists "restaurants_admin_all" on public.restaurants;
create policy "restaurants_admin_all" on public.restaurants
  for all using (public.is_admin()) with check (public.is_admin());

-- Votes: acesso direto apenas admin (público usa v_public_votes e RPCs)
drop policy if exists "votes_admin_all" on public.votes;
create policy "votes_admin_all" on public.votes
  for all using (public.is_admin()) with check (public.is_admin());

-- Permissões de execução das views e RPCs para papel anon/authenticated
grant select on public.v_public_restaurants to anon, authenticated;
grant select on public.v_public_votes to anon, authenticated;
grant execute on function public.authenticate_or_register_restaurant(text, text, text, text, text, boolean) to anon, authenticated;
grant execute on function public.upsert_vote(uuid, text, integer, integer, text, boolean) to anon, authenticated;
grant execute on function public.get_my_votes(uuid, text) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 7. SEED DAS 12 SOLUÇÕES
-- ----------------------------------------------------------------------------

insert into public.solutions (id, code, title, category, description, how_it_works, benefits, complexity, cooperation_potential, display_order, active)
values
(
  1, '01', 'Rede de delivery compartilhada', 'Logística colaborativa',
  'Criar uma rede regional de entregadores utilizada por diversos restaurantes de Jurerê Internacional.',
  '["Restaurantes recebem pedidos em canais próprios.", "Sistema identifica disponibilidade de entregadores.", "Entregas são distribuídas conforme proximidade e capacidade.", "Rotas podem ser agrupadas quando operacionalmente viável.", "Cada estabelecimento paga pelo serviço de entrega."]'::jsonb,
  '["Redução de custos logísticos.", "Melhor aproveitamento dos entregadores.", "Menor dependência logística das plataformas.", "Compartilhamento de infraestrutura."]'::jsonb,
  'Média', 'Muito alto', 1, true
),
(
  2, '02', 'Marketplace regional independente', 'Tecnologia e marketplace',
  'Criar um único ambiente digital para reunir diversos restaurantes independentes de Jurerê Internacional.',
  '["Consumidor acessa uma plataforma regional.", "Visualiza os restaurantes participantes.", "Escolhe produtos e realiza o pedido.", "O restaurante recebe o pedido diretamente.", "A logística pode ser própria ou compartilhada."]'::jsonb,
  '["Redução da dependência de marketplaces nacionais.", "Fortalecimento do comércio local.", "Divulgação conjunta.", "Maior autonomia comercial."]'::jsonb,
  'Alta', 'Muito alto', 2, true
),
(
  3, '03', 'WhatsApp como loja digital inteligente', 'Automação comercial',
  'Transformar o WhatsApp em um canal de vendas automatizado, com cardápio digital e pagamento integrado.',
  '["Cardápio digital acessível por link direto.", "Personalização de pedidos, adicionais e complementos.", "Pagamento integrado via Pix ou cartão.", "Integração com a cozinha e solicitação de entregas.", "Recuperação de carrinhos, quando tecnicamente possível."]'::jsonb,
  '["Canal próprio de vendas.", "Relacionamento direto com clientes.", "Facilidade e rapidez de implantação."]'::jsonb,
  'Baixa', 'Médio', 3, true
),
(
  4, '04', 'Clube de assinatura de refeições', 'Receita recorrente',
  'Criar planos de assinatura semanais ou mensais para consumidores recorrentes da região.',
  '["Planos de almoços mensais ou pacotes semanais de marmitas.", "Planos familiares para múltiplas refeições.", "Assinatura de refeições saudáveis com agendamento.", "Pagamento antecipado ou recorrente."]'::jsonb,
  '["Receita previsível.", "Maior fidelização.", "Planejamento eficiente de produção e compras.", "Maior frequência de compras."]'::jsonb,
  'Baixa', 'Alto', 4, true
),
(
  5, '05', 'QR Code inteligente', 'Marketing e relacionamento',
  'Distribuir QR Codes em embalagens, materiais promocionais e pontos de contato para migrar recompra.',
  '["Direcionamento para cardápio próprio e canal de pedidos.", "Acesso ao programa de fidelidade e promoções.", "Facilitador de recompra direta.", "Respeito às regras contratuais e autorização LGPD."]'::jsonb,
  '["Conversão de clientes em compradores recorrentes.", "Redução da dependência de marketplaces para futuras compras.", "Divulgação contínua do canal próprio."]'::jsonb,
  'Baixa', 'Médio', 5, true
),
(
  6, '06', 'Programa de fidelidade compartilhado', 'Fidelização colaborativa',
  'Criar um sistema de pontos compartilhado entre restaurantes participantes do ecossistema local.',
  '["Cliente acumula pontos em um restaurante e resgata em outro participante.", "Carteira única de pontos e recompensas.", "Cupons e campanhas conjuntas entre estabelecimentos.", "Benefícios exclusivos para clientes da região."]'::jsonb,
  '["Retenção dentro do comércio local.", "Divulgação cruzada entre restaurantes.", "Fidelidade sob controle dos estabelecimentos."]'::jsonb,
  'Média', 'Muito alto', 6, true
),
(
  7, '07', 'Micro-hubs logísticos regionais', 'Infraestrutura logística',
  'Criar pequenas estruturas compartilhadas para organização, consolidação e retirada de pedidos em pontos estratégicos.',
  '["Ponto central de retirada e espera para entregadores.", "Área de consolidação de pedidos próximos.", "Equipamentos de apoio e roteirização.", "Otimização de saídas em horários de pico."]'::jsonb,
  '["Redução de deslocamentos improdutivos.", "Agilidade em horários de alta demanda.", "Melhor organização operacional por microrregião."]'::jsonb,
  'Alta', 'Muito alto', 7, true
),
(
  8, '08', 'Marketplace por proximidade', 'Descoberta e distribuição',
  'Priorizar a visibilidade de restaurantes próximos do consumidor com base em distância e eficiência logística.',
  '["Busca por raio de distância.", "Exibição de tempo estimado de entrega.", "Filtros por categoria e disponibilidade real.", "Destaque para restaurantes da região, não apenas anúncios pagos."]'::jsonb,
  '["Competição justa baseada em proximidade.", "Entregas mais rápidas e alimentos mais frescos.", "Menor custo com publicidade paga."]'::jsonb,
  'Média', 'Alto', 8, true
),
(
  9, '09', 'Entrega programada e agrupada', 'Inteligência operacional',
  'Permitir que consumidores escolham janelas programadas de entrega, viabilizando rotas consolidadas.',
  '["Janelas como almoço 11h30–12h, 12h–12h30 ou jantar 19h–19h30.", "Agrupamento de pedidos próximos por horário.", "Planejamento prévio das rotas.", "Possível benefício ou desconto por flexibilidade."]'::jsonb,
  '["Planejamento de cozinha e expedição.", "Redução de deslocamentos improdutivos.", "Melhor previsibilidade logística."]'::jsonb,
  'Média', 'Alto', 9, true
),
(
  10, '10', 'Central de compras e tecnologia', 'Cooperação empresarial',
  'Criar uma associação ou cooperativa de restaurantes para negociação coletiva de insumos e serviços.',
  '["Compra conjunta de embalagens, ingredientes e equipamentos.", "Negociação de sistemas, pagamentos e tecnologia.", "Rateio de serviços de marketing e logística."]'::jsonb,
  '["Maior poder de negociação.", "Diluição de custos fixos e operacionais.", "Compartilhamento de serviços e conhecimento."]'::jsonb,
  'Média', 'Muito alto', 10, true
),
(
  11, '11', 'Pontos inteligentes de retirada', 'Logística de última milha',
  'Instalar pontos compartilhados de retirada em condomínios, empresas e estabelecimentos comerciais.',
  '["Compartimentos apropriados para alimentos.", "Código individual de retirada para cada pedido.", "Identificação segura e notificação ao consumidor.", "Entregas concentradas em um único destino."]'::jsonb,
  '["Redução de paradas e tempo em portarias.", "Otimização para condomínios de Jurerê.", "Custo menor por entrega concentrada."]'::jsonb,
  'Alta', 'Alto', 11, true
),
(
  12, '12', 'Clube de almoço corporativo', 'Vendas corporativas',
  'Criar parcerias entre restaurantes e empresas da região para fornecimento programado de refeições.',
  '["Empresas contratam planos de alimentação recorrentes.", "Funcionários escolhem refeições antecipadamente.", "Restaurantes recebem previsões de demanda.", "Entregas são consolidadas em poucos endereços."]'::jsonb,
  '["Pedidos recorrentes e previsíveis.", "Redução de desperdício na cozinha.", "Rotas concentradas e menor custo logístico por refeição."]'::jsonb,
  'Média', 'Alto', 12, true
)
on conflict (id) do update set
  code = excluded.code,
  title = excluded.title,
  category = excluded.category,
  description = excluded.description,
  how_it_works = excluded.how_it_works,
  benefits = excluded.benefits,
  complexity = excluded.complexity,
  cooperation_potential = excluded.cooperation_potential,
  display_order = excluded.display_order;

-- ----------------------------------------------------------------------------
-- 8. COMO PROMOVER O PRIMEIRO ADMINISTRADOR
-- ----------------------------------------------------------------------------
-- 1) Crie um usuário em Authentication > Users no painel do Supabase.
-- 2) Copie o UUID desse usuário e execute:
--    insert into public.admin_users (user_id, role) values ('COLE-O-UUID-AQUI', 'superadmin');
