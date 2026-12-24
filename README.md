# Delivery Independente — Jurerê Internacional

Plataforma web estática (HTML5, CSS3 e Vanilla JavaScript ES6+) desenvolvida para apresentar os desafios tributários e comerciais previstos para 2027, demonstrar 12 soluções inovadoras de delivery colaborativo e coletar avaliações estruturadas dos restaurantes de **Jurerê Internacional, Florianópolis/SC**.

> *"Mais autonomia para os restaurantes. Mais liberdade para o consumidor. Um delivery mais inteligente."*

## Estrutura do projeto

```text
delivery-jurere/
├── index.html            # Página 1 — O Problema (Hero, CIDE-Digital 2027, Simulador de Custos)
├── solucoes.html         # Página 2 — As 12 Soluções + Sistema de Avaliação (1 a 5 estrelas)
├── dashboard.html        # Página 3 — Dashboard Executivo, 4 gráficos, Tabela, Relatório e Exportação
├── assets/
│   ├── css/
│   │   └── styles.css    # Design system Mobile First com 6 breakpoints (XS, SM, MD, LG, XL, XXL+)
│   ├── js/
│   │   ├── app.js        # Navegação, segurança XSS, toasts, modal de identificação e painel admin
│   │   ├── supabase.js   # Persistência Supabase + fallback automático DEMO (LocalStorage)
│   │   ├── simulator.js  # Simulador interativo de custos com gráfico Chart.js
│   │   ├── voting.js     # Renderização das 12 soluções, estrelas acessíveis e controle de duplicidade
│   │   └── dashboard.js  # KPIs, gráficos Chart.js, filtros, relatório individual e exportação
│   └── images/
│       └── hero-delivery.jpg
├── database/
│   └── schema.sql        # Schema PostgreSQL completo para Supabase (RLS, índices, RPCs e seed)
├── README.md
└── .gitignore
```

## Funcionalidades principais

1. **O Problema (`index.html`)**
   - Contextualização jurídica da **CIDE-Digital (Lei nº 15.588/2026)** com fontes oficiais (Planalto, Câmara dos Deputados e Senado Federal).
   - Esclarecimento explícito de que pequenos restaurantes não pagam diretamente a contribuição e distinção entre alíquota legal (5%) e estimativas comerciais.
   - Simulador interativo de custos de delivery com gráfico comparativo (Chart.js) e avisos claros de que se trata de simulação ilustrativa.
   - Roteiro de validação em 90 dias.

2. **As Soluções (`solucoes.html`)**
   - 12 propostas detalhadas com categoria, como funcionaria, benefícios, complexidade e potencial de cooperação.
   - Identificação individual do restaurante com **código de acesso armazenado como hash SHA-256** (sem solicitar CPF ou dados bancários).
   - Avaliação acessível de 1 a 5 estrelas (mouse, toque, teclado e ARIA labels).
   - Comentários opcionais limitados a 500 caracteres com autorização LGPD explícita para exibição pública.
   - Atualização de voto sem duplicidade (`restaurant_id + solution_id`) e barra de progresso (`X de 12 soluções`).

3. **Dashboard de Resultados (`dashboard.html`)**
   - 6 cards de indicadores (KPIs) atualizados automaticamente.
   - 4 gráficos interativos (Chart.js): Ranking das 12 soluções, Distribuição das notas (1–5★), Interesse positivo (4–5★) e Comparação entre restaurantes.
   - Tabela ordenável e filtrável.
   - Relatório individual por restaurante (respeitando autorização LGPD para comentários).
   - Filtros globais (restaurante, solução, categoria, período personalizado).
   - Exportação em **CSV** (UTF-8 com BOM), **JSON**, **Impressão** e **PDF** (layout `@media print`).

4. **Área Administrativa (acesso pelo rodapé)**
   - Gerencia restaurantes (cadastro, edição, ativação/desativação), soluções, abertura/encerramento do período de votação, visualização/exclusão de votos e exportação completa.
   - No modo Supabase, exige autenticação via **Supabase Auth** + registro na tabela `public.admin_users`.

## Como executar localmente

Você pode abrir `index.html` diretamente no navegador ou servir a pasta com qualquer servidor estático (recomendado para Web Crypto API e comportamento consistente):

```bash
# Exemplo com Python
python -m http.server 8080

# ou com Node.js
npx serve .
```

Acesse `http://localhost:8080`.

## Modo de demonstração vs Supabase

- **Sem Supabase configurado**, o site opera automaticamente em **Modo de demonstração (`LocalStorage`)** e exibe o aviso visível de que os dados não são compartilhados entre dispositivos.
- Nenhum dado fictício é exibido como resultado real. No modo DEMO, caso o apresentador queira testar o dashboard rapidamente, existe um botão explícito para carregar/limpar dados simulados marcados como `[TESTE]`.

### Como ativar o Supabase em produção

1. Crie um projeto gratuito em [supabase.com](https://supabase.com).
2. Abra o **SQL Editor** e execute todo o script [`database/schema.sql`](database/schema.sql).
3. Em **Project Settings → API**, copie a `Project URL` e a chave pública `anon` (**nunca** utilize a chave `service_role` no front-end).
4. Edite [`assets/js/supabase.js`](assets/js/supabase.js) e substitua:
   ```js
   const SUPABASE_CONFIG = {
     SUPABASE_URL: 'https://SEU-PROJETO.supabase.co',
     SUPABASE_ANON_KEY: 'SUA_CHAVE_PUBLICA_ANON',
   };
   ```
5. Para criar o primeiro administrador: crie um usuário em **Authentication → Users** no Supabase, copie o UUID e execute:
   ```sql
   insert into public.admin_users (user_id, role) values ('COLE-O-UUID-AQUI', 'superadmin');
   ```

## Hospedagem estática

Pronto para deploy em GitHub Pages, Netlify, Vercel, Cloudflare Pages ou Amazon S3 + CloudFront — não exige build nem Node.js em produção.

## Fontes oficiais citadas

- [Lei nº 15.588/2026 — Planalto](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/lei/l15588.htm)
- [Texto atualizado — Câmara dos Deputados](https://www2.camara.leg.br/legin/fed/lei/2026/lei-15588-15-dezembro-2026-800522-normaatualizada-pl.html)
- [Publicação — Senado Federal](https://legis.senado.leg.br/norma/44661902/publicacao/44668630)
