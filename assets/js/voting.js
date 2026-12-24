/* ==========================================================================
   DELIVERY INDEPENDENTE — JURERÊ INTERNACIONAL
   Página 2 — Catálogo das 12 Soluções & Sistema de Avaliação por Estrelas
   ========================================================================== */

(function () {
  'use strict';

  const STAR_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.2l2.92 5.91 6.53.95-4.72 4.6 1.11 6.5L12 17.09l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.2z"/></svg>`;

  // Conteúdo aprofundado para o modal "Ver detalhes" (sem estatísticas inventadas; exemplos explicitamente ilustrativos)
  const SOLUTION_DETAILS = {
    1: {
      vision: 'Funciona como uma cooperativa logística local: em vez de cada restaurante manter entregadores ociosos em parte do turno ou depender exclusivamente de plataformas, cinco, dez ou vinte estabelecimentos próximos compartilham uma única malha de entregas.',
      pillar: 'Operação e logística',
      idealFor: 'Restaurantes de Jurerê Internacional que já recebem (ou querem desenvolver) pedidos em canal próprio e enfrentam custo elevado ou oscilação de entregadores nos horários de pico.',
      exampleTitle: 'Exemplo ilustrativo (simulação, não garantia)',
      exampleTable: {
        headers: ['Modelo', 'Pedido hipotético de R$ 60'],
        rows: [
          ['Comissão hipotética de 20% em marketplace', 'R$ 12,00'],
          ['Tarifa logística compartilhada hipotética', 'R$ 7,00'],
          ['Diferença bruta ilustrativa por pedido', 'R$ 5,00'],
        ],
      },
      exampleNote: 'No modelo compartilhado, o restaurante paga pelo serviço de entrega — não uma comissão percentual sobre o valor da comida. Outros custos de canal próprio (pagamento e aquisição) devem ser analisados separadamente.',
      considerations: [
        'Definir SLA de tempo máximo para preservar temperatura e qualidade dos pratos ao agrupar rotas.',
        'Estabelecer regras claras de rateio, escalas de pico (sextas, fins de semana e temporada) e responsabilidade por ocorrências.',
        'Garantir conformidade trabalhista e contratual com entregadores parceiros ou cooperados.',
      ],
      nextStep: 'Rodar um piloto de 2 a 4 semanas com 5 a 10 restaurantes próximos nos horários de maior movimento, comparando custo médio por entrega e prazo real.',
    },
    2: {
      vision: 'Em vez de cada restaurante investir sozinho em um aplicativo próprio (alto custo de desenvolvimento e baixa recorrência), os estabelecimentos independentes de Jurerê Internacional compartilham uma vitrine digital coletiva, com marca e governança locais.',
      pillar: 'Aquisição e autonomia comercial',
      idealFor: 'Restaurantes de diferentes categorias (pizzarias, hamburguerias, japoneses, frutos do mar, saudáveis, cafeterias) interessados em fortalecer o comércio local e dividir custos de divulgação.',
      exampleTitle: 'Modelo comercial possível (sem comissão elevada sobre vendas)',
      exampleList: [
        'Mensalidade fixa acessível por restaurante participante.',
        'Pequena tarifa operacional por pedido para cobrir infraestrutura tecnológica.',
        'Valor da entrega pago pelo consumidor (logística própria ou compartilhada).',
        'Planos opcionais de divulgação e assinatura de benefícios para consumidores.',
      ],
      exampleNote: 'Regra central do conceito: a plataforma atua como infraestrutura coletiva — não como intermediária que retém uma porcentagem elevada de cada prato vendido.',
      considerations: [
        'Construir base de consumidores recorrentes exige investimento coordenado em marketing local e mídia compartilhada.',
        'Definir governança para que os próprios restaurantes tenham voz sobre regras, taxas e evolução do serviço.',
        'Garantir que dados, marca e relacionamento continuem sob controle dos participantes.',
      ],
      nextStep: 'Validar a demanda primeiro com um diretório/cardápio web compartilhado antes de investir em aplicativo nativo completo.',
    },
    3: {
      vision: 'Transforma o WhatsApp — canal já utilizado diariamente pelos clientes — em uma loja digital automatizada, substituindo o atendimento manual demorado por um fluxo rápido de pedido, pagamento e envio para a cozinha.',
      pillar: 'Aquisição e conversão',
      idealFor: 'Qualquer restaurante que queira começar rápido a testar vendas diretas com menor investimento inicial e maior proximidade com o cliente.',
      exampleTitle: 'Fluxo de pedido em 7 etapas',
      exampleList: [
        '1. Cliente acessa o link do restaurante (Instagram, Google, QR Code ou WhatsApp).',
        '2. Escolhe os produtos no cardápio digital atualizado.',
        '3. Personaliza adicionais, observações e combos.',
        '4. Informa endereço e confirma taxa de entrega.',
        '5. Paga antecipadamente via Pix ou cartão.',
        '6. Pedido entra automaticamente na cozinha / sistema de gestão.',
        '7. Entrega é solicitada à frota própria ou rede compartilhada.',
      ],
      exampleNote: 'A recuperação automática de carrinhos depende da viabilidade técnica da ferramenta contratada e das políticas da plataforma de mensagens.',
      considerations: [
        'O canal próprio não gera tráfego sozinho: exige divulgação contínua para atrair o consumidor.',
        'Respeitar regras de consentimento (opt-in) e LGPD antes de enviar mensagens promocionais.',
        'Integrar com a operação de cozinha para evitar redigitação e erros de pedido.',
      ],
      nextStep: 'Implantar em 1 a 2 semanas em restaurantes piloto com cardápio enxuto e pagamento Pix integrado.',
    },
    4: {
      vision: 'Troca a dependência exclusiva de pedidos avulsos por planos recorrentes semanais ou mensais, criando previsibilidade de receita e de produção para a cozinha.',
      pillar: 'Receita recorrente e fidelização',
      idealFor: 'Operações de almoço executivo, marmitas, comida saudável, refeições familiares, cafeterias e restaurantes com público residente em Jurerê.',
      exampleTitle: 'Formatos possíveis de assinatura',
      exampleList: [
        'Plano mensal de almoços (ex.: 20 refeições por mês).',
        'Pacote semanal de refeições saudáveis ou funcionais.',
        'Plano familiar com refeições programadas para várias pessoas.',
        'Assinatura de jantares práticos ou combos de fim de semana.',
      ],
      exampleNote: 'O cliente paga antecipadamente ou por recorrência e escolhe os dias/pratos conforme as regras definidas pelo restaurante.',
      considerations: [
        'Exige regras claras de pausa, troca de prato, cancelamento e validade dos créditos.',
        'Manter variedade de cardápio para evitar fadiga de consumo ao longo das semanas.',
        'Definir logística previsível (janelas fixas de entrega reduzem o custo por refeição).',
      ],
      nextStep: 'Criar um plano piloto simples para 15 a 30 clientes recorrentes atuais antes de automatizar cobranças recorrentes.',
    },
    5: {
      vision: 'Transforma cada embalagem, sacola, mesa ou material promocional em uma porta de entrada direta para o canal próprio do restaurante, incentivando a recompra fora de intermediários.',
      pillar: 'Fidelização e recompra',
      idealFor: 'Todos os restaurantes que entregam com embalagem própria e atendem clientes locais, turistas recorrentes ou hóspedes da região.',
      exampleTitle: 'O que o cliente encontra ao escanear',
      exampleList: [
        'Cardápio próprio atualizado com link direto de pedido.',
        'Programa de fidelidade e benefícios para próximas compras.',
        'Promoções exclusivas do canal direto.',
        'Histórico de pedidos e facilidade para repetir o último pedido (quando suportado pelo sistema).',
      ],
      exampleNote: 'Cada entrega vira uma oportunidade de construir relacionamento direto — com custo operacional reduzido.',
      considerations: [
        'Respeitar rigorosamente as regras contratuais aplicáveis ao canal de origem do pedido.',
        'Nunca coletar ou utilizar dados de clientes sem autorização explícita (LGPD).',
        'Garantir experiência mobile rápida ao escanear — página pesada reduz conversão.',
      ],
      nextStep: 'Produzir adesivos ou cartões com QR Code rastreável (UTM) para medir quantos clientes retornam pelo canal direto.',
    },
    6: {
      vision: 'Uma moeda de fidelidade local em que restaurantes não concorrentes se indicam mutuamente: o cliente acumula pontos em um estabelecimento participante e pode resgatar benefícios em outro da mesma rede.',
      pillar: 'Fidelização colaborativa',
      idealFor: 'Restaurantes complementares de Jurerê Internacional que desejam manter o gasto gastronômico circulando dentro do comércio local.',
      exampleTitle: 'Exemplo ilustrativo de regra de pontos',
      exampleList: [
        'Regra hipotética: a cada R$ 10 gastos em qualquer participante = 1 ponto.',
        'Ao atingir 10 pontos = benefício definido pela rede (cupom, sobremesa, desconto ou taxa reduzida).',
        'Campanhas cruzadas em datas especiais ou períodos de baixa temporada.',
      ],
      exampleNote: 'Valores e regras de resgate são ilustrativos e devem ser acordados coletivamente para equilibrar margem e compensação entre participantes.',
      considerations: [
        'Estabelecer mecanismo financeiro transparente de compensação entre o restaurante onde o ponto foi ganho e onde foi resgatado.',
        'Definir prazo de validade dos pontos e limites por compra.',
        'Centralizar a carteira em um fluxo simples (sem exigir instalação complexa pelo cliente).',
      ],
      nextStep: 'Testar uma parceria cruzada simples (cupom compartilhado) entre 3 a 5 estabelecimentos complementares antes de criar a carteira digital completa.',
    },
    7: {
      vision: 'Pequenas estruturas compartilhadas em pontos estratégicos de bairros com grande concentração de pedidos para organizar retiradas, consolidar rotas e dar apoio operacional aos entregadores.',
      pillar: 'Infraestrutura logística',
      idealFor: 'Regiões com alta densidade de pedidos em horários de pico ou restaurantes com pouco espaço físico para espera de entregadores.',
      exampleTitle: 'O que um micro-hub pode concentrar',
      exampleList: [
        'Área organizada de espera e apoio para entregadores.',
        'Bancada ou estufa de consolidação de pedidos próximos.',
        'Equipamentos de apoio e painel simples de roteirização.',
        'Ponto de retirada expressa para clientes que preferem buscar o pedido.',
      ],
      exampleNote: 'Permite reduzir deslocamentos improdutivos e melhorar o tempo de expedição em momentos de alta demanda.',
      considerations: [
        'Exige investimento em ponto físico compartilhado, higiene e controle sanitário para alimentos.',
        'Avaliar sazonalidade de Jurerê Internacional (verão vs. baixa temporada) para dimensionar custos fixos.',
        'Definir claramente a operação de recebimento e conferência para evitar trocas de pedidos.',
      ],
      nextStep: 'Mapear áreas de maior concentração de entregas dos restaurantes participantes antes de escolher qualquer endereço.',
    },
    8: {
      vision: 'Um modelo de descoberta que organiza os restaurantes pela distância real, tempo estimado de entrega e disponibilidade — em vez de dar destaque apenas a quem paga mais por publicidade interna.',
      pillar: 'Descoberta e distribuição',
      idealFor: 'Restaurantes bem localizados no bairro que querem competir com grandes redes pela agilidade e frescor da entrega.',
      exampleTitle: 'Critérios priorizados na vitrine',
      exampleList: [
        'Raio de distância entre cozinha e consumidor.',
        'Tempo estimado real de preparo + entrega.',
        'Status atualizado de disponibilidade (evita cancelamentos).',
        'Filtros claros por categoria culinária e faixa de preço.',
      ],
      exampleNote: 'Combina bem com o Marketplace regional independente (Solução 02) e com a Rede de delivery compartilhada (Solução 01).',
      considerations: [
        'Requer geolocalização confiável e atualização em tempo real do status da cozinha.',
        'Critérios de exibição devem ser transparentes para manter a confiança dos restaurantes participantes.',
      ],
      nextStep: 'Incluir filtro por proximidade e tempo estimado desde o primeiro protótipo do marketplace regional.',
    },
    9: {
      vision: 'Nem todo consumidor precisa receber a refeição imediatamente. Oferecer janelas programadas permite agrupar pedidos próximos, planejar a cozinha e otimizar cada saída de entrega.',
      pillar: 'Inteligência operacional',
      idealFor: 'Operações de almoço, marmitas, pratos elaborados, refeições em família e restaurantes com picos intensos em horários concentrados.',
      exampleTitle: 'Exemplos de janelas programadas',
      exampleList: [
        'Almoço — janela 11h30 às 12h00.',
        'Almoço — janela 12h00 às 12h30.',
        'Jantar — janela 19h00 às 19h30.',
        'Opcional: oferecer pequeno benefício ou taxa reduzida para quem escolhe horário flexível.',
      ],
      exampleNote: 'Com demanda conhecida antecipadamente, a cozinha reduz atrasos e os entregadores realizam rotas mais eficientes.',
      considerations: [
        'Estabelecer horário limite (cut-off) de pedido para cada janela de entrega.',
        'Dimensionar capacidade máxima de pedidos por faixa para cumprir rigorosamente o prazo prometido.',
        'Comunicar ao cliente o andamento da janela escolhida.',
      ],
      nextStep: 'Testar duas janelas de almoço ou jantar no canal próprio para medir adesão dos consumidores.',
    },
    10: {
      vision: 'Uma associação ou cooperativa local para negociar coletivamente insumos, embalagens, sistemas e serviços — reduzindo o custo total da operação, não apenas a comissão do delivery.',
      pillar: 'Cooperação empresarial',
      idealFor: 'Restaurantes de todos os portes em Jurerê Internacional que desejam ganhar poder de barganha sem abrir mão da independência da marca.',
      exampleTitle: 'Frentes de negociação coletiva',
      exampleList: [
        'Embalagens personalizadas ou padronizadas (sacolas, caixas, potes térmicos).',
        'Ingredientes e insumos de uso comum em maior volume.',
        'Sistemas de gestão, cardápio digital e taxas de pagamento/maquininhas.',
        'Serviços compartilhados de marketing, fotografia, jurídico/contábil e logística.',
      ],
      exampleNote: 'Em geral, apresenta boa aceitação mesmo por restaurantes que não desejam compartilhar operação de entregas.',
      considerations: [
        'Definir formato jurídico/governança (associação, grupo de compra ou cooperativa) e regras de pagamento.',
        'Garantir padronização mínima de especificações para fechar pedidos maiores com fornecedores.',
        'Manter prestação de contas transparente das cotações e condições obtidas.',
      ],
      nextStep: 'Levantar os 5 principais itens recorrentes (ex.: embalagens e taxas de pagamento) entre os restaurantes interessados e fazer cotação conjunta piloto.',
    },
    11: {
      vision: 'Pontos seguros e compartilhados de retirada instalados em condomínios residenciais, empresas ou centros comerciais, transformando dezenas de paradas individuais em uma única entrega concentrada.',
      pillar: 'Logística de última milha',
      idealFor: 'Restaurantes que atendem muitos pedidos dentro de grandes condomínios, edifícios residenciais, coworkings e polos empresariais de Jurerê.',
      exampleTitle: 'Como funciona a retirada',
      exampleList: [
        'O restaurante ou entregador deposita os pedidos agrupados no compartimento adequado (quente/frio).',
        'O sistema envia notificação automática com código individual ao consumidor.',
        'O morador ou funcionário retira seu pedido sem depender de fila em portaria.',
      ],
      exampleNote: 'Cenário ilustrativo: vários pedidos para o mesmo condomínio podem seguir em uma única rota concentrada, reduzindo tempo ocioso do entregador.',
      considerations: [
        'Negociar autorização, espaço físico, energia e manutenção com síndicos e administradoras.',
        'Garantir conservação térmica adequada e protocolo de segurança alimentar/higiene.',
        'Avaliar o custo de implantação/locação frente ao volume real de pedidos por condomínio.',
      ],
      nextStep: 'Conversar com 2 ou 3 condomínios ou centros comerciais da região para validar interesse e volume potencial antes de investir em estrutura.',
    },
    12: {
      vision: 'Contratos recorrentes entre restaurantes locais e empresas da região para fornecimento programado de refeições aos colaboradores, com escolha antecipada e entrega consolidada em um único endereço.',
      pillar: 'Vendas corporativas (B2B)',
      idealFor: 'Restaurantes com operação estruturada de almoço que desejam previsibilidade diária, menos desperdício e várias vendas em uma única rota.',
      exampleTitle: 'Exemplo ilustrativo de operação',
      exampleList: [
        'Uma empresa com dezenas de funcionários contrata um plano de almoço com um ou mais restaurantes participantes.',
        'Os colaboradores escolhem os pratos antecipadamente em um horário definido.',
        'Os restaurantes preparam exatamente a demanda confirmada.',
        'Todas as refeições seguem identificadas em uma única entrega concentrada na empresa.',
      ],
      exampleNote: 'Reduz incerteza de venda, desperdício de insumos e o custo logístico por refeição entregue.',
      considerations: [
        'Definir padrões de embalagem identificada por nome do colaborador.',
        'Acordar condições de faturamento empresarial, prazos de pagamento e nota fiscal.',
        'Garantir opções variadas (incluindo restrições alimentares comuns) para manter alta adesão.',
      ],
      nextStep: 'Mapear empresas, clínicas, escritórios e hotéis no entorno de Jurerê Internacional e apresentar proposta piloto para 1 ou 2 equipes.',
    },
  };

  let lastDetailsTrigger = null;

  let state = {
    solutions: [],
    myVotes: new Map(), // solution_id -> vote object
    draftRatings: new Map(), // solution_id -> number (unconfirmed or current)
    votingOpen: true,
    activeGroup: 'todas',
    statusFilter: 'todas',
    search: '',
  };

  function getSession() {
    return window.DeliveryDB.Session.get();
  }

  function renderParticipantBar() {
    const container = document.getElementById('participant-bar');
    if (!container) return;

    const { escapeHtml } = window.DeliveryApp;
    const session = getSession();
    const total = state.solutions.length || 12;
    const evaluatedCount = state.solutions.filter((s) => state.myVotes.has(s.id)).length;
    const pct = total ? Math.round((evaluatedCount / total) * 100) : 0;

    if (!session) {
      container.innerHTML = `
        <div class="participant-panel__top">
          <div class="participant-identity">
            <div class="participant-avatar" aria-hidden="true">?</div>
            <div class="participant-meta">
              <strong>Identifique seu restaurante para avaliar</strong>
              <span>A consulta pública é aberta. Para registrar suas notas de 1 a 5 estrelas e evitar votos duplicados, identifique seu estabelecimento.</span>
            </div>
          </div>
          <div class="participant-actions">
            <button type="button" class="btn btn-primary" id="btn-open-id-bar">Identificar restaurante</button>
          </div>
        </div>
        <div class="progress-wrap">
          <div class="progress-header">
            <span>Progresso da avaliação: 0 de ${total} soluções</span>
            <span class="tabular">0%</span>
          </div>
          <div class="progress-track" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="${total}" aria-label="Progresso de avaliação">
            <div class="progress-fill" style="width:0%"></div>
          </div>
        </div>
      `;
      container.querySelector('#btn-open-id-bar').addEventListener('click', () => window.DeliveryApp.openIdentifyModal());
      return;
    }

    const isAnon = Boolean(session.is_anonymous);
    const initials = isAnon
      ? 'A'
      : session.name
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((w) => w[0].toUpperCase())
          .join('');
    const displayName = isAnon ? 'Participação anônima' : session.name;
    const subParts = isAnon
      ? [
          session.category && session.category !== 'Não informado' ? session.category : null,
          'Identidade preservada neste navegador',
        ].filter(Boolean)
      : [session.category, session.neighborhood, session.responsible_name].filter(Boolean);

    container.innerHTML = `
      <div class="participant-panel__top">
        <div class="participant-identity">
          <div class="participant-avatar" aria-hidden="true">${escapeHtml(initials || 'R')}</div>
          <div class="participant-meta">
            <strong>${escapeHtml(displayName)} ${isAnon ? '<span class="badge badge-accent" style="vertical-align:middle;margin-left:0.25rem;">Anônimo</span>' : ''}</strong>
            <span>${escapeHtml(subParts.join(' • '))}</span>
          </div>
        </div>
        <div class="participant-actions">
          <a href="dashboard.html" class="btn btn-accent btn-sm">Ver Dashboard</a>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-switch-rest">${isAnon ? 'Identificar ou trocar' : 'Trocar restaurante'}</button>
        </div>
      </div>
      <div class="progress-wrap">
        <div class="progress-header">
          <span>Você avaliou <strong>${evaluatedCount}</strong> de <strong>${total}</strong> soluções.</span>
          <span class="tabular">${pct}%</span>
        </div>
        <div class="progress-track" role="progressbar" aria-valuenow="${evaluatedCount}" aria-valuemin="0" aria-valuemax="${total}" aria-label="Você avaliou ${evaluatedCount} de ${total} soluções">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>
      </div>
    `;

    container.querySelector('#btn-switch-rest').addEventListener('click', () => {
      window.DeliveryDB.Session.clear();
      state.myVotes.clear();
      state.draftRatings.clear();
      window.DeliveryApp.showToast('Sessão do restaurante encerrada. Identifique outro estabelecimento.', 'info');
      renderParticipantBar();
      renderSolutions();
      window.DeliveryApp.openIdentifyModal();
    });

    updateStickyProgress(evaluatedCount, total, pct);
  }

  function updateStickyProgress(evaluatedCount, total, pct) {
    const label = document.getElementById('sticky-progress-label');
    const fill = document.getElementById('sticky-progress-fill');
    const jumpBtn = document.getElementById('btn-jump-next-pending');
    const banner = document.getElementById('completion-banner');

    if (label) label.textContent = `${evaluatedCount}/${total} avaliadas (${pct}%)`;
    if (fill) fill.style.width = `${pct}%`;

    const allDone = total > 0 && evaluatedCount >= total;
    if (banner) banner.classList.toggle('is-hidden', !allDone || !getSession());
    if (jumpBtn) {
      jumpBtn.textContent = allDone ? 'Ver Dashboard' : 'Próxima pendente';
      jumpBtn.onclick = () => {
        if (allDone) {
          location.href = 'dashboard.html';
          return;
        }
        jumpToNextPending();
      };
    }
  }

  function jumpToNextPending(afterId = 0) {
    const list = state.solutions;
    const next = list.find((s) => s.id > afterId && !state.myVotes.has(s.id))
      || list.find((s) => !state.myVotes.has(s.id));
    if (!next) {
      window.DeliveryApp.showToast('Todas as soluções já foram avaliadas!', 'success');
      return;
    }
    const card = document.getElementById(`solucao-${next.id}`);
    if (!card) {
      // Se um filtro ocultou o card, limpa filtros primeiro
      state.activeGroup = 'todas';
      state.statusFilter = 'todas';
      state.search = '';
      document.querySelectorAll('[data-sol-group]').forEach((c) => c.classList.toggle('is-active', c.dataset.solGroup === 'todas'));
      const sSel = document.getElementById('sol-status-filter');
      const sInp = document.getElementById('sol-search');
      if (sSel) sSel.value = 'todas';
      if (sInp) sInp.value = '';
      renderSolutions();
    }
    const targetCard = document.getElementById(`solucao-${next.id}`);
    if (targetCard) {
      targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const firstStar = targetCard.querySelector('.star-btn:not(:disabled)');
      if (firstStar) setTimeout(() => firstStar.focus({ preventScroll: true }), 280);
    }
  }

  function updateFilterChipCounts() {
    const counts = { todas: state.solutions.length };
    state.solutions.forEach((s) => {
      counts[s.filterGroup] = (counts[s.filterGroup] || 0) + 1;
    });
    const labels = {
      todas: 'Todas',
      logistica: 'Logística & Operação',
      tecnologia: 'Tecnologia & Marketplace',
      fidelizacao: 'Fidelização & Marketing',
      recorrencia: 'Recorrência & Corporativo',
      cooperacao: 'Cooperação',
    };
    document.querySelectorAll('[data-sol-group]').forEach((chip) => {
      const grp = chip.dataset.solGroup;
      const n = counts[grp] || 0;
      chip.textContent = `${labels[grp] || grp} (${n})`;
      chip.setAttribute('aria-pressed', String(state.activeGroup === grp));
    });
  }

  function initStickyProgressObserver() {
    const anchor = document.getElementById('participant-bar');
    const sticky = document.getElementById('sticky-progress-bar');
    if (!anchor || !sticky || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        sticky.classList.toggle('is-visible', !entries[0].isIntersecting);
      },
      { threshold: 0, rootMargin: '-72px 0px 0px 0px' }
    );
    io.observe(anchor);
  }

  function filteredSolutions() {
    const q = state.search.trim().toLowerCase();
    return state.solutions.filter((sol) => {
      if (state.activeGroup !== 'todas' && sol.filterGroup !== state.activeGroup) return false;
      const isVoted = state.myVotes.has(sol.id);
      if (state.statusFilter === 'avaliadas' && !isVoted) return false;
      if (state.statusFilter === 'pendentes' && isVoted) return false;
      if (q) {
        const hay = `${sol.code} ${sol.title} ${sol.category} ${sol.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function updateStarsUI(groupEl, selectedRating, hoverRating = 0) {
    const display = hoverRating || selectedRating || 0;
    const buttons = groupEl.querySelectorAll('.star-btn');
    buttons.forEach((btn) => {
      const val = Number(btn.dataset.value);
      btn.classList.toggle('is-active', val <= selectedRating && !hoverRating);
      btn.classList.toggle('is-hover', Boolean(hoverRating) && val <= hoverRating);
      btn.setAttribute('aria-checked', String(val === selectedRating));
      btn.setAttribute('tabindex', val === (selectedRating || 1) ? '0' : '-1');
    });
    const caption = document.getElementById(`rating-caption-${groupEl.dataset.solutionId}`);
    if (caption) {
      if (display >= 1 && display <= 5) {
        caption.textContent = window.DeliveryApp.RATING_LABELS[display];
        caption.classList.add('has-value');
      } else {
        caption.textContent = 'Selecione de 1 a 5 estrelas para avaliar esta proposta.';
        caption.classList.remove('has-value');
      }
    }
  }

  function renderSolutions() {
    const grid = document.getElementById('solutions-grid');
    if (!grid) return;

    const { escapeHtml, formatDateTime } = window.DeliveryApp;
    const list = filteredSolutions();

    if (!list.length) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1 / -1;">
          <h3>Nenhuma solução encontrada</h3>
          <p>Ajuste os filtros ou a busca para visualizar todas as propostas.</p>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-reset-sol-filters">Limpar filtros</button>
        </div>
      `;
      const btn = grid.querySelector('#btn-reset-sol-filters');
      if (btn) {
        btn.addEventListener('click', () => {
          state.activeGroup = 'todas';
          state.statusFilter = 'todas';
          state.search = '';
          const searchInput = document.getElementById('sol-search');
          const statusSel = document.getElementById('sol-status-filter');
          if (searchInput) searchInput.value = '';
          if (statusSel) statusSel.value = 'todas';
          document.querySelectorAll('[data-sol-group]').forEach((c) => c.classList.toggle('is-active', c.dataset.solGroup === 'todas'));
          renderSolutions();
        });
      }
      return;
    }

    const disabledAttr = state.votingOpen ? '' : 'disabled';
    const isAnonSession = Boolean(getSession() && getSession().is_anonymous);
    updateFilterChipCounts();

    grid.innerHTML = list
      .map((sol) => {
        const vote = state.myVotes.get(sol.id);
        const currentRating = state.draftRatings.has(sol.id)
          ? state.draftRatings.get(sol.id)
          : vote
            ? Number(vote.rating)
            : 0;
        const commentVal = vote && vote.comment ? vote.comment : '';
        const allowPublic = Boolean(vote && vote.allow_comment_public);
        const hasComment = Boolean(commentVal.trim());
        const nextPendingExists = state.solutions.some((s) => s.id !== sol.id && !state.myVotes.has(s.id));

        return `
          <article class="solution-card ${vote ? 'is-voted' : ''}" id="solucao-${sol.id}" data-solution-card="${sol.id}">
            <div class="solution-card__top">
              <span class="solution-num">SOLUÇÃO ${escapeHtml(sol.code)}</span>
              <div class="solution-card__badges">
                <span class="badge badge-primary">${escapeHtml(sol.category)}</span>
                ${vote ? `<span class="badge badge-success">Avaliado • ${vote.rating}★</span>` : ''}
              </div>
            </div>

            <div>
              <h3>${escapeHtml(sol.title)}</h3>
              <p class="solution-card__summary mt-xs">${escapeHtml(sol.description)}</p>
            </div>

            <div class="solution-card__meta-row">
              <div class="solution-mini-tags">
                <span class="mini-tag">Complexidade: <strong>${escapeHtml(sol.complexity || 'Média')}</strong></span>
                <span class="mini-tag">Cooperação: <strong>${escapeHtml(sol.cooperation_potential || 'Alto')}</strong></span>
              </div>
              <button
                type="button"
                class="btn-details"
                data-open-sol-details="${sol.id}"
                aria-haspopup="dialog"
                aria-label="Ver detalhes da solução ${escapeHtml(sol.code)} — ${escapeHtml(sol.title)}"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="16" x2="12" y2="12"></line>
                  <line x1="12" y1="8" x2="12.01" y2="8"></line>
                </svg>
                Ver detalhes
              </button>
            </div>

            <div class="vote-box">
              <span class="vote-box__label" id="vote-label-${sol.id}">Sua avaliação:</span>

              <div class="star-rating" role="radiogroup" aria-labelledby="vote-label-${sol.id}" data-solution-id="${sol.id}">
                ${[1, 2, 3, 4, 5]
                  .map(
                    (n) => `
                    <button
                      type="button"
                      class="star-btn ${n <= currentRating ? 'is-active' : ''}"
                      role="radio"
                      aria-checked="${n === currentRating}"
                      aria-label="${escapeHtml(window.DeliveryApp.RATING_LABELS[n])}"
                      tabindex="${n === (currentRating || 1) ? '0' : '-1'}"
                      data-value="${n}"
                      ${disabledAttr}
                    >${STAR_SVG}</button>`
                  )
                  .join('')}
              </div>

              <div class="rating-caption ${currentRating ? 'has-value' : ''}" id="rating-caption-${sol.id}">
                ${currentRating ? escapeHtml(window.DeliveryApp.RATING_LABELS[currentRating]) : 'Toque de 1 a 5 estrelas para avaliar.'}
              </div>

              <button
                type="button"
                class="comment-toggle-btn"
                data-toggle-comment="${sol.id}"
                aria-expanded="${hasComment}"
                aria-controls="comment-drawer-${sol.id}"
              >
                <span aria-hidden="true">${hasComment ? '−' : '+'}</span>
                <span>${hasComment ? 'Editar comentário' : 'Adicionar comentário (opcional)'}</span>
              </button>

              <div class="comment-drawer ${hasComment ? 'is-open' : ''}" id="comment-drawer-${sol.id}">
                <div class="form-group">
                  <label class="form-label" for="comment-${sol.id}" style="font-size:0.82rem;">Por que essa solução seria interessante?</label>
                  <textarea
                    class="textarea"
                    id="comment-${sol.id}"
                    data-comment-input="${sol.id}"
                    maxlength="500"
                    placeholder="Compartilhe sua percepção, sugestão ou condição para participar..."
                    ${disabledAttr}
                  >${escapeHtml(commentVal)}</textarea>
                  <span class="char-counter tabular" id="char-count-${sol.id}">${commentVal.length}/500</span>
                </div>

                <label class="checkbox-row">
                  <input type="checkbox" id="pub-comment-${sol.id}" ${allowPublic ? 'checked' : ''} ${disabledAttr}>
                  <span>${isAnonSession ? 'Autorizo exibir este comentário de forma anônima no dashboard.' : 'Autorizo exibir este comentário no relatório do meu restaurante.'}</span>
                </label>
              </div>

              <div class="vote-footer-row">
                <div>
                  ${
                    vote
                      ? `<span class="vote-status-msg">✓ Salvo em ${escapeHtml(formatDateTime(vote.updated_at || vote.created_at))}</span>`
                      : `<span class="text-muted-sm">Ainda não avaliada</span>`
                  }
                </div>
                <div class="cluster-wrap">
                  ${
                    vote && nextPendingExists
                      ? `<button type="button" class="btn btn-ghost btn-sm" data-next-pending="${sol.id}">Próxima pendente →</button>`
                      : ''
                  }
                  <button
                    type="button"
                    class="btn ${vote ? 'btn-accent' : 'btn-primary'} btn-sm"
                    data-submit-vote="${sol.id}"
                    ${disabledAttr}
                  >${vote ? 'Atualizar avaliação' : 'Registrar avaliação'}</button>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    bindCardInteractions(grid);
  }

  function ensureSolutionDetailsModal() {
    let backdrop = document.getElementById('solution-details-backdrop');
    if (backdrop) return backdrop;

    backdrop = document.createElement('div');
    backdrop.id = 'solution-details-backdrop';
    backdrop.className = 'modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'sol-details-title');

    backdrop.innerHTML = `
      <div class="modal modal--wide">
        <div class="modal-handle" aria-hidden="true"></div>
        <div class="modal__header">
          <div style="min-width:0;">
            <div class="sol-modal-meta" id="sol-details-meta"></div>
            <h2 id="sol-details-title" style="font-size:clamp(1.2rem,1.05rem+0.6vw,1.6rem);"></h2>
          </div>
          <button type="button" class="modal__close" data-close-sol-details aria-label="Fechar detalhes da solução">✕</button>
        </div>
        <div class="modal__body" id="sol-details-body"></div>
        <div class="modal__footer">
          <button type="button" class="btn btn-secondary" data-close-sol-details>Fechar</button>
          <button type="button" class="btn btn-primary" id="btn-sol-details-rate">Avaliar esta solução</button>
        </div>
      </div>
    `;

    document.body.appendChild(backdrop);
    if (window.DeliveryApp.trapFocus) window.DeliveryApp.trapFocus(backdrop);

    const closeModal = () => {
      backdrop.classList.remove('is-open');
      if (lastDetailsTrigger && typeof lastDetailsTrigger.focus === 'function') {
        lastDetailsTrigger.focus();
      }
      lastDetailsTrigger = null;
    };

    backdrop.querySelectorAll('[data-close-sol-details]').forEach((btn) => {
      btn.addEventListener('click', closeModal);
    });

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && backdrop.classList.contains('is-open')) {
        closeModal();
      }
    });

    backdrop.querySelector('#btn-sol-details-rate').addEventListener('click', () => {
      const targetId = Number(backdrop.dataset.activeSolutionId);
      closeModal();
      const card = document.getElementById(`solucao-${targetId}`);
      if (card) {
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const firstStar = card.querySelector('.star-btn:not(:disabled)');
        if (firstStar) setTimeout(() => firstStar.focus({ preventScroll: true }), 260);
      }
    });

    return backdrop;
  }

  function openSolutionDetailsModal(solId, triggerEl) {
    const sol = state.solutions.find((s) => Number(s.id) === Number(solId));
    if (!sol) return;

    const { escapeHtml } = window.DeliveryApp;
    const backdrop = ensureSolutionDetailsModal();
    const extra = SOLUTION_DETAILS[sol.id] || {};
    const vote = state.myVotes.get(sol.id);

    lastDetailsTrigger = triggerEl || null;
    backdrop.dataset.activeSolutionId = String(sol.id);

    const metaEl = backdrop.querySelector('#sol-details-meta');
    metaEl.innerHTML = `
      <span class="solution-num">SOLUÇÃO ${escapeHtml(sol.code)}</span>
      <span class="badge badge-primary">${escapeHtml(sol.category)}</span>
      ${extra.pillar ? `<span class="badge badge-neutral">${escapeHtml(extra.pillar)}</span>` : ''}
      ${vote ? `<span class="badge badge-success">Sua nota: ${vote.rating}★</span>` : ''}
    `;

    backdrop.querySelector('#sol-details-title').textContent = sol.title;

    const howItems = (sol.how_it_works || []).map((t) => `<li>${escapeHtml(t)}</li>`).join('');
    const benItems = (sol.benefits || []).map((t) => `<li>${escapeHtml(t)}</li>`).join('');

    let exampleHtml = '';
    if (extra.exampleTable) {
      const thead = extra.exampleTable.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('');
      const tbody = extra.exampleTable.rows
        .map((row) => `<tr><td>${escapeHtml(row[0])}</td><td class="tabular"><strong>${escapeHtml(row[1])}</strong></td></tr>`)
        .join('');
      exampleHtml = `
        <div class="sol-modal-section sol-modal-section--accent">
          <h4>${escapeHtml(extra.exampleTitle || 'Exemplo ilustrativo')}</h4>
          <div class="mini-table-wrap">
            <table class="mini-table">
              <thead><tr>${thead}</tr></thead>
              <tbody>${tbody}</tbody>
            </table>
          </div>
          ${extra.exampleNote ? `<p>${escapeHtml(extra.exampleNote)}</p>` : ''}
        </div>
      `;
    } else if (extra.exampleList && extra.exampleList.length) {
      exampleHtml = `
        <div class="sol-modal-section sol-modal-section--accent">
          <h4>${escapeHtml(extra.exampleTitle || 'Como funciona em detalhe')}</h4>
          <ul>${extra.exampleList.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
          ${extra.exampleNote ? `<p>${escapeHtml(extra.exampleNote)}</p>` : ''}
        </div>
      `;
    }

    const considerationsHtml = extra.considerations && extra.considerations.length
      ? `
        <div class="sol-modal-section sol-modal-section--caution">
          <h4>Pontos de atenção e requisitos</h4>
          <ul>${extra.considerations.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
        </div>
      `
      : '';

    const bodyEl = backdrop.querySelector('#sol-details-body');
    bodyEl.innerHTML = `
      <p style="font-size:0.96rem;color:var(--color-text);line-height:1.6;">
        ${escapeHtml(extra.vision || sol.description)}
      </p>

      <div class="sol-modal-kpis">
        <div class="metric-chip">
          <span>Complexidade estimada</span>
          <strong>${escapeHtml(sol.complexity || 'Média')}</strong>
        </div>
        <div class="metric-chip">
          <span>Potencial de cooperação</span>
          <strong>${escapeHtml(sol.cooperation_potential || 'Alto')}</strong>
        </div>
        <div class="metric-chip">
          <span>Categoria</span>
          <strong>${escapeHtml(sol.category)}</strong>
        </div>
      </div>

      <div class="sol-modal-grid">
        <div class="sol-modal-section">
          <h4>Como funcionaria na prática</h4>
          <ul>${howItems || '<li>A detalhar em conjunto com os restaurantes participantes.</li>'}</ul>
        </div>
        <div class="sol-modal-section">
          <h4>Benefícios esperados</h4>
          <ul>${benItems || '<li>Maior autonomia e eficiência operacional.</li>'}</ul>
        </div>
      </div>

      ${exampleHtml}

      ${
        extra.idealFor
          ? `<div class="sol-modal-section">
              <h4>Ideal para</h4>
              <p>${escapeHtml(extra.idealFor)}</p>
            </div>`
          : ''
      }

      ${considerationsHtml}

      ${
        extra.nextStep
          ? `<div class="sol-modal-section">
              <h4>Próximo passo sugerido (validação rápida)</h4>
              <p>${escapeHtml(extra.nextStep)}</p>
            </div>`
          : ''
      }
    `;

    const rateBtn = backdrop.querySelector('#btn-sol-details-rate');
    rateBtn.textContent = vote ? `Alterar avaliação (${vote.rating}★)` : 'Avaliar esta solução';

    backdrop.classList.add('is-open');
    const closeBtn = backdrop.querySelector('.modal__close');
    if (closeBtn) setTimeout(() => closeBtn.focus(), 60);
  }

  function bindCardInteractions(grid) {
    // Toggle do drawer de comentário
    grid.querySelectorAll('[data-toggle-comment]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const solId = btn.dataset.toggleComment;
        const drawer = document.getElementById(`comment-drawer-${solId}`);
        if (!drawer) return;
        const open = drawer.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', String(open));
        const sign = btn.querySelector('span');
        if (sign) sign.textContent = open ? '−' : '+';
        if (open) {
          const ta = document.getElementById(`comment-${solId}`);
          if (ta) setTimeout(() => ta.focus(), 60);
        }
      });
    });

    // Ir para próxima pendente
    grid.querySelectorAll('[data-next-pending]').forEach((btn) => {
      btn.addEventListener('click', () => jumpToNextPending(Number(btn.dataset.nextPending)));
    });

    // Modal "Ver detalhes"
    grid.querySelectorAll('[data-open-sol-details]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openSolutionDetailsModal(Number(btn.dataset.openSolDetails), btn);
      });
    });

    // Interações das estrelas (clique, hover, teclado)
    grid.querySelectorAll('.star-rating').forEach((group) => {
      const solId = Number(group.dataset.solutionId);
      const btns = Array.from(group.querySelectorAll('.star-btn'));

      btns.forEach((btn, idx) => {
        btn.addEventListener('mouseenter', () => {
          if (btn.disabled) return;
          updateStarsUI(group, state.draftRatings.get(solId) || 0, Number(btn.dataset.value));
        });

        btn.addEventListener('click', () => {
          if (btn.disabled) return;
          const val = Number(btn.dataset.value);
          state.draftRatings.set(solId, val);
          updateStarsUI(group, val, 0);
        });

        btn.addEventListener('keydown', (e) => {
          if (btn.disabled) return;
          let nextIdx = -1;
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') nextIdx = Math.min(4, idx + 1);
          else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') nextIdx = Math.max(0, idx - 1);
          else if (e.key === 'Home') nextIdx = 0;
          else if (e.key === 'End') nextIdx = 4;

          if (nextIdx >= 0) {
            e.preventDefault();
            const val = nextIdx + 1;
            state.draftRatings.set(solId, val);
            updateStarsUI(group, val, 0);
            btns[nextIdx].focus();
          } else if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            const val = Number(btn.dataset.value);
            state.draftRatings.set(solId, val);
            updateStarsUI(group, val, 0);
          }
        });
      });

      group.addEventListener('mouseleave', () => {
        const selected = state.draftRatings.get(solId) || 0;
        updateStarsUI(group, selected, 0);
      });
    });

    // Contador de caracteres
    grid.querySelectorAll('[data-comment-input]').forEach((ta) => {
      const solId = ta.dataset.commentInput;
      const counter = document.getElementById(`char-count-${solId}`);
      ta.addEventListener('input', () => {
        if (counter) counter.textContent = `${ta.value.length}/500`;
      });
    });

    // Registro / atualização de avaliação
    grid.querySelectorAll('[data-submit-vote]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const solId = Number(btn.dataset.submitVote);
        const session = getSession();

        if (!state.votingOpen) {
          window.DeliveryApp.showToast('O período de votação está encerrado no momento.', 'error');
          return;
        }

        if (!session) {
          window.DeliveryApp.showToast('Identifique seu restaurante antes de registrar a avaliação.', 'info');
          window.DeliveryApp.openIdentifyModal();
          return;
        }

        const existing = state.myVotes.get(solId);
        const rating = state.draftRatings.has(solId)
          ? state.draftRatings.get(solId)
          : existing
            ? Number(existing.rating)
            : 0;

        if (rating < 1 || rating > 5) {
          window.DeliveryApp.showToast('Selecione de 1 a 5 estrelas antes de confirmar.', 'error');
          const firstStar = grid.querySelector(`.star-rating[data-solution-id="${solId}"] .star-btn`);
          if (firstStar) firstStar.focus();
          return;
        }

        const comment = (document.getElementById(`comment-${solId}`) || {}).value || '';
        const allowPublic = Boolean((document.getElementById(`pub-comment-${solId}`) || {}).checked);

        btn.disabled = true;
        const originalText = btn.textContent;
        btn.textContent = 'Salvando...';

        try {
          const saved = await window.DeliveryDB.upsertVote({
            session,
            solution_id: solId,
            rating,
            comment,
            allow_comment_public: allowPublic,
          });
          state.myVotes.set(solId, saved);
          state.draftRatings.set(solId, Number(saved.rating));
          window.DeliveryApp.showToast(
            existing ? 'Avaliação atualizada com sucesso!' : 'Avaliação registrada com sucesso!',
            'success'
          );
          renderParticipantBar();
          renderSolutions();
          const savedCard = document.getElementById(`solucao-${solId}`);
          if (savedCard) {
            savedCard.classList.add('just-saved');
            setTimeout(() => savedCard.classList.remove('just-saved'), 600);
          }
          window.dispatchEvent(new CustomEvent('dij:votes-updated', { detail: { source: 'voting' } }));
        } catch (err) {
          window.DeliveryApp.showToast(err.message || 'Não foi possível salvar sua avaliação.', 'error');
          btn.disabled = false;
          btn.textContent = originalText;
        }
      });
    });
  }

  async function loadData() {
    try {
      const [solutions, settings] = await Promise.all([
        window.DeliveryDB.getSolutions(false),
        window.DeliveryDB.getSettings(),
      ]);
      state.solutions = solutions;
      state.votingOpen = settings ? settings.voting_open !== false : true;

      const session = getSession();
      state.myVotes.clear();
      if (session) {
        try {
          const myVotes = await window.DeliveryDB.getMyVotes(session);
          myVotes.forEach((v) => {
            state.myVotes.set(Number(v.solution_id), v);
            state.draftRatings.set(Number(v.solution_id), Number(v.rating));
          });
        } catch {
          window.DeliveryDB.Session.clear();
          window.DeliveryApp.showToast('Sessão expirada. Por favor, identifique seu restaurante novamente.', 'info');
        }
      }
    } catch (err) {
      window.DeliveryApp.showToast('Erro ao carregar as soluções.', 'error');
      console.error(err);
    }

    renderParticipantBar();
    renderSolutions();
  }

  function bindFilters() {
    document.querySelectorAll('[data-sol-group]').forEach((chip) => {
      chip.addEventListener('click', () => {
        state.activeGroup = chip.dataset.solGroup;
        document.querySelectorAll('[data-sol-group]').forEach((c) => c.classList.toggle('is-active', c === chip));
        renderSolutions();
      });
    });

    const searchInput = document.getElementById('sol-search');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        state.search = searchInput.value;
        renderSolutions();
      });
    }

    const statusSelect = document.getElementById('sol-status-filter');
    if (statusSelect) {
      statusSelect.addEventListener('change', () => {
        state.statusFilter = statusSelect.value;
        renderSolutions();
      });
    }
  }

  function buildSolutionsPrintReport() {
    const container = document.getElementById('solutions-print-report');
    if (!container || !state.solutions.length) return;

    const { escapeHtml, formatDateTime } = window.DeliveryApp;
    const session = getSession();
    const generatedAt = formatDateTime(new Date().toISOString());
    const participantLine = session
      ? session.is_anonymous
        ? `Participante: Anônimo${session.category && session.category !== 'Não informado' ? ` (${session.category})` : ''}`
        : `Restaurante: ${session.name} (${session.category})`
      : 'Documento de consulta pública (sem identificação selecionada)';

    // Parte 1: Resumo em cards (todas as 12 soluções)
    const summaryCardsHtml = state.solutions
      .map((sol) => {
        const vote = state.myVotes.get(sol.id);
        return `
          <article class="spr-summary-card">
            <div class="spr-summary-card__top">
              <span class="spr-code">SOLUÇÃO ${escapeHtml(sol.code)}</span>
              <span class="spr-cat">${escapeHtml(sol.category)}</span>
            </div>
            <h3>${escapeHtml(sol.title)}</h3>
            <p>${escapeHtml(sol.description)}</p>
            <div class="spr-summary-card__meta">
              <span>Complexidade: <strong>${escapeHtml(sol.complexity || 'Média')}</strong></span>
              <span>Cooperação: <strong>${escapeHtml(sol.cooperation_potential || 'Alto')}</strong></span>
              ${vote ? `<span class="spr-vote">Sua nota: <strong>${vote.rating}★</strong></span>` : ''}
            </div>
          </article>
        `;
      })
      .join('');

    // Parte 2: Fichas completas detalhadas (mesmos dados do modal "Ver detalhes")
    const detailedHtml = state.solutions
      .map((sol) => {
        const extra = SOLUTION_DETAILS[sol.id] || {};
        const vote = state.myVotes.get(sol.id);
        const howItems = (sol.how_it_works || []).map((t) => `<li>${escapeHtml(t)}</li>`).join('');
        const benItems = (sol.benefits || []).map((t) => `<li>${escapeHtml(t)}</li>`).join('');

        let exampleHtml = '';
        if (extra.exampleTable) {
          const thead = extra.exampleTable.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('');
          const tbody = extra.exampleTable.rows
            .map((row) => `<tr><td>${escapeHtml(row[0])}</td><td class="tabular"><strong>${escapeHtml(row[1])}</strong></td></tr>`)
            .join('');
          exampleHtml = `
            <div class="spr-box spr-box--accent">
              <h4>${escapeHtml(extra.exampleTitle || 'Exemplo ilustrativo')}</h4>
              <table class="spr-table">
                <thead><tr>${thead}</tr></thead>
                <tbody>${tbody}</tbody>
              </table>
              ${extra.exampleNote ? `<p>${escapeHtml(extra.exampleNote)}</p>` : ''}
            </div>
          `;
        } else if (extra.exampleList && extra.exampleList.length) {
          exampleHtml = `
            <div class="spr-box spr-box--accent">
              <h4>${escapeHtml(extra.exampleTitle || 'Como funciona em detalhe')}</h4>
              <ul>${extra.exampleList.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
              ${extra.exampleNote ? `<p>${escapeHtml(extra.exampleNote)}</p>` : ''}
            </div>
          `;
        }

        const considerationsHtml = extra.considerations && extra.considerations.length
          ? `
            <div class="spr-box spr-box--caution">
              <h4>Pontos de atenção e requisitos</h4>
              <ul>${extra.considerations.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
            </div>
          `
          : '';

        return `
          <article class="spr-detail-card">
            <header class="spr-detail-header">
              <div class="spr-summary-card__top">
                <span class="spr-code">SOLUÇÃO ${escapeHtml(sol.code)}</span>
                <span class="spr-cat">${escapeHtml(sol.category)}${extra.pillar ? ` • ${escapeHtml(extra.pillar)}` : ''}</span>
                ${vote ? `<span class="spr-vote">Nota registrada: <strong>${vote.rating}★</strong></span>` : ''}
              </div>
              <h3>${escapeHtml(sol.title)}</h3>
              <p class="spr-vision">${escapeHtml(extra.vision || sol.description)}</p>
            </header>

            <div class="spr-kpis">
              <div><span>Complexidade estimada</span><strong>${escapeHtml(sol.complexity || 'Média')}</strong></div>
              <div><span>Potencial de cooperação</span><strong>${escapeHtml(sol.cooperation_potential || 'Alto')}</strong></div>
              <div><span>Categoria</span><strong>${escapeHtml(sol.category)}</strong></div>
            </div>

            <div class="spr-two-col">
              <div class="spr-box">
                <h4>Como funcionaria na prática</h4>
                <ul>${howItems || '<li>A detalhar em conjunto com os restaurantes participantes.</li>'}</ul>
              </div>
              <div class="spr-box">
                <h4>Benefícios esperados</h4>
                <ul>${benItems || '<li>Maior autonomia e eficiência operacional.</li>'}</ul>
              </div>
            </div>

            ${exampleHtml}

            ${extra.idealFor ? `<div class="spr-box"><h4>Ideal para</h4><p>${escapeHtml(extra.idealFor)}</p></div>` : ''}

            ${considerationsHtml}

            ${extra.nextStep ? `<div class="spr-box"><h4>Próximo passo sugerido (validação rápida)</h4><p>${escapeHtml(extra.nextStep)}</p></div>` : ''}

            ${
              vote && vote.comment
                ? `<div class="spr-box spr-box--accent"><h4>Comentário registrado</h4><p>“${escapeHtml(vote.comment)}”</p></div>`
                : ''
            }
          </article>
        `;
      })
      .join('');

    container.innerHTML = `
      <header class="spr-cover">
        <h1>Delivery Independente — Jurerê Internacional</h1>
        <p class="spr-cover__sub">Catálogo Executivo das ${state.solutions.length} Soluções Propostas</p>
        <p class="spr-cover__slogan">“Mais autonomia para os restaurantes. Mais liberdade para o consumidor. Um delivery mais inteligente.”</p>
        <p class="spr-cover__meta">Gerado em: ${escapeHtml(generatedAt)} • ${escapeHtml(participantLine)}</p>
      </header>

      <section class="spr-section">
        <h2 class="spr-section-title">Parte 1 — Resumo das ${state.solutions.length} soluções</h2>
        <div class="spr-summary-grid">${summaryCardsHtml}</div>
      </section>

      <section class="spr-section spr-section--details">
        <h2 class="spr-section-title">Parte 2 — Soluções detalhadas</h2>
        <div class="spr-detail-list">${detailedHtml}</div>
      </section>
    `;

    document.body.classList.add('printing-solutions');
  }

  function cleanupSolutionsPrintReport() {
    document.body.classList.remove('printing-solutions');
    const container = document.getElementById('solutions-print-report');
    if (container) container.innerHTML = '';
  }

  function exportSolutionsPDF() {
    if (!state.solutions.length) {
      window.DeliveryApp.showToast('Aguarde o carregamento das soluções antes de exportar.', 'info');
      return;
    }
    buildSolutionsPrintReport();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.print();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!document.getElementById('solutions-grid')) return;
    bindFilters();
    initStickyProgressObserver();
    loadData();

    const exportBtn = document.getElementById('btn-export-solutions-pdf');
    if (exportBtn) {
      exportBtn.addEventListener('click', exportSolutionsPDF);
    }
    window.addEventListener('beforeprint', () => {
      if (!document.body.classList.contains('printing-solutions')) {
        buildSolutionsPrintReport();
      }
    });
    window.addEventListener('afterprint', cleanupSolutionsPrintReport);

    window.addEventListener('dij:session-changed', () => loadData());
    window.addEventListener('dij:settings-changed', () => loadData());
    window.addEventListener('dij:votes-updated', (e) => {
      if (e && e.detail && e.detail.source === 'voting') return;
      loadData();
    });
  });
})();
