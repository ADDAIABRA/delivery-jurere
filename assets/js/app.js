/* ==========================================================================
   DELIVERY INDEPENDENTE — JURERÊ INTERNACIONAL
   Núcleo compartilhado: UI, Segurança/Sanitização, Navegação, Identificação e Admin
   ========================================================================== */

(function (global) {
  'use strict';

  const RATING_LABELS = {
    1: '1 estrela — Pouco interessante',
    2: '2 estrelas — Interesse baixo',
    3: '3 estrelas — Interesse moderado',
    4: '4 estrelas — Muito interessante',
    5: '5 estrelas — Prioridade máxima para implementação',
  };

  const RESTAURANT_CATEGORIES = [
    'Pizzaria',
    'Hamburgueria',
    'Japonês / Asiático',
    'Frutos do Mar',
    'Cozinha Contemporânea',
    'Massas / Italiana',
    'Saudável / Natural',
    'Marmitas / Executivos',
    'Cafeteria / Padaria',
    'Confeitaria / Sobremesas',
    'Churrascaria / Carnes',
    'Outro',
  ];

  const NEIGHBORHOODS = [
    'Jurerê Internacional',
    'Jurerê Tradicional',
    'Daniela',
    'Canasvieiras',
    'Cachoeira do Bom Jesus',
    'Santo Antônio de Lisboa',
    'Outro — Norte da Ilha',
  ];

  // Proteção XSS: escapa caracteres HTML
  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatCurrency(value) {
    const num = Number(value) || 0;
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
  }

  function formatCurrencyCompact(value) {
    const num = Number(value) || 0;
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(num);
  }

  function formatNumber(value, decimals = 0) {
    return new Intl.NumberFormat('pt-BR', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(Number(value) || 0);
  }

  function formatPercent(value, decimals = 1) {
    return `${formatNumber(value, decimals)}%`;
  }

  function formatDateTime(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  }

  function formatDateOnly(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(d);
  }

  // Toast acessível
  function ensureToastContainer() {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      container.setAttribute('aria-atomic', 'true');
      document.body.appendChild(container);
    }
    return container;
  }

  function showToast(message, type = 'info') {
    const container = ensureToastContainer();
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
    toast.innerHTML = `
      <span>${escapeHtml(message)}</span>
      <button type="button" class="btn-ghost" style="color:#FFF8E7;padding:0.15rem 0.4rem;min-height:28px;" aria-label="Fechar aviso">✕</button>
    `;
    const closeBtn = toast.querySelector('button');
    closeBtn.addEventListener('click', () => toast.remove());
    container.appendChild(toast);
    setTimeout(() => {
      if (toast.isConnected) toast.remove();
    }, 4500);
  }

  // Navegação mobile e reveal on scroll
  function initNavigation() {
    const toggle = document.querySelector('.nav-toggle');
    const nav = document.querySelector('.site-nav');
    if (!toggle || !nav) return;

    const closeNav = () => {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    };

    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });

    nav.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', closeNav);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        closeNav();
        toggle.focus();
      }
    });

    document.addEventListener('click', (e) => {
      if (nav.classList.contains('is-open') && !nav.contains(e.target) && !toggle.contains(e.target)) {
        closeNav();
      }
    });
  }

  function initScrollReveal() {
    const nodes = document.querySelectorAll('.reveal');
    if (!nodes.length) return;
    if (!('IntersectionObserver' in global)) {
      nodes.forEach((n) => n.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );
    nodes.forEach((n) => io.observe(n));
  }

  // Banners globais (DEMO mode / Votação encerrada / Dados de teste)
  async function renderSystemBanners() {
    const slot = document.getElementById('system-banners');
    if (!slot || !global.DeliveryDB) return;

    const parts = [];

    if (global.DeliveryDB.isDemoMode) {
      parts.push(`
        <div class="status-banner" role="note">
          <div class="container status-banner__inner">
            <div class="status-banner__text">
              <svg class="status-banner__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              <span><strong>Modo de demonstração:</strong> os dados estão armazenados apenas neste navegador e ainda não são compartilhados entre restaurantes.</span>
            </div>
          </div>
        </div>
      `);
    }

    if (global.DeliveryDB.isDemoMode && global.DeliveryDB.hasDemoTestData()) {
      parts.push(`
        <div class="status-banner status-banner--test" role="note">
          <div class="container status-banner__inner">
            <div class="status-banner__text">
              <svg class="status-banner__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                <line x1="12" y1="9" x2="12" y2="13"></line>
                <line x1="12" y1="17" x2="12.01" y2="17"></line>
              </svg>
              <span><strong>Exibindo dados simulados de teste ([TESTE]).</strong> Eles não representam resultados reais de restaurantes.</span>
            </div>
            <div class="status-banner__actions">
              <button type="button" class="btn btn-secondary btn-sm" id="btn-banner-clear-test">Limpar dados de teste</button>
            </div>
          </div>
        </div>
      `);
    }

    try {
      const settings = await global.DeliveryDB.getSettings();
      if (settings && settings.voting_open === false) {
        parts.push(`
          <div class="status-banner status-banner--closed" role="status">
            <div class="container status-banner__inner">
              <div class="status-banner__text">
                <svg class="status-banner__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
                <span><strong>Pesquisa temporariamente encerrada:</strong> os resultados permanecem disponíveis para consulta no Dashboard, mas novos votos estão bloqueados.</span>
              </div>
            </div>
          </div>
        `);
      }
    } catch {
      // Silencioso caso não consiga consultar settings neste momento
    }

    slot.innerHTML = parts.join('');

    const clearBtn = document.getElementById('btn-banner-clear-test');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        global.DeliveryDB.clearDemoTestDataset();
        showToast('Dados simulados removidos com sucesso.', 'success');
        renderSystemBanners();
        global.dispatchEvent(new CustomEvent('dij:votes-updated'));
      });
    }
  }

  // Focus trap acessível para modais
  function trapFocus(modalEl) {
    modalEl.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab' || !modalEl.classList.contains('is-open')) return;
      const focusable = Array.from(
        modalEl.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])')
      ).filter((el) => el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  // ------------------------- MODAL DE IDENTIFICAÇÃO -------------------------
  function ensureIdentifyModal() {
    let backdrop = document.getElementById('identify-modal-backdrop');
    if (backdrop) return backdrop;

    backdrop = document.createElement('div');
    backdrop.id = 'identify-modal-backdrop';
    backdrop.className = 'modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'identify-modal-title');

    const catOptions = RESTAURANT_CATEGORIES.map(
      (c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`
    ).join('');

    backdrop.innerHTML = `
      <div class="modal">
        <div class="modal-handle" aria-hidden="true"></div>
        <div class="modal__header">
          <div>
            <h2 id="identify-modal-title" style="font-size:1.35rem;">Identificação para avaliação</h2>
            <p style="font-size:0.87rem;margin-top:0.2rem;">Informe seu restaurante ou escolha participar de forma anônima. Não solicitamos CPF nem dados financeiros.</p>
          </div>
          <button type="button" class="modal__close" data-close-identify aria-label="Fechar identificação">✕</button>
        </div>

        <form id="identify-form" class="modal__body" novalidate>
          <label class="anon-toggle-card" id="id-anon-card" for="id-is-anonymous">
            <input type="checkbox" id="id-is-anonymous" name="is_anonymous">
            <div>
              <strong>Votar de forma anônima</strong>
              <span>Seu nome e o nome do restaurante não serão solicitados nem exibidos. Suas notas ficam vinculadas apenas a este navegador para evitar duplicidade.</span>
            </div>
          </label>

          <div id="id-identified-fields" style="display:flex;flex-direction:column;gap:0.95rem;">
            <div class="form-group">
              <label class="form-label" for="id-rest-name">Nome do restaurante *</label>
              <input class="input" id="id-rest-name" name="name" type="text" required minlength="2" maxlength="120" placeholder="Ex.: Cantina Jurerê">
            </div>

            <div class="form-group">
              <label class="form-label" for="id-rest-responsible">Identificação do responsável (opcional)</label>
              <input class="input" id="id-rest-responsible" name="responsible_name" type="text" maxlength="100" placeholder="Ex.: Ana Silva — Sócia / Gerente">
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="id-rest-category" id="id-rest-category-label">Categoria do estabelecimento *</label>
            <select class="select" id="id-rest-category" name="category" required>
              <option value="">Selecione...</option>
              ${catOptions}
            </select>
            <span class="form-hint" id="id-rest-category-hint" style="display:none;">Opcional no modo anônimo — ajuda apenas a agrupar os resultados por perfil no dashboard.</span>
          </div>

          <label class="checkbox-row">
            <input type="checkbox" id="id-lgpd-consent" required>
            <span>Concordo com o registro das avaliações para consolidação desta pesquisa coletiva, em conformidade com os princípios da LGPD.</span>
          </label>

          <p id="identify-error" class="callout callout--primary" style="display:none;color:var(--color-primary-dark);font-weight:600;" role="alert"></p>

          <div class="modal__footer">
            <button type="button" class="btn btn-secondary" data-close-identify>Cancelar</button>
            <button type="submit" class="btn btn-primary" id="btn-identify-submit">Confirmar e começar a avaliar</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(backdrop);
    trapFocus(backdrop);

    const closeModal = () => {
      backdrop.classList.remove('is-open');
    };

    backdrop.querySelectorAll('[data-close-identify]').forEach((btn) => btn.addEventListener('click', closeModal));
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && backdrop.classList.contains('is-open')) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && backdrop.classList.contains('is-open')) closeModal();
    });

    const form = backdrop.querySelector('#identify-form');
    const errEl = backdrop.querySelector('#identify-error');
    const submitBtn = backdrop.querySelector('#btn-identify-submit');
    const anonCheck = backdrop.querySelector('#id-is-anonymous');
    const anonCard = backdrop.querySelector('#id-anon-card');
    const idFields = backdrop.querySelector('#id-identified-fields');
    const nameInput = backdrop.querySelector('#id-rest-name');
    const catSelect = backdrop.querySelector('#id-rest-category');
    const catLabel = backdrop.querySelector('#id-rest-category-label');
    const catHint = backdrop.querySelector('#id-rest-category-hint');

    const syncAnonUI = () => {
      const isAnon = anonCheck.checked;
      anonCard.classList.toggle('is-checked', isAnon);
      idFields.style.display = isAnon ? 'none' : 'flex';
      nameInput.required = !isAnon;
      catSelect.required = !isAnon;
      catLabel.textContent = isAnon
        ? 'Categoria do estabelecimento (opcional)'
        : 'Categoria do estabelecimento *';
      catHint.style.display = isAnon ? 'block' : 'none';
      submitBtn.textContent = isAnon
        ? 'Continuar de forma anônima'
        : 'Confirmar e começar a avaliar';
      errEl.style.display = 'none';
    };

    anonCheck.addEventListener('change', syncAnonUI);
    backdrop._syncAnonUI = syncAnonUI;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      errEl.style.display = 'none';

      const is_anonymous = anonCheck.checked;
      const name = form.name.value.trim();
      const category = form.category.value.trim();
      const responsible_name = form.responsible_name.value.trim();
      const consent = backdrop.querySelector('#id-lgpd-consent').checked;

      if (!is_anonymous) {
        if (name.length < 2) {
          errEl.textContent = 'Informe o nome do restaurante ou marque a opção "Votar de forma anônima".';
          errEl.style.display = 'block';
          return;
        }
        if (!category) {
          errEl.textContent = 'Selecione a categoria do estabelecimento.';
          errEl.style.display = 'block';
          return;
        }
      }
      if (!consent) {
        errEl.textContent = 'Confirme o consentimento para participar da pesquisa.';
        errEl.style.display = 'block';
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Confirmando...';

      try {
        const session = await global.DeliveryDB.authenticateOrRegisterRestaurant({
          name: is_anonymous ? '' : name,
          category: category || (is_anonymous ? 'Não informado' : ''),
          responsible_name: is_anonymous ? '' : responsible_name,
          is_anonymous,
        });
        showToast(
          session.is_anonymous
            ? 'Modo anônimo ativado! Agora você pode avaliar as 12 soluções.'
            : session.is_new
              ? `Bem-vindo(a), ${session.name}! Agora você pode avaliar as 12 soluções.`
              : `Acesso confirmado para ${session.name}. Suas avaliações anteriores foram carregadas.`,
          'success'
        );
        closeModal();
        global.dispatchEvent(new CustomEvent('dij:session-changed', { detail: session }));
      } catch (err) {
        errEl.textContent = err.message || 'Erro ao iniciar participação.';
        errEl.style.display = 'block';
      } finally {
        submitBtn.disabled = false;
        syncAnonUI();
      }
    });

    return backdrop;
  }

  function openIdentifyModal() {
    const backdrop = ensureIdentifyModal();
    const session = global.DeliveryDB.Session.get();
    const form = backdrop.querySelector('#identify-form');
    const anonCheck = backdrop.querySelector('#id-is-anonymous');
    if (session) {
      anonCheck.checked = Boolean(session.is_anonymous);
      form.name.value = session.is_anonymous ? '' : (session.name || '');
      form.category.value = session.category && session.category !== 'Não informado' ? session.category : '';
      form.responsible_name.value = session.is_anonymous ? '' : (session.responsible_name || '');
    } else {
      anonCheck.checked = false;
    }
    if (typeof backdrop._syncAnonUI === 'function') backdrop._syncAnonUI();
    backdrop.classList.add('is-open');
    const firstFocus = anonCheck.checked
      ? backdrop.querySelector('#id-rest-category')
      : backdrop.querySelector('#id-rest-name');
    if (firstFocus) setTimeout(() => firstFocus.focus(), 60);
  }

  // ------------------------- MODAL ADMINISTRATIVO -------------------------
  function ensureAdminModal() {
    let backdrop = document.getElementById('admin-modal-backdrop');
    if (backdrop) return backdrop;

    backdrop = document.createElement('div');
    backdrop.id = 'admin-modal-backdrop';
    backdrop.className = 'modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'admin-modal-title');

    backdrop.innerHTML = `
      <div class="modal modal--wide">
        <div class="modal-handle" aria-hidden="true"></div>
        <div class="modal__header">
          <div>
            <h2 id="admin-modal-title" style="font-size:1.35rem;">Administração da Pesquisa</h2>
            <p style="font-size:0.86rem;margin-top:0.2rem;">Área protegida para gestão de participantes, soluções, período de votação e exportação.</p>
          </div>
          <button type="button" class="modal__close" data-close-admin aria-label="Fechar administração">✕</button>
        </div>
        <div id="admin-modal-content" class="modal__body"></div>
      </div>
    `;

    document.body.appendChild(backdrop);
    trapFocus(backdrop);

    const closeModal = () => backdrop.classList.remove('is-open');
    backdrop.querySelectorAll('[data-close-admin]').forEach((b) => b.addEventListener('click', closeModal));
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && backdrop.classList.contains('is-open')) closeModal();
    });

    return backdrop;
  }

  async function renderAdminLogin(container) {
    const isDemo = global.DeliveryDB.isDemoMode;
    const hasPass = isDemo ? global.DeliveryDB.hasDemoAdminPassphrase() : true;
    container.innerHTML = `
      <div class="callout ${isDemo ? '' : 'callout--primary'}">
        ${
          isDemo
            ? hasPass
              ? '<strong>Modo de demonstração:</strong> informe a senha administrativa local definida neste navegador.'
              : '<strong>Primeiro acesso no modo DEMO:</strong> defina uma senha administrativa local (mín. 6 caracteres) para testar a gestão neste navegador. Em produção, a autenticação é feita pelo Supabase Auth.'
            : 'Autentique-se com sua conta de administrador registrada na tabela <code>admin_users</code> do Supabase.'
        }
      </div>
      <form id="admin-login-form" class="sim-form" novalidate>
        ${
          isDemo
            ? ''
            : `<div class="form-group">
                <label class="form-label" for="admin-email">Login ou e-mail administrativo</label>
                <input class="input" id="admin-email" type="text" required autocomplete="username" placeholder="admin">
              </div>`
        }
        <div class="form-group">
          <label class="form-label" for="admin-password">${isDemo && !hasPass ? 'Criar senha administrativa local' : 'Senha administrativa'}</label>
          <input class="input" id="admin-password" type="password" required minlength="6" autocomplete="current-password" placeholder="Mínimo 6 caracteres">
        </div>
        <p id="admin-login-err" class="callout callout--primary" style="display:none;color:var(--color-primary-dark);font-weight:600;"></p>
        <div class="modal__footer" style="border-top:none;padding-top:0;">
          <button type="submit" class="btn btn-primary">${isDemo && !hasPass ? 'Definir senha e entrar' : 'Entrar no painel'}</button>
        </div>
      </form>
    `;

    container.querySelector('#admin-login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = container.querySelector('#admin-login-err');
      errEl.style.display = 'none';
      const email = (container.querySelector('#admin-email') || {}).value || '';
      const password = container.querySelector('#admin-password').value;
      try {
        await global.DeliveryDB.loginAdmin({ email, password });
        showToast('Acesso administrativo autenticado.', 'success');
        await renderAdminPanel(container);
      } catch (err) {
        errEl.textContent = err.message || 'Falha na autenticação.';
        errEl.style.display = 'block';
      }
    });
  }

  let activeAdminTab = 'overview';

  async function renderAdminPanel(container) {
    let data;
    try {
      data = await global.DeliveryDB.adminGetAllData();
    } catch (err) {
      await renderAdminLogin(container);
      return;
    }

    const { restaurants, solutions, votes, settings } = data;
    const isDemo = global.DeliveryDB.isDemoMode;

    const restMap = new Map(restaurants.map((r) => [r.id, r]));
    const solMap = new Map(solutions.map((s) => [s.id, s]));

    let tabBody = '';
    if (activeAdminTab === 'overview') {
      const uniqueVoters = new Set(votes.map((v) => v.restaurant_id)).size;
      const avg = votes.length ? votes.reduce((a, b) => a + Number(b.rating), 0) / votes.length : 0;
      tabBody = `
        <div class="dash-kpis" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr));margin-bottom:0;">
          <div class="kpi-card">
            <span class="kpi-card__label">Restaurantes cadastrados</span>
            <strong class="kpi-card__value tabular">${restaurants.length}</strong>
          </div>
          <div class="kpi-card">
            <span class="kpi-card__label">Restaurantes com votos</span>
            <strong class="kpi-card__value tabular">${uniqueVoters}</strong>
          </div>
          <div class="kpi-card">
            <span class="kpi-card__label">Total de votos</span>
            <strong class="kpi-card__value tabular">${votes.length}</strong>
          </div>
          <div class="kpi-card">
            <span class="kpi-card__label">Média geral</span>
            <strong class="kpi-card__value tabular">${votes.length ? formatNumber(avg, 2) : '—'}</strong>
          </div>
        </div>

        <div class="card" style="background:var(--color-bg);margin-top:0.5rem;">
          <h3 style="font-size:1rem;margin-bottom:0.5rem;">Período de votação</h3>
          <p style="font-size:0.86rem;margin-bottom:0.85rem;">Status atual: <strong>${settings.voting_open ? 'ABERTO para avaliações' : 'ENCERRADO'}</strong></p>
          <div style="display:flex;flex-wrap:wrap;gap:0.55rem;">
            <button type="button" class="btn ${settings.voting_open ? 'btn-secondary' : 'btn-primary'} btn-sm" id="btn-admin-toggle-voting">
              ${settings.voting_open ? 'Encerrar período de votação' : 'Reabrir período de votação'}
            </button>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-admin-export-json">Exportar JSON completo</button>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-admin-export-csv">Exportar CSV de votos</button>
            ${
              isDemo
                ? `<button type="button" class="btn btn-accent btn-sm" id="btn-admin-load-test">Carregar dados de teste</button>
                   <button type="button" class="btn btn-secondary btn-sm" id="btn-admin-clear-test">Limpar dados de teste</button>`
                : ''
            }
          </div>
        </div>
      `;
    } else if (activeAdminTab === 'restaurants') {
      const catOptions = RESTAURANT_CATEGORIES.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
      const nbOptions = NEIGHBORHOODS.map((n) => `<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join('');
      tabBody = `
        <form id="admin-add-rest" class="card" style="background:var(--color-bg);display:flex;flex-direction:column;gap:0.75rem;">
          <h3 style="font-size:0.98rem;">Cadastrar ou atualizar restaurante</h3>
          <input type="hidden" name="id" id="adm-rest-id">
          <div class="form-grid-2">
            <input class="input" name="name" id="adm-rest-name" required placeholder="Nome do restaurante">
            <select class="select" name="category" id="adm-rest-cat" required>
              <option value="">Categoria...</option>${catOptions}
            </select>
            <select class="select" name="neighborhood" id="adm-rest-nb" required>
              <option value="">Bairro...</option>${nbOptions}
            </select>
            <input class="input" name="access_code" id="adm-rest-code" placeholder="Código de acesso (opcional ao editar)">
          </div>
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
            <button type="submit" class="btn btn-primary btn-sm">Salvar restaurante</button>
            <button type="button" class="btn btn-ghost btn-sm" id="adm-rest-reset">Limpar</button>
          </div>
        </form>
        <div class="admin-list">
          ${
            restaurants.length
              ? restaurants
                  .map(
                    (r) => `
                  <div class="admin-row">
                    <div>
                      <strong>${escapeHtml(r.name)}</strong>
                      ${r.is_anonymous ? '<span class="badge badge-accent">Anônimo</span>' : ''}
                      ${r.active ? '<span class="badge badge-success">Ativo</span>' : '<span class="badge badge-neutral">Inativo</span>'}
                      <div style="font-size:0.8rem;color:var(--color-text-muted);">${escapeHtml(r.category)}${r.neighborhood ? ` • ${escapeHtml(r.neighborhood)}` : ''}</div>
                    </div>
                    <div class="admin-row__actions">
                      <button type="button" class="btn btn-secondary btn-sm" data-adm-edit-rest="${escapeHtml(r.id)}">Editar</button>
                      <button type="button" class="btn btn-secondary btn-sm" data-adm-toggle-rest="${escapeHtml(r.id)}">${r.active ? 'Desativar' : 'Ativar'}</button>
                    </div>
                  </div>`
                  )
                  .join('')
              : '<p style="font-size:0.88rem;color:var(--color-text-muted);">Nenhum restaurante cadastrado até o momento.</p>'
          }
        </div>
      `;
    } else if (activeAdminTab === 'solutions') {
      tabBody = `
        <form id="admin-edit-sol" class="card" style="background:var(--color-bg);display:flex;flex-direction:column;gap:0.75rem;">
          <h3 style="font-size:0.98rem;">Cadastrar ou editar solução</h3>
          <input type="hidden" name="id" id="adm-sol-id">
          <div class="form-grid-2">
            <input class="input" name="title" id="adm-sol-title" required placeholder="Título da solução">
            <input class="input" name="category" id="adm-sol-cat" required placeholder="Categoria">
            <select class="select" name="complexity" id="adm-sol-comp">
              <option value="Baixa">Complexidade: Baixa</option>
              <option value="Média" selected>Complexidade: Média</option>
              <option value="Alta">Complexidade: Alta</option>
            </select>
            <select class="select" name="cooperation_potential" id="adm-sol-coop">
              <option value="Médio">Cooperação: Médio</option>
              <option value="Alto" selected>Cooperação: Alto</option>
              <option value="Muito alto">Cooperação: Muito alto</option>
            </select>
          </div>
          <textarea class="textarea" name="description" id="adm-sol-desc" required placeholder="Descrição da solução"></textarea>
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
            <button type="submit" class="btn btn-primary btn-sm">Salvar solução</button>
            <button type="button" class="btn btn-ghost btn-sm" id="adm-sol-reset">Limpar</button>
          </div>
        </form>
        <div class="admin-list">
          ${solutions
            .map(
              (s) => `
              <div class="admin-row">
                <div>
                  <strong>${escapeHtml(s.code)} — ${escapeHtml(s.title)}</strong>
                  ${s.active ? '<span class="badge badge-success">Ativa</span>' : '<span class="badge badge-neutral">Oculta</span>'}
                  <div style="font-size:0.8rem;color:var(--color-text-muted);">${escapeHtml(s.category)} • Complexidade: ${escapeHtml(s.complexity)}</div>
                </div>
                <div class="admin-row__actions">
                  <button type="button" class="btn btn-secondary btn-sm" data-adm-edit-sol="${s.id}">Editar</button>
                  <button type="button" class="btn btn-secondary btn-sm" data-adm-toggle-sol="${s.id}">${s.active ? 'Desativar' : 'Ativar'}</button>
                </div>
              </div>`
            )
            .join('')}
        </div>
      `;
    } else if (activeAdminTab === 'votes') {
      tabBody = `
        <div class="admin-list">
          ${
            votes.length
              ? votes
                  .map((v) => {
                    const r = restMap.get(v.restaurant_id);
                    const s = solMap.get(v.solution_id);
                    return `
                      <div class="admin-row">
                        <div style="min-width:0;">
                          <strong>${escapeHtml(r ? r.name : 'Restaurante removido')} • ${escapeHtml(s ? s.title : 'Solução ' + v.solution_id)}</strong>
                          <div style="font-size:0.82rem;color:var(--color-text-muted);">Nota: <strong>${v.rating}★</strong> • ${formatDateTime(v.updated_at || v.created_at)}</div>
                          ${v.comment ? `<div style="font-size:0.82rem;margin-top:0.2rem;">"${escapeHtml(v.comment)}" ${v.allow_comment_public ? '<span class="badge badge-success">Público</span>' : '<span class="badge badge-neutral">Privado</span>'}</div>` : ''}
                        </div>
                        <div class="admin-row__actions">
                          <button type="button" class="btn btn-secondary btn-sm" data-adm-del-vote="${escapeHtml(v.id)}">Excluir</button>
                        </div>
                      </div>`;
                  })
                  .join('')
              : '<p style="font-size:0.88rem;color:var(--color-text-muted);">Nenhum voto registrado.</p>'
          }
        </div>
      `;
    }

    container.innerHTML = `
      <div class="admin-tabs">
        <button type="button" class="chip ${activeAdminTab === 'overview' ? 'is-active' : ''}" data-adm-tab="overview">Visão Geral</button>
        <button type="button" class="chip ${activeAdminTab === 'restaurants' ? 'is-active' : ''}" data-adm-tab="restaurants">Restaurantes (${restaurants.length})</button>
        <button type="button" class="chip ${activeAdminTab === 'solutions' ? 'is-active' : ''}" data-adm-tab="solutions">Soluções (${solutions.length})</button>
        <button type="button" class="chip ${activeAdminTab === 'votes' ? 'is-active' : ''}" data-adm-tab="votes">Votos (${votes.length})</button>
        <button type="button" class="btn btn-ghost btn-sm" id="btn-admin-logout" style="margin-left:auto;">Sair</button>
      </div>
      ${tabBody}
    `;

    // Bind tabs & logout
    container.querySelectorAll('[data-adm-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeAdminTab = btn.getAttribute('data-adm-tab');
        renderAdminPanel(container);
      });
    });

    container.querySelector('#btn-admin-logout').addEventListener('click', async () => {
      await global.DeliveryDB.logoutAdmin();
      showToast('Sessão administrativa encerrada.', 'info');
      renderAdminLogin(container);
    });

    // Overview handlers
    const toggleVotingBtn = container.querySelector('#btn-admin-toggle-voting');
    if (toggleVotingBtn) {
      toggleVotingBtn.addEventListener('click', async () => {
        await global.DeliveryDB.adminToggleVoting(!settings.voting_open);
        showToast(!settings.voting_open ? 'Período de votação reaberto.' : 'Período de votação encerrado.', 'success');
        renderSystemBanners();
        global.dispatchEvent(new CustomEvent('dij:settings-changed'));
        renderAdminPanel(container);
      });
    }

    const expJsonBtn = container.querySelector('#btn-admin-export-json');
    if (expJsonBtn) {
      expJsonBtn.addEventListener('click', () => {
        downloadFile(
          `delivery-jurere-admin-${new Date().toISOString().slice(0, 10)}.json`,
          JSON.stringify({ exported_at: new Date().toISOString(), ...data }, null, 2),
          'application/json'
        );
      });
    }

    const expCsvBtn = container.querySelector('#btn-admin-export-csv');
    if (expCsvBtn) {
      expCsvBtn.addEventListener('click', () => {
        const header = ['Restaurante', 'Categoria', 'Bairro', 'Solucao', 'Nota', 'Comentario', 'AutorizadoPublico', 'AtualizadoEm'];
        const rows = votes.map((v) => {
          const r = restMap.get(v.restaurant_id) || {};
          const s = solMap.get(v.solution_id) || {};
          return [
            r.name || '',
            r.category || '',
            r.neighborhood || '',
            s.title || '',
            v.rating,
            v.comment || '',
            v.allow_comment_public ? 'Sim' : 'Não',
            v.updated_at || v.created_at || '',
          ].map(csvCell).join(';');
        });
        downloadFile(
          `delivery-jurere-votos-${new Date().toISOString().slice(0, 10)}.csv`,
          '\uFEFF' + [header.join(';'), ...rows].join('\r\n'),
          'text/csv;charset=utf-8'
        );
      });
    }

    const loadTestBtn = container.querySelector('#btn-admin-load-test');
    if (loadTestBtn) {
      loadTestBtn.addEventListener('click', async () => {
        await global.DeliveryDB.loadDemoTestDataset();
        showToast('Dados simulados de teste carregados (marcados como [TESTE]).', 'success');
        renderSystemBanners();
        global.dispatchEvent(new CustomEvent('dij:votes-updated'));
        renderAdminPanel(container);
      });
    }

    const clearTestBtn = container.querySelector('#btn-admin-clear-test');
    if (clearTestBtn) {
      clearTestBtn.addEventListener('click', () => {
        global.DeliveryDB.clearDemoTestDataset();
        showToast('Dados de teste removidos.', 'success');
        renderSystemBanners();
        global.dispatchEvent(new CustomEvent('dij:votes-updated'));
        renderAdminPanel(container);
      });
    }

    // Restaurant form
    const restForm = container.querySelector('#admin-add-rest');
    if (restForm) {
      restForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await global.DeliveryDB.adminSaveRestaurant({
          id: restForm.id.value || undefined,
          name: restForm.name.value.trim(),
          category: restForm.category.value,
          neighborhood: restForm.neighborhood.value,
          access_code: restForm.access_code.value.trim() || undefined,
          active: true,
        });
        showToast('Restaurante salvo com sucesso.', 'success');
        global.dispatchEvent(new CustomEvent('dij:votes-updated'));
        renderAdminPanel(container);
      });

      container.querySelector('#adm-rest-reset').addEventListener('click', () => {
        restForm.reset();
        restForm.id.value = '';
      });

      container.querySelectorAll('[data-adm-edit-rest]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const r = restaurants.find((x) => x.id === btn.getAttribute('data-adm-edit-rest'));
          if (!r) return;
          restForm.id.value = r.id;
          restForm.name.value = r.name;
          restForm.category.value = r.category;
          restForm.neighborhood.value = r.neighborhood;
          restForm.access_code.value = '';
          restForm.name.focus();
        });
      });

      container.querySelectorAll('[data-adm-toggle-rest]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const r = restaurants.find((x) => x.id === btn.getAttribute('data-adm-toggle-rest'));
          if (!r) return;
          await global.DeliveryDB.adminSaveRestaurant({ ...r, active: !r.active });
          showToast(r.active ? 'Restaurante desativado.' : 'Restaurante reativado.', 'info');
          global.dispatchEvent(new CustomEvent('dij:votes-updated'));
          renderAdminPanel(container);
        });
      });
    }

    // Solution form
    const solForm = container.querySelector('#admin-edit-sol');
    if (solForm) {
      solForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await global.DeliveryDB.adminSaveSolution({
          id: solForm.id.value ? Number(solForm.id.value) : undefined,
          title: solForm.title.value.trim(),
          category: solForm.category.value.trim(),
          complexity: solForm.complexity.value,
          cooperation_potential: solForm.cooperation_potential.value,
          description: solForm.description.value.trim(),
          active: true,
        });
        showToast('Solução salva com sucesso.', 'success');
        global.dispatchEvent(new CustomEvent('dij:votes-updated'));
        renderAdminPanel(container);
      });

      container.querySelector('#adm-sol-reset').addEventListener('click', () => {
        solForm.reset();
        solForm.id.value = '';
      });

      container.querySelectorAll('[data-adm-edit-sol]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const s = solutions.find((x) => x.id === Number(btn.getAttribute('data-adm-edit-sol')));
          if (!s) return;
          solForm.id.value = s.id;
          solForm.title.value = s.title;
          solForm.category.value = s.category;
          solForm.complexity.value = s.complexity;
          solForm.cooperation_potential.value = s.cooperation_potential;
          solForm.description.value = s.description;
          solForm.title.focus();
        });
      });

      container.querySelectorAll('[data-adm-toggle-sol]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const s = solutions.find((x) => x.id === Number(btn.getAttribute('data-adm-toggle-sol')));
          if (!s) return;
          await global.DeliveryDB.adminSaveSolution({ ...s, active: !s.active });
          showToast(s.active ? 'Solução ocultada.' : 'Solução reativada.', 'info');
          global.dispatchEvent(new CustomEvent('dij:votes-updated'));
          renderAdminPanel(container);
        });
      });
    }

    // Delete vote
    container.querySelectorAll('[data-adm-del-vote]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await global.DeliveryDB.adminDeleteVote(btn.getAttribute('data-adm-del-vote'));
        showToast('Avaliação removida.', 'info');
        global.dispatchEvent(new CustomEvent('dij:votes-updated'));
        renderAdminPanel(container);
      });
    });
  }

  async function openAdminModal() {
    const backdrop = ensureAdminModal();
    const content = backdrop.querySelector('#admin-modal-content');
    backdrop.classList.add('is-open');
    content.innerHTML = '<p style="font-size:0.9rem;">Verificando permissões...</p>';
    const isAuth = await global.DeliveryDB.isAdminAuthenticated();
    if (isAuth) {
      await renderAdminPanel(content);
    } else {
      await renderAdminLogin(content);
    }
  }

  function csvCell(value) {
    const s = String(value ?? '').replace(/"/g, '""');
    return `"${s}"`;
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function initMobileBottomNav() {
    if (document.querySelector('.mobile-bottom-nav')) return;
    const path = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const isHome = path === '' || path === 'index.html';
    const isSol = path === 'solucoes.html';
    const isDash = path === 'dashboard.html';

    const nav = document.createElement('nav');
    nav.className = 'mobile-bottom-nav no-print';
    nav.setAttribute('aria-label', 'Navegação rápida inferior');
    nav.innerHTML = `
      <a href="index.html" class="mobile-bottom-nav__link ${isHome ? 'is-active' : ''}" ${isHome ? 'aria-current="page"' : ''}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
        <span>O Problema</span>
      </a>
      <a href="solucoes.html" class="mobile-bottom-nav__link ${isSol ? 'is-active' : ''}" ${isSol ? 'aria-current="page"' : ''}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
        <span>Soluções</span>
      </a>
      <a href="dashboard.html" class="mobile-bottom-nav__link ${isDash ? 'is-active' : ''}" ${isDash ? 'aria-current="page"' : ''}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
        <span>Dashboard</span>
      </a>
    `;
    document.body.appendChild(nav);
  }

  // Inicialização global
  document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initMobileBottomNav();
    initScrollReveal();
    renderSystemBanners();

    document.querySelectorAll('[data-open-admin]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        openAdminModal();
      });
    });

    document.querySelectorAll('[data-open-identify]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        openIdentifyModal();
      });
    });
  });

  global.DeliveryApp = {
    RATING_LABELS,
    RESTAURANT_CATEGORIES,
    NEIGHBORHOODS,
    escapeHtml,
    formatCurrency,
    formatCurrencyCompact,
    formatNumber,
    formatPercent,
    formatDateTime,
    formatDateOnly,
    showToast,
    renderSystemBanners,
    openIdentifyModal,
    openAdminModal,
    trapFocus,
    csvCell,
    downloadFile,
  };
})(window);
