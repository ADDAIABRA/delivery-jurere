/* ==========================================================================
   DELIVERY INDEPENDENTE — JURERÊ INTERNACIONAL
   Camada de Persistência: Supabase (Produção) + Fallback DEMO (LocalStorage)
   ========================================================================== */

(function (global) {
  'use strict';

  /**
   * CONFIGURAÇÃO DO SUPABASE
   * Substitua os placeholders abaixo pelas credenciais PÚBLICAS do seu projeto
   * Supabase (Project Settings > API). NUNCA use a chave service_role aqui.
   */
  const SUPABASE_CONFIG = {
    SUPABASE_URL: 'https://gjytafipbgjpgloojpti.supabase.co',
    SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdqeXRhZmlwYmdqcGdsb29qcHRpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgwMjkzNDYsImV4cCI6MjExMzYwNTM0Nn0.D--J4G62ghBBC54S55aeJhKX0FpAjMfXRGfuCOfuSdc',
  };

  const STORAGE_KEYS = {
    restaurants: 'dij_demo_restaurants_v1',
    solutions: 'dij_demo_solutions_v1',
    votes: 'dij_demo_votes_v1',
    settings: 'dij_demo_settings_v1',
    session: 'dij_active_restaurant_session_v1',
    demoAdminPassHash: 'dij_demo_admin_pass_hash_v1',
    demoAdminSession: 'dij_demo_admin_session_v1',
    testDataFlag: 'dij_demo_has_test_data_v1',
  };

  // Lista base oficial das 12 soluções (também espelhada em database/schema.sql)
  const DEFAULT_SOLUTIONS = [
    {
      id: 1,
      code: '01',
      title: 'Rede de delivery compartilhada',
      category: 'Logística colaborativa',
      filterGroup: 'logistica',
      description: 'Criar uma rede regional de entregadores utilizada por diversos restaurantes de Jurerê Internacional.',
      how_it_works: [
        'Restaurantes recebem pedidos em canais próprios.',
        'Sistema identifica disponibilidade de entregadores.',
        'Entregas são distribuídas conforme proximidade e capacidade.',
        'Rotas podem ser agrupadas quando operacionalmente viável.',
        'Cada estabelecimento paga pelo serviço de entrega.',
      ],
      benefits: [
        'Redução de custos logísticos.',
        'Melhor aproveitamento dos entregadores.',
        'Menor dependência logística das plataformas.',
        'Compartilhamento de infraestrutura.',
      ],
      complexity: 'Média',
      cooperation_potential: 'Muito alto',
      extra_note: 'Exemplo ilustrativo (não garantido): em um pedido de R$ 60, uma comissão hipotética de 20% seria R$ 12; em uma tarifa logística compartilhada hipotética de R$ 7, a diferença bruta seria R$ 5.',
      display_order: 1,
      active: true,
    },
    {
      id: 2,
      code: '02',
      title: 'Marketplace regional independente',
      category: 'Tecnologia e marketplace',
      filterGroup: 'tecnologia',
      description: 'Criar um único ambiente digital para reunir diversos restaurantes independentes de Jurerê Internacional.',
      how_it_works: [
        'Consumidor acessa uma plataforma regional.',
        'Visualiza os restaurantes participantes.',
        'Escolhe produtos e realiza o pedido.',
        'O restaurante recebe o pedido diretamente.',
        'A logística pode ser própria ou compartilhada.',
      ],
      benefits: [
        'Redução da dependência de marketplaces nacionais.',
        'Fortalecimento do comércio local.',
        'Divulgação conjunta.',
        'Maior autonomia comercial.',
      ],
      complexity: 'Alta',
      cooperation_potential: 'Muito alto',
      extra_note: 'Modelo comercial possível: mensalidade fixa, pequena tarifa operacional e serviços opcionais de publicidade.',
      display_order: 2,
      active: true,
    },
    {
      id: 3,
      code: '03',
      title: 'WhatsApp como loja digital inteligente',
      category: 'Automação comercial',
      filterGroup: 'tecnologia',
      description: 'Transformar o WhatsApp em um canal de vendas automatizado, com cardápio digital e pagamento integrado.',
      how_it_works: [
        'Cardápio digital acessível por link direto.',
        'Personalização de pedidos, adicionais e complementos.',
        'Pagamento integrado via Pix ou cartão.',
        'Integração com cozinha e solicitação de entregas.',
        'Recuperação de carrinhos, quando tecnicamente possível.',
      ],
      benefits: [
        'Canal próprio de vendas.',
        'Relacionamento direto com clientes.',
        'Facilidade e rapidez de implantação.',
      ],
      complexity: 'Baixa',
      cooperation_potential: 'Médio',
      extra_note: 'Uma das iniciativas de implantação mais rápida para validar canais próprios.',
      display_order: 3,
      active: true,
    },
    {
      id: 4,
      code: '04',
      title: 'Clube de assinatura de refeições',
      category: 'Receita recorrente',
      filterGroup: 'recorrencia',
      description: 'Criar planos de assinatura para consumidores recorrentes com entrega programada.',
      how_it_works: [
        'Plano de almoços mensais.',
        'Pacote semanal de marmitas.',
        'Plano familiar.',
        'Assinatura de refeições saudáveis.',
      ],
      benefits: [
        'Receita previsível.',
        'Fidelização.',
        'Planejamento de produção.',
        'Maior frequência de compras.',
      ],
      complexity: 'Baixa',
      cooperation_potential: 'Alto',
      extra_note: 'Permite conhecer antecipadamente parte da demanda semanal e planejar compras.',
      display_order: 4,
      active: true,
    },
    {
      id: 5,
      code: '05',
      title: 'QR Code inteligente',
      category: 'Marketing e relacionamento',
      filterGroup: 'fidelizacao',
      description: 'Distribuir QR Codes em embalagens, materiais promocionais e pontos de contato do restaurante.',
      how_it_works: [
        'Direcionamento para cardápio próprio.',
        'Acesso ao canal direto de pedidos.',
        'Integração com programa de fidelidade e promoções.',
        'Facilitador de recompra direta.',
      ],
      benefits: [
        'Conversão de clientes em compradores recorrentes.',
        'Redução da dependência de marketplaces para futuras compras.',
        'Divulgação do canal próprio.',
      ],
      complexity: 'Baixa',
      cooperation_potential: 'Médio',
      extra_note: 'Importante respeitar as regras contratuais do canal de origem e as diretrizes da LGPD.',
      display_order: 5,
      active: true,
    },
    {
      id: 6,
      code: '06',
      title: 'Programa de fidelidade compartilhado',
      category: 'Fidelização colaborativa',
      filterGroup: 'fidelizacao',
      description: 'Criar um sistema de pontos compartilhado entre restaurantes participantes da região.',
      how_it_works: [
        'Cliente compra em uma pizzaria, acumula pontos e usa em uma hamburgueria participante.',
        'Carteira única de pontos e recompensas.',
        'Cupons e campanhas conjuntas.',
        'Benefícios exclusivos para a comunidade local.',
      ],
      benefits: [
        'Retenção do consumo no comércio local.',
        'Divulgação cruzada entre estabelecimentos.',
        'Fidelização pertencente à rede de restaurantes.',
      ],
      complexity: 'Média',
      cooperation_potential: 'Muito alto',
      extra_note: 'Exemplo ilustrativo de regra: R$ 10 gastos = 1 ponto, trocáveis por benefícios definidos pela rede.',
      display_order: 6,
      active: true,
    },
    {
      id: 7,
      code: '07',
      title: 'Micro-hubs logísticos regionais',
      category: 'Infraestrutura logística',
      filterGroup: 'logistica',
      description: 'Criar pequenas estruturas compartilhadas para organização, consolidação e retirada de pedidos.',
      how_it_works: [
        'Ponto de retirada organizado.',
        'Consolidação de pedidos da mesma microrregião.',
        'Apoio operacional aos entregadores.',
        'Organização e despacho de rotas.',
      ],
      benefits: [
        'Redução de deslocamentos improdutivos.',
        'Melhor desempenho em horários de pico.',
        'Infraestrutura logística compartilhada.',
      ],
      complexity: 'Alta',
      cooperation_potential: 'Muito alto',
      extra_note: 'Especialmente interessante para áreas com alta concentração de pedidos sazonais ou contínuos.',
      display_order: 7,
      active: true,
    },
    {
      id: 8,
      code: '08',
      title: 'Marketplace por proximidade',
      category: 'Descoberta e distribuição',
      filterGroup: 'tecnologia',
      description: 'Criar um sistema de descoberta que priorize restaurantes próximos do consumidor.',
      how_it_works: [
        'Busca por raio de distância.',
        'Tempo estimado de entrega visível.',
        'Status real de disponibilidade.',
        'Filtros por categoria com destaque para restaurantes da região.',
      ],
      benefits: [
        'Mais visibilidade para quem está perto do cliente.',
        'Menos dependência de investimento em anúncios internos.',
        'Entregas potencialmente mais ágeis.',
      ],
      complexity: 'Média',
      cooperation_potential: 'Alto',
      extra_note: 'Prioriza eficiência logística e qualidade da comida em vez de lances publicitários.',
      display_order: 8,
      active: true,
    },
    {
      id: 9,
      code: '09',
      title: 'Entrega programada e agrupada',
      category: 'Inteligência operacional',
      filterGroup: 'logistica',
      description: 'Permitir que consumidores escolham janelas programadas de entrega para otimizar rotas.',
      how_it_works: [
        'Janelas como almoço entre 11h30 e 12h.',
        'Almoço entre 12h e 12h30.',
        'Jantar entre 19h e 19h30.',
        'Agrupamento de pedidos próximos em rotas mais eficientes.',
      ],
      benefits: [
        'Planejamento operacional.',
        'Redução de deslocamentos improdutivos.',
        'Melhor previsibilidade logística.',
      ],
      complexity: 'Média',
      cooperation_potential: 'Alto',
      extra_note: 'Consumidores podem optar por uma janela flexível em troca de benefício ou taxa reduzida.',
      display_order: 9,
      active: true,
    },
    {
      id: 10,
      code: '10',
      title: 'Central de compras e tecnologia',
      category: 'Cooperação empresarial',
      filterGroup: 'cooperacao',
      description: 'Criar uma associação ou cooperativa de restaurantes para negociar insumos e serviços coletivamente.',
      how_it_works: [
        'Negociação conjunta de embalagens e ingredientes.',
        'Contratação coletiva de sistemas, pagamentos e tecnologia.',
        'Rateio de serviços de marketing, equipamentos e logística.',
      ],
      benefits: [
        'Maior poder de negociação.',
        'Diluição de custos.',
        'Compartilhamento de serviços especializados.',
      ],
      complexity: 'Média',
      cooperation_potential: 'Muito alto',
      extra_note: 'Atua na redução do custo total de operação, além da comissão de delivery.',
      display_order: 10,
      active: true,
    },
    {
      id: 11,
      code: '11',
      title: 'Pontos inteligentes de retirada',
      category: 'Logística de última milha',
      filterGroup: 'logistica',
      description: 'Criar pontos compartilhados de retirada em condomínios, empresas e estabelecimentos comerciais.',
      how_it_works: [
        'Código individual de retirada.',
        'Compartimentos apropriados para alimentos.',
        'Identificação segura do pedido.',
        'Notificação automática ao consumidor.',
      ],
      benefits: [
        'Entregas concentradas em um único destino.',
        'Agilidade em condomínios residenciais e centros comerciais.',
        'Redução potencial do custo logístico por pedido.',
      ],
      complexity: 'Alta',
      cooperation_potential: 'Alto',
      extra_note: 'Alinhado ao perfil de condomínios e empreendimentos comerciais de Jurerê Internacional.',
      display_order: 11,
      active: true,
    },
    {
      id: 12,
      code: '12',
      title: 'Clube de almoço corporativo',
      category: 'Vendas corporativas',
      filterGroup: 'recorrencia',
      description: 'Criar parcerias entre restaurantes e empresas da região para alimentação programada.',
      how_it_works: [
        'Empresas contratam planos de alimentação.',
        'Funcionários escolhem refeições antecipadamente.',
        'Restaurantes recebem previsões de demanda.',
        'Entregas são consolidadas em poucos endereços.',
      ],
      benefits: [
        'Pedidos recorrentes.',
        'Previsibilidade de produção.',
        'Rotas concentradas.',
        'Redução do custo logístico por refeição.',
      ],
      complexity: 'Média',
      cooperation_potential: 'Alto',
      extra_note: 'Transforma múltiplos pedidos avulsos em poucas entregas concentradas.',
      display_order: 12,
      active: true,
    },
  ];

  // Detecta se placeholders reais foram substituídos
  function isSupabaseConfigured() {
    const url = (SUPABASE_CONFIG.SUPABASE_URL || '').trim();
    const key = (SUPABASE_CONFIG.SUPABASE_ANON_KEY || '').trim();
    return Boolean(
      url &&
      key &&
      url !== 'SUPABASE_URL' &&
      url !== 'YOUR_SUPABASE_URL' &&
      key !== 'SUPABASE_ANON_KEY' &&
      key !== 'YOUR_SUPABASE_ANON_KEY' &&
      /^https:\/\/.+\.supabase\.co/i.test(url) &&
      global.supabase &&
      typeof global.supabase.createClient === 'function'
    );
  }

  let supabaseClient = null;
  const usingSupabase = isSupabaseConfigured();

  if (usingSupabase) {
    try {
      supabaseClient = global.supabase.createClient(
        SUPABASE_CONFIG.SUPABASE_URL,
        SUPABASE_CONFIG.SUPABASE_ANON_KEY
      );
    } catch (err) {
      console.warn('Falha ao inicializar cliente Supabase; ativando modo DEMO.', err);
    }
  }

  const isDemoMode = !supabaseClient;

  // SHA-256 via Web Crypto API (fallback simples apenas se contexto inseguro sem subtle)
  async function hashAccessCode(rawCode) {
    const normalized = String(rawCode || '').trim().toLowerCase();
    const salted = `delivery-jurere-v1::${normalized}`;
    if (global.crypto && global.crypto.subtle) {
      const data = new TextEncoder().encode(salted);
      const digest = await global.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    // Fallback determinístico para contextos file:// sem Web Crypto
    let h1 = 0xdeadbeef ^ salted.length;
    let h2 = 0x41c6ce57 ^ salted.length;
    for (let i = 0; i < salted.length; i++) {
      const ch = salted.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0') + '0000000000000000';
  }

  function genId() {
    if (global.crypto && typeof global.crypto.randomUUID === 'function') {
      return global.crypto.randomUUID();
    }
    return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      console.error('Erro ao salvar no LocalStorage:', err);
    }
  }

  function ensureDemoSeed() {
    if (!readJson(STORAGE_KEYS.solutions, null)) {
      writeJson(STORAGE_KEYS.solutions, DEFAULT_SOLUTIONS);
    }
    if (!readJson(STORAGE_KEYS.restaurants, null)) {
      writeJson(STORAGE_KEYS.restaurants, []);
    }
    if (!readJson(STORAGE_KEYS.votes, null)) {
      writeJson(STORAGE_KEYS.votes, []);
    }
    if (!readJson(STORAGE_KEYS.settings, null)) {
      writeJson(STORAGE_KEYS.settings, {
        voting_open: true,
        updated_at: new Date().toISOString(),
      });
    }
  }

  ensureDemoSeed();

  function inferFilterGroup(category) {
    const c = String(category || '').toLowerCase();
    if (c.includes('logíst') || c.includes('logist') || c.includes('operacion')) return 'logistica';
    if (c.includes('tecnolog') || c.includes('market') || c.includes('automa') || c.includes('descoberta')) return 'tecnologia';
    if (c.includes('recorren') || c.includes('corporativ')) return 'recorrencia';
    if (c.includes('fideliz') || c.includes('market') || c.includes('relacion')) return 'fidelizacao';
    if (c.includes('coopera') || c.includes('empresar')) return 'cooperacao';
    return 'logistica';
  }

  function normalizeSolution(sol) {
    return {
      ...sol,
      code: sol.code || String(sol.id).padStart(2, '0'),
      filterGroup: sol.filterGroup || inferFilterGroup(sol.category),
      how_it_works: Array.isArray(sol.how_it_works) ? sol.how_it_works : [],
      benefits: Array.isArray(sol.benefits) ? sol.benefits : [],
      extra_note: sol.extra_note || (DEFAULT_SOLUTIONS.find((d) => d.id === sol.id) || {}).extra_note || '',
      active: sol.active !== false,
    };
  }

  // Sessão do restaurante participante atual
  const Session = {
    get() {
      return readJson(STORAGE_KEYS.session, null);
    },
    set(session) {
      writeJson(STORAGE_KEYS.session, session);
    },
    clear() {
      localStorage.removeItem(STORAGE_KEYS.session);
    },
  };

  // API unificada de dados
  const DeliveryDB = {
    isDemoMode,
    config: SUPABASE_CONFIG,
    client: supabaseClient,
    DEFAULT_SOLUTIONS,
    Session,
    hashAccessCode,

    hasDemoTestData() {
      return Boolean(readJson(STORAGE_KEYS.testDataFlag, false));
    },

    async getSettings() {
      if (!isDemoMode) {
        const { data, error } = await supabaseClient
          .from('survey_settings')
          .select('*')
          .eq('id', 1)
          .single();
        if (error) throw error;
        return data;
      }
      return readJson(STORAGE_KEYS.settings, { voting_open: true, updated_at: new Date().toISOString() });
    },

    async getSolutions(includeInactive = false) {
      if (!isDemoMode) {
        let query = supabaseClient.from('solutions').select('*').order('display_order', { ascending: true });
        if (!includeInactive) query = query.eq('active', true);
        const { data, error } = await query;
        if (error) throw error;
        return (data || []).map(normalizeSolution);
      }
      const list = readJson(STORAGE_KEYS.solutions, DEFAULT_SOLUTIONS).map(normalizeSolution);
      return list
        .filter((s) => includeInactive || s.active)
        .sort((a, b) => (a.display_order || a.id) - (b.display_order || b.id));
    },

    async getPublicRestaurants() {
      if (!isDemoMode) {
        const { data, error } = await supabaseClient
          .from('v_public_restaurants')
          .select('*')
          .order('name', { ascending: true });
        if (error) throw error;
        return data || [];
      }
      return readJson(STORAGE_KEYS.restaurants, [])
        .filter((r) => r.active !== false)
        .map(({ access_code_hash, ...pub }) => pub)
        .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    },

    async getPublicVotes() {
      if (!isDemoMode) {
        const { data, error } = await supabaseClient
          .from('v_public_votes')
          .select('*')
          .order('updated_at', { ascending: false });
        if (error) throw error;
        return data || [];
      }
      const activeRestIds = new Set(
        readJson(STORAGE_KEYS.restaurants, [])
          .filter((r) => r.active !== false)
          .map((r) => r.id)
      );
      const activeSolIds = new Set(
        readJson(STORAGE_KEYS.solutions, DEFAULT_SOLUTIONS)
          .filter((s) => s.active !== false)
          .map((s) => s.id)
      );
      return readJson(STORAGE_KEYS.votes, [])
        .filter((v) => activeRestIds.has(v.restaurant_id) && activeSolIds.has(v.solution_id))
        .map((v) => ({
          ...v,
          comment: v.allow_comment_public ? v.comment : null,
        }));
    },

    async authenticateOrRegisterRestaurant({ name, category, neighborhood, responsible_name, access_code, is_anonymous = false }) {
      const anonFlag = Boolean(is_anonymous);
      const cleanNameInput = String(name || '').trim();
      const cleanCat = String(category || '').trim() || (anonFlag ? 'Não informado' : '');
      const cleanNb = String(neighborhood || '').trim();
      const cleanResp = String(responsible_name || '').trim();

      if (!anonFlag && cleanNameInput.length < 2) {
        throw new Error('Informe o nome do restaurante (mínimo 2 caracteres) ou marque a opção anônima.');
      }
      if (!anonFlag && !cleanCat) {
        throw new Error('Selecione a categoria do estabelecimento.');
      }

      // Gera ou reaproveita um token automático interno do navegador (sem exigir código manual do usuário)
      const currentSession = Session.get();
      const rawToken = String(access_code || '').trim()
        || (currentSession && currentSession.session_token)
        || genId() + '-' + Math.random().toString(36).slice(2, 10);
      const access_code_hash = await hashAccessCode(rawToken);

      const shortCode = genId().replace(/[^a-z0-9]/gi, '').slice(0, 4).toUpperCase();
      const finalName = anonFlag
        ? (currentSession && currentSession.is_anonymous && currentSession.name ? currentSession.name : `Anônimo #${shortCode}`)
        : cleanNameInput;

      if (!isDemoMode) {
        const { data, error } = await supabaseClient.rpc('authenticate_or_register_restaurant', {
          p_name: finalName,
          p_category: cleanCat,
          p_neighborhood: cleanNb,
          p_responsible_name: anonFlag ? '' : cleanResp,
          p_access_code_hash: access_code_hash,
          p_is_anonymous: anonFlag,
        });
        if (error) throw new Error(error.message || 'Não foi possível iniciar a participação.');
        const sessionObj = { ...data, is_anonymous: Boolean(data.is_anonymous ?? anonFlag), session_token: rawToken, access_code_hash };
        Session.set(sessionObj);
        return sessionObj;
      }

      const list = readJson(STORAGE_KEYS.restaurants, []);
      let existing = null;
      if (anonFlag && currentSession && currentSession.is_anonymous) {
        existing = list.find((r) => r.id === currentSession.id);
      } else if (!anonFlag) {
        existing = list.find((r) => !r.is_anonymous && r.name.trim().toLowerCase() === finalName.toLowerCase());
      }

      if (existing) {
        if (existing.active === false) {
          throw new Error('Este restaurante está temporariamente desativado.');
        }
        // Em modo DEMO, reaproveita o registro atual e atualiza categoria/responsável se informados
        existing.category = cleanCat || existing.category;
        if (!anonFlag) existing.responsible_name = cleanResp;
        existing.updated_at = new Date().toISOString();
        writeJson(STORAGE_KEYS.restaurants, list);

        const sessionObj = {
          id: existing.id,
          name: existing.name,
          category: existing.category,
          neighborhood: existing.neighborhood || '',
          responsible_name: existing.responsible_name || '',
          is_anonymous: Boolean(existing.is_anonymous),
          active: existing.active,
          is_new: false,
          session_token: rawToken,
          access_code_hash: existing.access_code_hash,
        };
        Session.set(sessionObj);
        return sessionObj;
      }

      const now = new Date().toISOString();
      const created = {
        id: genId(),
        name: finalName,
        category: cleanCat,
        neighborhood: cleanNb,
        responsible_name: anonFlag ? '' : cleanResp,
        is_anonymous: anonFlag,
        access_code_hash,
        active: true,
        is_test: false,
        created_at: now,
        updated_at: now,
      };
      list.push(created);
      writeJson(STORAGE_KEYS.restaurants, list);

      const sessionObj = {
        id: created.id,
        name: created.name,
        category: created.category,
        neighborhood: created.neighborhood,
        responsible_name: created.responsible_name,
        is_anonymous: created.is_anonymous,
        active: true,
        is_new: true,
        session_token: rawToken,
        access_code_hash,
      };
      Session.set(sessionObj);
      return sessionObj;
    },

    async getMyVotes(session) {
      if (!session || !session.id) return [];
      if (!isDemoMode) {
        const { data, error } = await supabaseClient.rpc('get_my_votes', {
          p_restaurant_id: session.id,
          p_access_code_hash: session.access_code_hash,
        });
        if (error) throw new Error(error.message || 'Falha ao carregar suas avaliações.');
        return data || [];
      }
      return readJson(STORAGE_KEYS.votes, []).filter((v) => v.restaurant_id === session.id);
    },

    async upsertVote({ session, solution_id, rating, comment, allow_comment_public }) {
      if (!session || !session.id) throw new Error('Identifique seu restaurante antes de registrar a avaliação.');
      const numericRating = Number(rating);
      if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
        throw new Error('Selecione uma nota entre 1 e 5 estrelas.');
      }
      const cleanComment = String(comment || '').trim().slice(0, 500);

      if (!isDemoMode) {
        const { data, error } = await supabaseClient.rpc('upsert_vote', {
          p_restaurant_id: session.id,
          p_access_code_hash: session.access_code_hash,
          p_solution_id: Number(solution_id),
          p_rating: numericRating,
          p_comment: cleanComment || null,
          p_allow_comment_public: Boolean(allow_comment_public),
        });
        if (error) throw new Error(error.message || 'Não foi possível salvar a avaliação.');
        return data;
      }

      const settings = await this.getSettings();
      if (!settings.voting_open) {
        throw new Error('O período de votação está encerrado no momento.');
      }

      const restaurants = readJson(STORAGE_KEYS.restaurants, []);
      const rest = restaurants.find((r) => r.id === session.id && r.active !== false);
      if (!rest || rest.access_code_hash !== session.access_code_hash) {
        throw new Error('Sessão expirada ou credencial inválida. Identifique seu restaurante novamente.');
      }

      const votes = readJson(STORAGE_KEYS.votes, []);
      const idx = votes.findIndex(
        (v) => v.restaurant_id === session.id && Number(v.solution_id) === Number(solution_id)
      );
      const now = new Date().toISOString();
      let record;
      if (idx >= 0) {
        record = {
          ...votes[idx],
          rating: numericRating,
          comment: cleanComment || null,
          allow_comment_public: Boolean(allow_comment_public),
          updated_at: now,
        };
        votes[idx] = record;
      } else {
        record = {
          id: genId(),
          restaurant_id: session.id,
          solution_id: Number(solution_id),
          rating: numericRating,
          comment: cleanComment || null,
          allow_comment_public: Boolean(allow_comment_public),
          created_at: now,
          updated_at: now,
        };
        votes.push(record);
      }
      writeJson(STORAGE_KEYS.votes, votes);
      return record;
    },

    // ------------------------- ADMINISTRAÇÃO -------------------------
    async isAdminAuthenticated() {
      if (!isDemoMode) {
        const { data } = await supabaseClient.auth.getSession();
        if (!data || !data.session) return false;
        const { data: adminRow } = await supabaseClient
          .from('admin_users')
          .select('user_id')
          .eq('user_id', data.session.user.id)
          .maybeSingle();
        return Boolean(adminRow);
      }
      return Boolean(sessionStorage.getItem(STORAGE_KEYS.demoAdminSession) === 'active');
    },

    hasDemoAdminPassphrase() {
      return Boolean(localStorage.getItem(STORAGE_KEYS.demoAdminPassHash));
    },

    async loginAdmin({ email, password }) {
      if (!isDemoMode) {
        const rawLogin = String(email || '').trim().toLowerCase();
        if (!rawLogin) throw new Error('Informe o login ou e-mail administrativo.');
        const resolvedEmail = rawLogin.includes('@') ? rawLogin : `${rawLogin}@delivery-jurere.local`;
        const { data, error } = await supabaseClient.auth.signInWithPassword({ email: resolvedEmail, password });
        if (error) throw new Error(error.message || 'Credenciais de administrador inválidas.');
        const { data: adminRow } = await supabaseClient
          .from('admin_users')
          .select('user_id')
          .eq('user_id', data.user.id)
          .maybeSingle();
        if (!adminRow) {
          await supabaseClient.auth.signOut();
          throw new Error('Este usuário não possui permissão administrativa.');
        }
        return true;
      }

      const cleanPass = String(password || '');
      if (cleanPass.length < 6) throw new Error('Defina/informe uma senha local com pelo menos 6 caracteres.');
      const hash = await hashAccessCode(`admin::${cleanPass}`);
      const stored = localStorage.getItem(STORAGE_KEYS.demoAdminPassHash);
      if (!stored) {
        localStorage.setItem(STORAGE_KEYS.demoAdminPassHash, hash);
        sessionStorage.setItem(STORAGE_KEYS.demoAdminSession, 'active');
        return true;
      }
      if (stored !== hash) {
        throw new Error('Senha administrativa local incorreta.');
      }
      sessionStorage.setItem(STORAGE_KEYS.demoAdminSession, 'active');
      return true;
    },

    async logoutAdmin() {
      if (!isDemoMode) {
        await supabaseClient.auth.signOut();
        return;
      }
      sessionStorage.removeItem(STORAGE_KEYS.demoAdminSession);
    },

    async adminGetAllData() {
      if (!(await this.isAdminAuthenticated())) {
        throw new Error('Acesso restrito a administradores autenticados.');
      }
      if (!isDemoMode) {
        const [rRes, sRes, vRes, stRes] = await Promise.all([
          supabaseClient.from('restaurants').select('id, name, category, neighborhood, responsible_name, active, created_at, updated_at').order('name'),
          supabaseClient.from('solutions').select('*').order('display_order'),
          supabaseClient.from('votes').select('*').order('updated_at', { ascending: false }),
          supabaseClient.from('survey_settings').select('*').eq('id', 1).single(),
        ]);
        if (rRes.error) throw rRes.error;
        if (sRes.error) throw sRes.error;
        if (vRes.error) throw vRes.error;
        return {
          restaurants: rRes.data || [],
          solutions: (sRes.data || []).map(normalizeSolution),
          votes: vRes.data || [],
          settings: stRes.data || { voting_open: true },
        };
      }
      return {
        restaurants: readJson(STORAGE_KEYS.restaurants, []).map(({ access_code_hash, ...r }) => r),
        solutions: readJson(STORAGE_KEYS.solutions, DEFAULT_SOLUTIONS).map(normalizeSolution),
        votes: readJson(STORAGE_KEYS.votes, []),
        settings: readJson(STORAGE_KEYS.settings, { voting_open: true }),
      };
    },

    async adminToggleVoting(isOpen) {
      if (!(await this.isAdminAuthenticated())) throw new Error('Acesso negado.');
      const now = new Date().toISOString();
      if (!isDemoMode) {
        const { error } = await supabaseClient
          .from('survey_settings')
          .update({ voting_open: Boolean(isOpen), updated_at: now })
          .eq('id', 1);
        if (error) throw error;
        return;
      }
      const settings = readJson(STORAGE_KEYS.settings, {});
      writeJson(STORAGE_KEYS.settings, { ...settings, voting_open: Boolean(isOpen), updated_at: now });
    },

    async adminSaveRestaurant(payload) {
      if (!(await this.isAdminAuthenticated())) throw new Error('Acesso negado.');
      const now = new Date().toISOString();
      if (!isDemoMode) {
        if (payload.id) {
          const updateData = {
            name: payload.name,
            category: payload.category,
            neighborhood: payload.neighborhood,
            responsible_name: payload.responsible_name || null,
            active: payload.active !== false,
          };
          if (payload.access_code) {
            updateData.access_code_hash = await hashAccessCode(payload.access_code);
          }
          const { error } = await supabaseClient.from('restaurants').update(updateData).eq('id', payload.id);
          if (error) throw error;
        } else {
          const { error } = await supabaseClient.from('restaurants').insert({
            name: payload.name,
            category: payload.category,
            neighborhood: payload.neighborhood,
            responsible_name: payload.responsible_name || null,
            access_code_hash: await hashAccessCode(payload.access_code || genId().slice(0, 8)),
            active: payload.active !== false,
          });
          if (error) throw error;
        }
        return;
      }

      const list = readJson(STORAGE_KEYS.restaurants, []);
      if (payload.id) {
        const idx = list.findIndex((r) => r.id === payload.id);
        if (idx >= 0) {
          list[idx] = {
            ...list[idx],
            name: payload.name,
            category: payload.category,
            neighborhood: payload.neighborhood,
            responsible_name: payload.responsible_name || '',
            active: payload.active !== false,
            updated_at: now,
          };
          if (payload.access_code) {
            list[idx].access_code_hash = await hashAccessCode(payload.access_code);
          }
        }
      } else {
        list.push({
          id: genId(),
          name: payload.name,
          category: payload.category,
          neighborhood: payload.neighborhood,
          responsible_name: payload.responsible_name || '',
          access_code_hash: await hashAccessCode(payload.access_code || 'jurere2027'),
          active: payload.active !== false,
          is_test: false,
          created_at: now,
          updated_at: now,
        });
      }
      writeJson(STORAGE_KEYS.restaurants, list);
    },

    async adminSaveSolution(payload) {
      if (!(await this.isAdminAuthenticated())) throw new Error('Acesso negado.');
      const now = new Date().toISOString();
      if (!isDemoMode) {
        const row = {
          id: Number(payload.id),
          code: String(payload.id).padStart(2, '0'),
          title: payload.title,
          category: payload.category,
          description: payload.description,
          complexity: payload.complexity || 'Média',
          cooperation_potential: payload.cooperation_potential || 'Alto',
          display_order: Number(payload.display_order || payload.id),
          active: payload.active !== false,
        };
        const { error } = await supabaseClient.from('solutions').upsert(row, { onConflict: 'id' });
        if (error) throw error;
        return;
      }

      const list = readJson(STORAGE_KEYS.solutions, DEFAULT_SOLUTIONS);
      const id = Number(payload.id || (Math.max(0, ...list.map((s) => s.id)) + 1));
      const idx = list.findIndex((s) => s.id === id);
      if (idx >= 0) {
        list[idx] = {
          ...list[idx],
          title: payload.title,
          category: payload.category,
          description: payload.description,
          complexity: payload.complexity || list[idx].complexity,
          cooperation_potential: payload.cooperation_potential || list[idx].cooperation_potential,
          active: payload.active !== false,
          updated_at: now,
        };
      } else {
        list.push({
          id,
          code: String(id).padStart(2, '0'),
          title: payload.title,
          category: payload.category,
          filterGroup: inferFilterGroup(payload.category),
          description: payload.description,
          how_it_works: [],
          benefits: [],
          complexity: payload.complexity || 'Média',
          cooperation_potential: payload.cooperation_potential || 'Alto',
          display_order: id,
          active: payload.active !== false,
        });
      }
      writeJson(STORAGE_KEYS.solutions, list);
    },

    async adminDeleteVote(voteId) {
      if (!(await this.isAdminAuthenticated())) throw new Error('Acesso negado.');
      if (!isDemoMode) {
        const { error } = await supabaseClient.from('votes').delete().eq('id', voteId);
        if (error) throw error;
        return;
      }
      const votes = readJson(STORAGE_KEYS.votes, []).filter((v) => v.id !== voteId);
      writeJson(STORAGE_KEYS.votes, votes);
    },

    // Dados explicitamente marcados como SIMULAÇÃO DE TESTE (acionado SOMENTE pelo usuário no modo DEMO)
    async loadDemoTestDataset() {
      if (!isDemoMode) throw new Error('Indisponível fora do modo de demonstração.');
      const restaurants = readJson(STORAGE_KEYS.restaurants, []);
      const votes = readJson(STORAGE_KEYS.votes, []);

      // Evita duplicar se já carregado
      const testRestDefs = [
        {
          id: 'test-rest-01',
          name: '[TESTE] Cantina da Praia',
          category: 'Massas / Italiana',
          neighborhood: 'Jurerê Internacional',
          responsible_name: 'Participante Teste 1',
          ratings: [5, 4, 5, 3, 5, 4, 3, 4, 3, 4, 2, 3],
          comments: {
            1: 'Reduzir a taxa percentual por entrega ajudaria muito nas massas.',
            3: 'Fácil de colocar no ar rapidamente com o cardápio próprio.',
            5: 'Cada entrega poderia divulgar nosso canal direto com QR Code.',
          },
        },
        {
          id: 'test-rest-02',
          name: '[TESTE] Brasa & Mar Burger',
          category: 'Hamburgueria',
          neighborhood: 'Jurerê Internacional',
          responsible_name: 'Participante Teste 2',
          ratings: [5, 5, 4, 2, 5, 5, 4, 4, 2, 5, 3, 2],
          comments: {
            1: 'Prioridade total para compartilhar entregadores nos horários de pico.',
            2: 'Um marketplace local com mensalidade fixa daria previsibilidade.',
            6: 'Fidelidade cruzada com outros restaurantes traz clientes novos.',
          },
        },
        {
          id: 'test-rest-03',
          name: '[TESTE] Verde Bowl Saudável',
          category: 'Saudável / Natural',
          neighborhood: 'Jurerê Tradicional',
          responsible_name: 'Participante Teste 3',
          ratings: [4, 4, 5, 5, 4, 4, 3, 3, 5, 4, 4, 5],
          comments: {
            4: 'Assinatura semanal combina perfeitamente com marmitas saudáveis.',
            9: 'Entregas programadas no almoço reduzem muito o custo logístico.',
            12: 'Atender empresas da região garante previsibilidade diária.',
          },
        },
        {
          id: 'test-rest-04',
          name: '[TESTE] Sushi Norte da Ilha',
          category: 'Japonês / Asiático',
          neighborhood: 'Jurerê Internacional',
          responsible_name: 'Participante Teste 4',
          ratings: [5, 4, 4, 2, 4, 4, 4, 5, 3, 3, 4, 2],
          comments: {
            8: 'Priorizar proximidade melhora demais o tempo de entrega do sushi.',
            11: 'Pontos em condomínios evitam atrasos nas portarias.',
          },
        },
      ];

      const testHash = await hashAccessCode('teste-demo-local');
      const now = Date.now();

      for (let ri = 0; ri < testRestDefs.length; ri++) {
        const def = testRestDefs[ri];
        if (!restaurants.some((r) => r.id === def.id)) {
          restaurants.push({
            id: def.id,
            name: def.name,
            category: def.category,
            neighborhood: def.neighborhood,
            responsible_name: def.responsible_name,
            access_code_hash: testHash,
            active: true,
            is_test: true,
            created_at: new Date(now - (4 - ri) * 86400000 * 2).toISOString(),
            updated_at: new Date(now - (4 - ri) * 86400000 * 2).toISOString(),
          });
        }
        def.ratings.forEach((rating, si) => {
          const solutionId = si + 1;
          if (!votes.some((v) => v.restaurant_id === def.id && v.solution_id === solutionId)) {
            const ts = new Date(now - (ri * 3600000 * 14) - (si * 180000)).toISOString();
            votes.push({
              id: `test-vote-${ri + 1}-${solutionId}`,
              restaurant_id: def.id,
              solution_id: solutionId,
              rating,
              comment: def.comments[solutionId] || null,
              allow_comment_public: Boolean(def.comments[solutionId]),
              is_test: true,
              created_at: ts,
              updated_at: ts,
            });
          }
        });
      }

      writeJson(STORAGE_KEYS.restaurants, restaurants);
      writeJson(STORAGE_KEYS.votes, votes);
      writeJson(STORAGE_KEYS.testDataFlag, true);
    },

    clearDemoTestDataset() {
      if (!isDemoMode) return;
      const restaurants = readJson(STORAGE_KEYS.restaurants, []).filter((r) => !r.is_test);
      const votes = readJson(STORAGE_KEYS.votes, []).filter((v) => !v.is_test);
      writeJson(STORAGE_KEYS.restaurants, restaurants);
      writeJson(STORAGE_KEYS.votes, votes);
      writeJson(STORAGE_KEYS.testDataFlag, false);
    },
  };

  global.DeliveryDB = DeliveryDB;
})(window);
