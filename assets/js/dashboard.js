/* ==========================================================================
   DELIVERY INDEPENDENTE — JURERÊ INTERNACIONAL
   Página 3 — Dashboard Executivo, Gráficos Chart.js, Relatório e Exportação
   ========================================================================== */

(function () {
  'use strict';

  const charts = {
    ranking: null,
    distribution: null,
    interest: null,
    comparison: null,
    individual: null,
  };

  let raw = {
    solutions: [],
    restaurants: [],
    votes: [],
  };

  let filters = {
    restaurantId: 'all',
    solutionId: 'all',
    category: 'all',
    period: 'all',
    dateFrom: '',
    dateTo: '',
    distSolutionId: 'all',
    compareSolutionId: 'all',
    reportRestaurantId: '',
    tableSearch: '',
    sortKey: 'rank',
    sortDir: 'asc',
  };

  function getFilteredVotes() {
    const restMap = new Map(raw.restaurants.map((r) => [r.id, r]));
    const now = Date.now();

    return raw.votes.filter((v) => {
      const rest = restMap.get(v.restaurant_id);
      if (!rest) return false;
      if (filters.restaurantId !== 'all' && v.restaurant_id !== filters.restaurantId) return false;
      if (filters.solutionId !== 'all' && Number(v.solution_id) !== Number(filters.solutionId)) return false;
      if (filters.category !== 'all' && rest.category !== filters.category) return false;

      const ts = new Date(v.updated_at || v.created_at).getTime();
      if (filters.period === '7d' && ts < now - 7 * 86400000) return false;
      if (filters.period === '30d' && ts < now - 30 * 86400000) return false;
      if (filters.period === 'custom') {
        if (filters.dateFrom && ts < new Date(filters.dateFrom + 'T00:00:00').getTime()) return false;
        if (filters.dateTo && ts > new Date(filters.dateTo + 'T23:59:59').getTime()) return false;
      }
      return true;
    });
  }

  function computeSolutionStats(votes) {
    const map = new Map();
    raw.solutions.forEach((s) => {
      map.set(s.id, {
        solution: s,
        total: 0,
        sum: 0,
        avg: 0,
        positiveCount: 0,
        positivePct: 0,
        counts: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
        rank: 0,
      });
    });

    votes.forEach((v) => {
      const row = map.get(Number(v.solution_id));
      if (!row) return;
      const r = Number(v.rating);
      if (r < 1 || r > 5) return;
      row.total += 1;
      row.sum += r;
      row.counts[r] += 1;
      if (r >= 4) row.positiveCount += 1;
    });

    const list = Array.from(map.values()).map((row) => {
      row.avg = row.total ? row.sum / row.total : 0;
      row.positivePct = row.total ? (row.positiveCount / row.total) * 100 : 0;
      return row;
    });

    list.sort((a, b) => {
      if (b.avg !== a.avg) return b.avg - a.avg;
      if (b.positivePct !== a.positivePct) return b.positivePct - a.positivePct;
      if (b.total !== a.total) return b.total - a.total;
      return a.solution.id - b.solution.id;
    });

    list.forEach((row, i) => {
      row.rank = i + 1;
    });

    return list;
  }

  function destroyChart(key) {
    if (charts[key]) {
      charts[key].destroy();
      charts[key] = null;
    }
  }

  function renderFilterOptions() {
    const restSel = document.getElementById('dash-filter-restaurant');
    const solSel = document.getElementById('dash-filter-solution');
    const catSel = document.getElementById('dash-filter-category');
    const distSel = document.getElementById('chart-dist-solution');
    const compSel = document.getElementById('chart-comp-solution');
    const repSel = document.getElementById('report-restaurant-select');

    const { escapeHtml } = window.DeliveryApp;

    const fillSelect = (el, html, val) => {
      if (!el) return;
      el.innerHTML = html;
      if (val && Array.from(el.options).some((o) => o.value === String(val))) {
        el.value = String(val);
      }
    };

    const restOpts = raw.restaurants
      .map((r) => `<option value="${escapeHtml(r.id)}">${escapeHtml(r.name)}</option>`)
      .join('');
    fillSelect(restSel, `<option value="all">Todos os restaurantes</option>${restOpts}`, filters.restaurantId);

    const solOpts = raw.solutions
      .map((s) => `<option value="${s.id}">${escapeHtml(s.code)} — ${escapeHtml(s.title)}</option>`)
      .join('');
    fillSelect(solSel, `<option value="all">Todas as soluções</option>${solOpts}`, filters.solutionId);
    fillSelect(distSel, `<option value="all">Todas as soluções (filtro atual)</option>${solOpts}`, filters.distSolutionId);
    fillSelect(compSel, `<option value="all">Média geral por restaurante</option>${solOpts}`, filters.compareSolutionId);

    const uniqueCats = Array.from(new Set(raw.restaurants.map((r) => r.category).filter(Boolean))).sort((a, b) =>
      a.localeCompare(b, 'pt-BR')
    );
    const catOpts = uniqueCats.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
    fillSelect(catSel, `<option value="all">Todas as categorias</option>${catOpts}`, filters.category);

    if (!filters.reportRestaurantId && raw.restaurants.length) {
      filters.reportRestaurantId = raw.restaurants[0].id;
    }
    fillSelect(
      repSel,
      raw.restaurants.length
        ? restOpts
        : '<option value="">Nenhum restaurante participante ainda</option>',
      filters.reportRestaurantId
    );
  }

  function renderKPIs(votes, stats) {
    const { formatNumber } = window.DeliveryApp;
    const uniqueRestaurants = new Set(votes.map((v) => v.restaurant_id)).size;
    const totalVotes = votes.length;
    const avgGeneral = totalVotes ? votes.reduce((a, b) => a + Number(b.rating), 0) / totalVotes : 0;

    const withVotes = stats.filter((s) => s.total > 0);
    const topRated = withVotes.length ? withVotes[0] : null;
    const topAdhesion = withVotes.length
      ? [...withVotes].sort((a, b) => b.positiveCount - a.positiveCount || b.avg - a.avg)[0]
      : null;
    const priorityCount = withVotes.filter((s) => s.avg >= 4).length;

    document.getElementById('kpi-restaurants').textContent = formatNumber(uniqueRestaurants);
    document.getElementById('kpi-votes').textContent = formatNumber(totalVotes);
    document.getElementById('kpi-avg').textContent = totalVotes ? `${formatNumber(avgGeneral, 2)} ★` : '—';

    document.getElementById('kpi-top-rated').textContent = topRated ? topRated.solution.title : '—';
    document.getElementById('kpi-top-rated-sub').textContent = topRated
      ? `Média ${formatNumber(topRated.avg, 2)} ★ (${topRated.total} ${topRated.total === 1 ? 'voto' : 'votos'})`
      : 'Sem avaliações ainda';

    document.getElementById('kpi-top-adhesion').textContent = topAdhesion ? `${topAdhesion.positiveCount}` : '0';
    document.getElementById('kpi-top-adhesion-sub').textContent = topAdhesion
      ? `${topAdhesion.solution.title} (4–5★)`
      : 'Restaurantes com 4 ou 5★';

    document.getElementById('kpi-priority').textContent = formatNumber(priorityCount);
    document.getElementById('kpi-priority-sub').textContent = `de ${raw.solutions.length} soluções com média ≥ 4,0`;

    // Print summary
    const printMeta = document.getElementById('print-report-meta');
    if (printMeta) {
      const activeRest = filters.restaurantId === 'all' ? 'Todos' : (raw.restaurants.find((r) => r.id === filters.restaurantId) || {}).name || '—';
      const activeSol = filters.solutionId === 'all' ? 'Todas' : (raw.solutions.find((s) => s.id === Number(filters.solutionId)) || {}).title || '—';
      printMeta.textContent = `Gerado em: ${window.DeliveryApp.formatDateTime(new Date().toISOString())} | Restaurante: ${activeRest} | Solução: ${activeSol} | Categoria: ${filters.category === 'all' ? 'Todas' : filters.category} | Período: ${periodLabel()}`;
    }
  }

  function periodLabel() {
    if (filters.period === '7d') return 'Últimos 7 dias';
    if (filters.period === '30d') return 'Últimos 30 dias';
    if (filters.period === 'custom') return `${filters.dateFrom || 'início'} até ${filters.dateTo || 'hoje'}`;
    return 'Todo o período';
  }

  // Plugin leve nativo do Chart.js para exibir rótulos nas barras e linha de meta 4,0★
  const inlineValueLabelsPlugin = {
    id: 'dijValueLabels',
    afterDatasetsDraw(chart, args, pluginOpts) {
      if (!pluginOpts || !pluginOpts.enabled) return;
      const { ctx, chartArea, scales } = chart;
      if (!chartArea) return;

      // Linha vertical de referência (meta 4,0★ no ranking)
      if (pluginOpts.referenceX !== undefined && scales.x) {
        const xPos = scales.x.getPixelForValue(pluginOpts.referenceX);
        ctx.save();
        ctx.strokeStyle = 'rgba(198, 40, 40, 0.55)';
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(xPos, chartArea.top);
        ctx.lineTo(xPos, chartArea.bottom);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#8F1B1B';
        ctx.font = '700 10px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(pluginOpts.referenceLabel || 'Meta 4,0★', xPos, chartArea.top - 6);
        ctx.restore();
      }

      const meta = chart.getDatasetMeta(0);
      const data = chart.data.datasets[0].data;
      const isHorizontal = chart.options.indexAxis === 'y';

      ctx.save();
      ctx.font = '700 11px Inter, sans-serif';
      ctx.fillStyle = '#1F1F1F';

      meta.data.forEach((bar, i) => {
        const val = data[i];
        if (val === null || val === undefined || val === 0) return;
        const text = typeof pluginOpts.formatter === 'function' ? pluginOpts.formatter(val, i) : String(val);
        if (isHorizontal) {
          const x = Math.min(bar.x + 6, chartArea.right - 2);
          ctx.textAlign = bar.x + 42 > chartArea.right ? 'right' : 'left';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = bar.x + 42 > chartArea.right ? '#FFFFFF' : '#1F1F1F';
          ctx.fillText(text, bar.x + 42 > chartArea.right ? bar.x - 6 : x, bar.y);
        } else {
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';
          ctx.fillStyle = '#1F1F1F';
          ctx.fillText(text, bar.x, Math.max(bar.y - 4, chartArea.top + 10));
        }
      });
      ctx.restore();
    },
  };

  if (window.Chart && window.Chart.register) {
    window.Chart.register(inlineValueLabelsPlugin);
  }

  function renderRankingChart(stats) {
    const canvas = document.getElementById('chart-ranking');
    if (!canvas || !window.Chart) return;
    destroyChart('ranking');

    const { formatNumber } = window.DeliveryApp;
    const labels = stats.map((s) => `${s.solution.code}. ${s.solution.title}`);
    const values = stats.map((s) => Number(s.avg.toFixed(2)));
    const colors = stats.map((s, idx) => (idx === 0 && s.total > 0 ? '#C62828' : s.avg >= 4 ? '#FFC300' : '#D4C090'));

    charts.ranking = new Chart(canvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Média (estrelas)',
            data: values,
            backgroundColor: colors,
            borderRadius: 6,
            maxBarThickness: 22,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { top: 18, right: 14 } },
        plugins: {
          legend: { display: false },
          dijValueLabels: {
            enabled: true,
            referenceX: 4,
            referenceLabel: 'Meta 4,0★',
            formatter: (v) => `${formatNumber(v, 2)}★`,
          },
          tooltip: {
            backgroundColor: '#1F1F1F',
            callbacks: {
              label(ctx) {
                const st = stats[ctx.dataIndex];
                return `Média: ${formatNumber(st.avg, 2)} ★ (${st.total} ${st.total === 1 ? 'voto' : 'votos'})`;
              },
            },
          },
        },
        scales: {
          x: {
            min: 0,
            max: 5,
            ticks: { stepSize: 1, color: '#685E51' },
            grid: { color: 'rgba(209, 188, 138, 0.35)' },
          },
          y: {
            ticks: {
              color: '#1F1F1F',
              font: { family: 'Inter, sans-serif', size: 11, weight: '600' },
            },
            grid: { display: false },
          },
        },
      },
    });
  }

  function renderDistributionChart(votes) {
    const canvas = document.getElementById('chart-distribution');
    if (!canvas || !window.Chart) return;
    destroyChart('distribution');

    const scopedVotes =
      filters.distSolutionId === 'all'
        ? votes
        : votes.filter((v) => Number(v.solution_id) === Number(filters.distSolutionId));

    const counts = [0, 0, 0, 0, 0];
    scopedVotes.forEach((v) => {
      const r = Number(v.rating);
      if (r >= 1 && r <= 5) counts[r - 1] += 1;
    });

    charts.distribution = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: ['1 estrela', '2 estrelas', '3 estrelas', '4 estrelas', '5 estrelas'],
        datasets: [
          {
            label: 'Quantidade de votos',
            data: counts,
            backgroundColor: ['#A8A095', '#C7B28E', '#E3B842', '#FFC300', '#C62828'],
            borderRadius: 8,
            maxBarThickness: 56,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { top: 18 } },
        plugins: {
          legend: { display: false },
          dijValueLabels: { enabled: true, formatter: (v) => String(v) },
          tooltip: {
            backgroundColor: '#1F1F1F',
            callbacks: {
              label(ctx) {
                const total = scopedVotes.length || 1;
                const pct = ((ctx.parsed.y / total) * 100).toFixed(1).replace('.', ',');
                return `${ctx.parsed.y} voto(s) (${pct}%)`;
              },
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { precision: 0, color: '#685E51' },
            grid: { color: 'rgba(209, 188, 138, 0.35)' },
          },
          x: {
            grid: { display: false },
            ticks: { color: '#1F1F1F', font: { size: 11, weight: '600' } },
          },
        },
      },
    });
  }

  function renderInterestChart(stats) {
    const canvas = document.getElementById('chart-interest');
    if (!canvas || !window.Chart) return;
    destroyChart('interest');

    const sorted = [...stats].sort((a, b) => b.positivePct - a.positivePct || b.positiveCount - a.positiveCount);

    charts.interest = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: sorted.map((s) => `${s.solution.code}`),
        datasets: [
          {
            label: '% com 4 ou 5 estrelas',
            data: sorted.map((s) => Number(s.positivePct.toFixed(1))),
            backgroundColor: sorted.map((s) => (s.positivePct >= 75 ? '#C62828' : s.positivePct >= 50 ? '#FFC300' : '#D4C090')),
            borderRadius: 7,
            maxBarThickness: 34,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { top: 18 } },
        plugins: {
          legend: { display: false },
          dijValueLabels: { enabled: true, formatter: (v) => `${Math.round(v)}%` },
          tooltip: {
            backgroundColor: '#1F1F1F',
            callbacks: {
              title(items) {
                const st = sorted[items[0].dataIndex];
                return `${st.solution.code} — ${st.solution.title}`;
              },
              label(ctx) {
                const st = sorted[ctx.dataIndex];
                return `${window.DeliveryApp.formatPercent(st.positivePct, 1)} (${st.positiveCount} de ${st.total} votos)`;
              },
            },
          },
        },
        scales: {
          y: {
            min: 0,
            max: 100,
            ticks: {
              color: '#685E51',
              callback(v) { return `${v}%`; },
            },
            grid: { color: 'rgba(209, 188, 138, 0.35)' },
          },
          x: {
            grid: { display: false },
            ticks: { color: '#1F1F1F', font: { size: 11, weight: '700' } },
          },
        },
      },
    });
  }

  function renderComparisonChart(votes) {
    const canvas = document.getElementById('chart-comparison');
    if (!canvas || !window.Chart) return;
    destroyChart('comparison');

    const { formatNumber } = window.DeliveryApp;
    const isSingleSol = filters.compareSolutionId !== 'all';
    const solId = isSingleSol ? Number(filters.compareSolutionId) : null;

    const restAgg = raw.restaurants
      .map((r) => {
        const rv = votes.filter((v) => v.restaurant_id === r.id && (!isSingleSol || Number(v.solution_id) === solId));
        if (!rv.length) return null;
        const avg = rv.reduce((a, b) => a + Number(b.rating), 0) / rv.length;
        return { rest: r, value: Number(avg.toFixed(2)), count: rv.length };
      })
      .filter(Boolean)
      .sort((a, b) => b.value - a.value);

    const subtitle = document.getElementById('comp-chart-sub');
    if (subtitle) {
      subtitle.textContent = isSingleSol
        ? 'Nota atribuída por cada restaurante para a solução selecionada.'
        : 'Média geral de avaliação registrada por cada restaurante no recorte filtrado.';
    }

    charts.comparison = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: restAgg.map((x) => x.rest.name.length > 22 ? x.rest.name.slice(0, 21) + '…' : x.rest.name),
        datasets: [
          {
            label: isSingleSol ? 'Nota atribuída' : 'Média geral',
            data: restAgg.map((x) => x.value),
            backgroundColor: '#C62828',
            borderRadius: 7,
            maxBarThickness: 42,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { top: 18 } },
        plugins: {
          legend: { display: false },
          dijValueLabels: { enabled: true, formatter: (v) => `${formatNumber(v, isSingleSol ? 0 : 1)}★` },
          tooltip: {
            backgroundColor: '#1F1F1F',
            callbacks: {
              title(items) {
                return restAgg[items[0].dataIndex].rest.name;
              },
              label(ctx) {
                const item = restAgg[ctx.dataIndex];
                return isSingleSol
                  ? `Nota: ${formatNumber(item.value, 0)} ★`
                  : `Média: ${formatNumber(item.value, 2)} ★ (${item.count} avaliações)`;
              },
            },
          },
        },
        scales: {
          y: {
            min: 0,
            max: 5,
            ticks: { stepSize: 1, color: '#685E51' },
            grid: { color: 'rgba(209, 188, 138, 0.35)' },
          },
          x: {
            grid: { display: false },
            ticks: { color: '#1F1F1F', font: { size: 11, weight: '600' } },
          },
        },
      },
    });
  }

  function renderTable(stats) {
    const tbody = document.getElementById('results-table-body');
    if (!tbody) return;
    const { escapeHtml, formatNumber, formatPercent } = window.DeliveryApp;

    const q = filters.tableSearch.trim().toLowerCase();
    let rows = stats.filter((st) => {
      if (!q) return true;
      return `${st.solution.code} ${st.solution.title} ${st.solution.category}`.toLowerCase().includes(q);
    });

    const dir = filters.sortDir === 'desc' ? -1 : 1;
    rows.sort((a, b) => {
      switch (filters.sortKey) {
        case 'title': return a.solution.title.localeCompare(b.solution.title, 'pt-BR') * dir;
        case 'total': return (a.total - b.total) * dir;
        case 'avg': return (a.avg - b.avg) * dir;
        case 'positivePct': return (a.positivePct - b.positivePct) * dir;
        case 'c1': return (a.counts[1] - b.counts[1]) * dir;
        case 'c2': return (a.counts[2] - b.counts[2]) * dir;
        case 'c3': return (a.counts[3] - b.counts[3]) * dir;
        case 'c4': return (a.counts[4] - b.counts[4]) * dir;
        case 'c5': return (a.counts[5] - b.counts[5]) * dir;
        default: return (a.rank - b.rank) * dir;
      }
    });

    tbody.innerHTML = rows
      .map((st) => {
        const badgeCls = st.total > 0 && st.rank <= 3 ? `rank-badge--${st.rank}` : '';
        const avgPct = st.total ? Math.min(100, (st.avg / 5) * 100) : 0;
        const posPct = st.total ? Math.min(100, st.positivePct) : 0;
        return `
          <tr>
            <td class="tabular col-sticky-rank"><span class="rank-badge ${badgeCls}">${st.total > 0 ? st.rank + 'º' : '—'}</span></td>
            <td class="col-sticky-title">
              <strong>${escapeHtml(st.solution.code)} — ${escapeHtml(st.solution.title)}</strong>
              <div style="font-size:0.75rem;color:var(--color-text-muted);">${escapeHtml(st.solution.category)}</div>
            </td>
            <td class="tabular">${st.total}</td>
            <td class="tabular">
              <div class="table-bar-cell">
                <strong>${st.total ? formatNumber(st.avg, 2) + '★' : '—'}</strong>
                <span class="micro-bar" aria-hidden="true"><span class="micro-bar__fill micro-bar__fill--primary" style="width:${avgPct.toFixed(0)}%"></span></span>
              </div>
            </td>
            <td class="tabular">
              <div class="table-bar-cell">
                <span>${st.total ? formatPercent(st.positivePct, 0) : '—'}</span>
                <span class="micro-bar" aria-hidden="true"><span class="micro-bar__fill" style="width:${posPct.toFixed(0)}%"></span></span>
              </div>
            </td>
            <td class="tabular">${st.counts[1]}</td>
            <td class="tabular">${st.counts[2]}</td>
            <td class="tabular">${st.counts[3]}</td>
            <td class="tabular">${st.counts[4]}</td>
            <td class="tabular">${st.counts[5]}</td>
          </tr>
        `;
      })
      .join('');

    // Atualiza indicador visual de ordenação ativa nos cabeçalhos
    const baseLabels = {
      rank: 'Pos.', title: 'Solução', total: 'Votos', avg: 'Média', positivePct: '% Positivas',
      c1: '1★', c2: '2★', c3: '3★', c4: '4★', c5: '5★',
    };
    document.querySelectorAll('[data-sort-key]').forEach((btn) => {
      const k = btn.dataset.sortKey;
      const isActive = filters.sortKey === k;
      btn.classList.toggle('is-sorted', isActive);
      btn.setAttribute('aria-sort', isActive ? (filters.sortDir === 'asc' ? 'ascending' : 'descending') : 'none');
      const arrow = isActive ? (filters.sortDir === 'asc' ? ' ▲' : ' ▼') : (['c1', 'c2', 'c3', 'c4', 'c5'].includes(k) ? '' : ' ⇅');
      btn.textContent = (baseLabels[k] || k) + arrow;
    });
  }

  function renderIndividualReport() {
    const container = document.getElementById('individual-report-content');
    if (!container) return;

    const { escapeHtml, formatNumber } = window.DeliveryApp;
    const rest = raw.restaurants.find((r) => r.id === filters.reportRestaurantId);

    if (!rest) {
      destroyChart('individual');
      container.innerHTML = `<p style="color:var(--color-text-muted);font-size:0.9rem;">Selecione um restaurante participante para visualizar o relatório individual.</p>`;
      return;
    }

    const rVotes = raw.votes.filter((v) => v.restaurant_id === rest.id);
    const solMap = new Map(raw.solutions.map((s) => [s.id, s]));
    const avg = rVotes.length ? rVotes.reduce((a, b) => a + Number(b.rating), 0) / rVotes.length : 0;

    const favorites = rVotes
      .filter((v) => Number(v.rating) >= 4)
      .sort((a, b) => b.rating - a.rating);
    const least = rVotes
      .filter((v) => Number(v.rating) <= 2)
      .sort((a, b) => a.rating - b.rating);
    const authorizedComments = rVotes.filter((v) => v.allow_comment_public && v.comment);

    container.innerHTML = `
      <div class="report-grid">
        <div style="display:flex;flex-direction:column;gap:0.9rem;">
          <div style="display:flex;flex-wrap:wrap;gap:0.65rem;align-items:center;justify-content:space-between;background:var(--color-bg);padding:1rem;border-radius:var(--radius-sm);border:1px solid var(--color-border);">
            <div>
              <h3 style="font-size:1.15rem;">${escapeHtml(rest.name)} ${rest.is_anonymous ? '<span class="badge badge-accent" style="vertical-align:middle;margin-left:0.25rem;">Anônimo</span>' : ''}</h3>
              <span style="font-size:0.84rem;color:var(--color-text-muted);">${escapeHtml([rest.category, rest.neighborhood].filter(Boolean).join(' • '))}</span>
            </div>
            <div style="display:flex;gap:1rem;">
              <div style="text-align:center;">
                <strong class="tabular" style="font-family:var(--font-display);font-size:1.25rem;color:var(--color-primary);display:block;">${rVotes.length}/${raw.solutions.length}</strong>
                <span style="font-size:0.74rem;color:var(--color-text-muted);">avaliadas</span>
              </div>
              <div style="text-align:center;">
                <strong class="tabular" style="font-family:var(--font-display);font-size:1.25rem;color:var(--color-text);display:block;">${rVotes.length ? formatNumber(avg, 2) + ' ★' : '—'}</strong>
                <span style="font-size:0.74rem;color:var(--color-text-muted);">média geral</span>
              </div>
            </div>
          </div>

          <div class="report-lists">
            <div>
              <h4 style="font-size:0.82rem;text-transform:uppercase;letter-spacing:0.05em;color:var(--color-success);margin-bottom:0.5rem;">Propostas favoritas (4–5★)</h4>
              <div style="display:flex;flex-direction:column;gap:0.4rem;">
                ${
                  favorites.length
                    ? favorites
                        .map((v) => {
                          const s = solMap.get(Number(v.solution_id));
                          return `<div class="report-item"><span style="font-size:0.85rem;">${escapeHtml(s ? s.title : 'Solução ' + v.solution_id)}</span><strong class="badge badge-accent">${v.rating}★</strong></div>`;
                        })
                        .join('')
                    : '<p style="font-size:0.84rem;color:var(--color-text-muted);">Nenhuma nota 4 ou 5 registrada.</p>'
                }
              </div>
            </div>

            <div>
              <h4 style="font-size:0.82rem;text-transform:uppercase;letter-spacing:0.05em;color:var(--color-text-muted);margin-bottom:0.5rem;">Menos interessantes (1–2★)</h4>
              <div style="display:flex;flex-direction:column;gap:0.4rem;">
                ${
                  least.length
                    ? least
                        .map((v) => {
                          const s = solMap.get(Number(v.solution_id));
                          return `<div class="report-item"><span style="font-size:0.85rem;">${escapeHtml(s ? s.title : 'Solução ' + v.solution_id)}</span><strong class="badge badge-neutral">${v.rating}★</strong></div>`;
                        })
                        .join('')
                    : '<p style="font-size:0.84rem;color:var(--color-text-muted);">Nenhuma nota 1 ou 2 registrada.</p>'
                }
              </div>
            </div>
          </div>

          <div>
            <h4 style="font-size:0.82rem;text-transform:uppercase;letter-spacing:0.05em;color:var(--color-primary);margin-bottom:0.5rem;">Comentários autorizados</h4>
            <div style="display:flex;flex-direction:column;gap:0.5rem;">
              ${
                authorizedComments.length
                  ? authorizedComments
                      .map((v) => {
                        const s = solMap.get(Number(v.solution_id));
                        return `
                          <div class="report-comment">
                            <strong style="font-size:0.82rem;color:var(--color-text);">${escapeHtml(s ? s.title : 'Solução ' + v.solution_id)} (${v.rating}★)</strong>
                            <p style="font-size:0.86rem;margin-top:0.2rem;">"${escapeHtml(v.comment)}"</p>
                          </div>`;
                      })
                      .join('')
                  : '<p style="font-size:0.83rem;color:var(--color-text-muted);">Nenhum comentário público autorizado por este restaurante (LGPD).</p>'
              }
            </div>
          </div>
        </div>

        <div class="chart-box chart-box--tall">
          <canvas id="chart-individual" aria-label="Avaliações das 12 soluções por restaurante"></canvas>
        </div>
      </div>
    `;

    const canvas = document.getElementById('chart-individual');
    if (canvas && window.Chart) {
      destroyChart('individual');
      const vMap = new Map(rVotes.map((v) => [Number(v.solution_id), Number(v.rating)]));
      charts.individual = new Chart(canvas, {
        type: 'bar',
        data: {
          labels: raw.solutions.map((s) => `${s.code}. ${s.title.length > 26 ? s.title.slice(0, 25) + '…' : s.title}`),
          datasets: [
            {
              label: 'Nota do restaurante',
              data: raw.solutions.map((s) => vMap.get(s.id) || 0),
              backgroundColor: raw.solutions.map((s) => {
                const n = vMap.get(s.id) || 0;
                return n >= 4 ? '#FFC300' : n === 3 ? '#D4C090' : n > 0 ? '#A8A095' : '#EFE3C4';
              }),
              borderRadius: 6,
              maxBarThickness: 20,
            },
          ],
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#1F1F1F',
              callbacks: {
                label(ctx) {
                  return ctx.parsed.x > 0 ? `Nota: ${ctx.parsed.x} ★` : 'Ainda não avaliada';
                },
              },
            },
          },
          scales: {
            x: { min: 0, max: 5, ticks: { stepSize: 1, color: '#685E51' }, grid: { color: 'rgba(209, 188, 138, 0.35)' } },
            y: { ticks: { color: '#1F1F1F', font: { size: 11, weight: '600' } }, grid: { display: false } },
          },
        },
      });
    }
  }

  function renderActiveFilterPills() {
    const bar = document.getElementById('active-filters-bar');
    if (!bar) return;
    const { escapeHtml } = window.DeliveryApp;
    const pills = [];

    if (filters.restaurantId !== 'all') {
      const r = raw.restaurants.find((x) => x.id === filters.restaurantId);
      pills.push({ key: 'restaurantId', label: `Restaurante: ${r ? r.name : 'selecionado'}` });
    }
    if (filters.solutionId !== 'all') {
      const s = raw.solutions.find((x) => x.id === Number(filters.solutionId));
      pills.push({ key: 'solutionId', label: `Solução: ${s ? s.code : filters.solutionId}` });
    }
    if (filters.category !== 'all') {
      pills.push({ key: 'category', label: `Categoria: ${filters.category}` });
    }
    if (filters.period !== 'all') {
      pills.push({ key: 'period', label: `Período: ${periodLabel()}` });
    }

    if (!pills.length) {
      bar.classList.add('is-hidden');
      bar.innerHTML = '';
      return;
    }

    bar.classList.remove('is-hidden');
    bar.innerHTML = `<span class="text-muted-sm">Filtros ativos:</span>` + pills.map(
      (p) => `<span class="filter-pill">${escapeHtml(p.label)} <button type="button" data-clear-pill="${p.key}" aria-label="Remover filtro ${escapeHtml(p.label)}">✕</button></span>`
    ).join('');

    bar.querySelectorAll('[data-clear-pill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.clearPill;
        filters[k] = 'all';
        if (k === 'period') {
          filters.dateFrom = '';
          filters.dateTo = '';
          const cw = document.getElementById('dash-custom-dates');
          if (cw) cw.style.display = 'none';
          const ps = document.getElementById('dash-filter-period');
          if (ps) ps.value = 'all';
        }
        renderFilterOptions();
        renderDashboard();
      });
    });
  }

  function renderDashboard() {
    const votes = getFilteredVotes();
    const stats = computeSolutionStats(votes);

    const emptyEl = document.getElementById('dash-empty-state');
    const filteredEmptyEl = document.getElementById('dash-filtered-empty');
    const contentEl = document.getElementById('dash-content');

    const hasAnyVotesInDb = raw.votes.length > 0;
    const hasFilteredVotes = votes.length > 0;

    if (emptyEl) {
      emptyEl.style.display = hasAnyVotesInDb ? 'none' : 'flex';
      const demoTestWrap = document.getElementById('empty-demo-test-action');
      if (demoTestWrap) {
        demoTestWrap.style.display = window.DeliveryDB.isDemoMode && !hasAnyVotesInDb ? 'inline-flex' : 'none';
      }
    }
    if (filteredEmptyEl) {
      filteredEmptyEl.classList.toggle('is-hidden', !(hasAnyVotesInDb && !hasFilteredVotes));
    }
    if (contentEl) {
      contentEl.style.display = hasFilteredVotes ? 'block' : 'none';
    }

    const updatedEl = document.getElementById('dash-last-updated');
    if (updatedEl) {
      updatedEl.textContent = `Atualizado em ${window.DeliveryApp.formatDateTime(new Date().toISOString())}`;
    }

    renderActiveFilterPills();
    renderKPIs(votes, stats);

    if (hasFilteredVotes) {
      renderRankingChart(stats);
      renderDistributionChart(votes);
      renderInterestChart(stats);
      renderComparisonChart(votes);
      renderTable(stats);
      renderIndividualReport();
    } else {
      ['ranking', 'distribution', 'interest', 'comparison', 'individual'].forEach(destroyChart);
    }
  }

  function buildExportPayload() {
    const votes = getFilteredVotes();
    const stats = computeSolutionStats(votes);
    const uniqueRestaurants = new Set(votes.map((v) => v.restaurant_id)).size;
    const avg = votes.length ? votes.reduce((a, b) => a + Number(b.rating), 0) / votes.length : 0;

    return {
      projeto: 'Delivery Independente — Jurerê Internacional',
      modo_dados: window.DeliveryDB.isDemoMode ? 'DEMO (LocalStorage)' : 'Supabase',
      contem_dados_teste: window.DeliveryDB.isDemoMode && window.DeliveryDB.hasDemoTestData(),
      gerado_em: new Date().toISOString(),
      filtros: {
        restaurante: filters.restaurantId,
        solucao: filters.solutionId,
        categoria: filters.category,
        periodo: periodLabel(),
      },
      indicadores: {
        restaurantes_participantes: uniqueRestaurants,
        total_avaliacoes: votes.length,
        media_geral: Number(avg.toFixed(2)),
        projetos_prioritarios: stats.filter((s) => s.total > 0 && s.avg >= 4).length,
      },
      ranking: stats.map((st) => ({
        posicao: st.total > 0 ? st.rank : null,
        codigo: st.solution.code,
        solucao: st.solution.title,
        categoria: st.solution.category,
        votos: st.total,
        media: Number(st.avg.toFixed(2)),
        percentual_positivas_4_5: Number(st.positivePct.toFixed(1)),
        estrelas_1: st.counts[1],
        estrelas_2: st.counts[2],
        estrelas_3: st.counts[3],
        estrelas_4: st.counts[4],
        estrelas_5: st.counts[5],
      })),
    };
  }

  function exportCSV() {
    const payload = buildExportPayload();
    const { csvCell, downloadFile, formatDateTime, showToast } = window.DeliveryApp;

    const metaLines = [
      ['Relatório', payload.projeto].map(csvCell).join(';'),
      ['Gerado em', formatDateTime(payload.gerado_em)].map(csvCell).join(';'),
      ['Modo', payload.modo_dados].map(csvCell).join(';'),
      ['Filtros', `Restaurante=${payload.filtros.restaurante} | Solução=${payload.filtros.solucao} | Categoria=${payload.filtros.categoria} | Período=${payload.filtros.periodo}`].map(csvCell).join(';'),
      ['Restaurantes participantes', payload.indicadores.restaurantes_participantes].map(csvCell).join(';'),
      ['Total de avaliações', payload.indicadores.total_avaliacoes].map(csvCell).join(';'),
      ['Média geral', String(payload.indicadores.media_geral).replace('.', ',')].map(csvCell).join(';'),
      '',
    ];

    const header = ['Posição', 'Código', 'Solução', 'Categoria', 'Votos', 'Média', '% Positivas (4-5★)', '1★', '2★', '3★', '4★', '5★'];
    const lines = payload.ranking.map((r) =>
      [
        r.posicao ?? '—',
        r.codigo,
        r.solucao,
        r.categoria,
        r.votos,
        String(r.media).replace('.', ','),
        String(r.percentual_positivas_4_5).replace('.', ',') + '%',
        r.estrelas_1,
        r.estrelas_2,
        r.estrelas_3,
        r.estrelas_4,
        r.estrelas_5,
      ]
        .map(csvCell)
        .join(';')
    );

    downloadFile(
      `dashboard-delivery-jurere-${new Date().toISOString().slice(0, 10)}.csv`,
      '\uFEFF' + [...metaLines, header.join(';'), ...lines].join('\r\n'),
      'text/csv;charset=utf-8'
    );
    showToast('Relatório CSV exportado.', 'success');
  }

  function exportJSON() {
    const payload = buildExportPayload();
    window.DeliveryApp.downloadFile(
      `dashboard-delivery-jurere-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(payload, null, 2),
      'application/json'
    );
    window.DeliveryApp.showToast('Dados consolidados em JSON exportados.', 'success');
  }

  async function loadDashboard() {
    try {
      const [solutions, restaurants, votes] = await Promise.all([
        window.DeliveryDB.getSolutions(false),
        window.DeliveryDB.getPublicRestaurants(),
        window.DeliveryDB.getPublicVotes(),
      ]);
      raw.solutions = solutions;
      raw.restaurants = restaurants;
      raw.votes = votes;
      renderFilterOptions();
      renderDashboard();
    } catch (err) {
      window.DeliveryApp.showToast('Erro ao carregar dados do dashboard.', 'error');
      console.error(err);
    }
  }

  function preparePrintCharts() {
    Object.values(charts).forEach((chart) => {
      if (!chart || !chart.canvas) return;
      const box = chart.canvas.parentElement;
      if (!box) return;
      try {
        // Garante que o canvas esteja renderizado com nitidez antes da captura
        chart.draw();
        const dataUrl = chart.toBase64Image('image/png', 1);
        let img = box.querySelector('.print-chart-img');
        if (!img) {
          img = document.createElement('img');
          img.className = 'print-chart-img';
          img.alt = chart.canvas.getAttribute('aria-label') || 'Gráfico do dashboard';
          box.appendChild(img);
        }
        img.src = dataUrl;
        box.classList.add('has-print-img');
      } catch (err) {
        console.warn('Falha ao capturar gráfico para impressão:', err);
      }
    });
  }

  function cleanupPrintState() {
    document.querySelectorAll('.chart-box.has-print-img').forEach((box) => {
      box.classList.remove('has-print-img');
      const img = box.querySelector('.print-chart-img');
      if (img) img.remove();
    });
    document.body.classList.remove('print-individual-only');

    const printTitle = document.querySelector('.print-only h1');
    if (printTitle) {
      printTitle.textContent = 'Relatório Executivo — Delivery Independente (Jurerê Internacional)';
    }
  }

  function triggerPrint({ individualOnly = false } = {}) {
    cleanupPrintState();
    const printTitle = document.querySelector('.print-only h1');
    if (individualOnly) {
      document.body.classList.add('print-individual-only');
      const rest = raw.restaurants.find((r) => r.id === filters.reportRestaurantId);
      if (printTitle && rest) {
        printTitle.textContent = `Relatório Individual — ${rest.name}`;
      }
    }
    preparePrintCharts();
    // Dá um frame para o navegador aplicar as imagens estáticas antes de abrir o diálogo de impressão
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.print();
      });
    });
  }

  function bindControls() {
    const on = (id, evt, fn) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener(evt, fn);
    };

    on('dash-filter-restaurant', 'change', (e) => {
      filters.restaurantId = e.target.value;
      if (e.target.value !== 'all') {
        filters.reportRestaurantId = e.target.value;
        const repSel = document.getElementById('report-restaurant-select');
        if (repSel) repSel.value = e.target.value;
      }
      renderDashboard();
    });

    on('dash-filter-solution', 'change', (e) => {
      filters.solutionId = e.target.value;
      renderDashboard();
    });

    on('dash-filter-category', 'change', (e) => {
      filters.category = e.target.value;
      renderDashboard();
    });

    on('dash-filter-period', 'change', (e) => {
      filters.period = e.target.value;
      const customWrap = document.getElementById('dash-custom-dates');
      if (customWrap) customWrap.style.display = filters.period === 'custom' ? 'grid' : 'none';
      renderDashboard();
    });

    on('dash-date-from', 'change', (e) => { filters.dateFrom = e.target.value; renderDashboard(); });
    on('dash-date-to', 'change', (e) => { filters.dateTo = e.target.value; renderDashboard(); });

    on('dash-clear-filters', 'click', () => {
      filters.restaurantId = 'all';
      filters.solutionId = 'all';
      filters.category = 'all';
      filters.period = 'all';
      filters.dateFrom = '';
      filters.dateTo = '';
      filters.distSolutionId = 'all';
      filters.compareSolutionId = 'all';
      const customWrap = document.getElementById('dash-custom-dates');
      if (customWrap) customWrap.style.display = 'none';
      renderFilterOptions();
      document.getElementById('dash-filter-period').value = 'all';
      renderDashboard();
    });

    on('chart-dist-solution', 'change', (e) => {
      filters.distSolutionId = e.target.value;
      renderDistributionChart(getFilteredVotes());
    });

    on('chart-comp-solution', 'change', (e) => {
      filters.compareSolutionId = e.target.value;
      renderComparisonChart(getFilteredVotes());
    });

    on('report-restaurant-select', 'change', (e) => {
      filters.reportRestaurantId = e.target.value;
      renderIndividualReport();
    });

    on('table-search', 'input', (e) => {
      filters.tableSearch = e.target.value;
      renderTable(computeSolutionStats(getFilteredVotes()));
    });

    document.querySelectorAll('[data-sort-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.sortKey;
        if (filters.sortKey === key) {
          filters.sortDir = filters.sortDir === 'asc' ? 'desc' : 'asc';
        } else {
          filters.sortKey = key;
          filters.sortDir = key === 'title' || key === 'rank' ? 'asc' : 'desc';
        }
        renderTable(computeSolutionStats(getFilteredVotes()));
      });
    });

    on('btn-export-csv', 'click', exportCSV);
    on('btn-export-json', 'click', exportJSON);
    on('btn-export-pdf', 'click', () => triggerPrint({ individualOnly: false }));
    on('btn-print-report', 'click', () => triggerPrint({ individualOnly: false }));
    on('btn-filtered-clear', 'click', () => {
      const clearBtn = document.getElementById('dash-clear-filters');
      if (clearBtn) clearBtn.click();
    });
    on('btn-print-individual', 'click', () => triggerPrint({ individualOnly: true }));

    // Também protege impressões disparadas via Ctrl+P / menu do navegador
    window.addEventListener('beforeprint', preparePrintCharts);
    window.addEventListener('afterprint', cleanupPrintState);

    on('empty-demo-test-action', 'click', async () => {
      await window.DeliveryDB.loadDemoTestDataset();
      window.DeliveryApp.showToast('Dados simulados de teste carregados ([TESTE]).', 'success');
      window.DeliveryApp.renderSystemBanners();
      await loadDashboard();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!document.getElementById('kpi-restaurants')) return;
    bindControls();
    loadDashboard();

    window.addEventListener('dij:votes-updated', () => loadDashboard());
    window.addEventListener('storage', (e) => {
      if (e.key && e.key.startsWith('dij_')) loadDashboard();
    });
  });
})();
