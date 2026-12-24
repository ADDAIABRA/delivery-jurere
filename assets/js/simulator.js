/* ==========================================================================
   DELIVERY INDEPENDENTE — JURERÊ INTERNACIONAL
   Simulador Interativo de Custos de Delivery (Página 1 — O Problema)
   ========================================================================== */

(function () {
  'use strict';

  function initSimulator() {
    const form = document.getElementById('delivery-simulator-form');
    if (!form || !window.DeliveryApp) return;

    const { formatCurrency, formatCurrencyCompact, formatNumber } = window.DeliveryApp;

    const fields = {
      revenue: { num: document.getElementById('sim-revenue'), range: document.getElementById('sim-revenue-range'), pill: document.getElementById('sim-revenue-pill') },
      commission: { num: document.getElementById('sim-commission'), range: document.getElementById('sim-commission-range'), pill: document.getElementById('sim-commission-pill') },
      migration: { num: document.getElementById('sim-migration'), range: document.getElementById('sim-migration-range'), pill: document.getElementById('sim-migration-pill') },
      paymentCost: { num: document.getElementById('sim-payment-cost'), range: document.getElementById('sim-payment-cost-range'), pill: document.getElementById('sim-payment-cost-pill') },
      ticket: { num: document.getElementById('sim-ticket'), range: document.getElementById('sim-ticket-range'), pill: document.getElementById('sim-ticket-pill') },
      monthlyFee: { num: document.getElementById('sim-monthly-fee'), pill: document.getElementById('sim-monthly-fee-pill') },
    };

    const out = {
      currentComm: document.getElementById('out-current-commission'),
      avoidedComm: document.getElementById('out-avoided-commission'),
      ownOrders: document.getElementById('out-own-orders'),
      ownOrdersSub: document.getElementById('out-own-orders-sub'),
      newChannelCost: document.getElementById('out-new-channel-cost'),
      newChannelSub: document.getElementById('out-new-channel-sub'),
      netSavings: document.getElementById('out-net-savings'),
      netSavingsYear: document.getElementById('out-net-savings-year'),
      cideRef: document.getElementById('out-cide-reference'),
    };

    let chartInstance = null;

    function clampNum(val, min, max, fallback) {
      const n = parseFloat(String(val).replace(',', '.'));
      if (Number.isNaN(n)) return fallback;
      return Math.min(max, Math.max(min, n));
    }

    function updateChart({ currentCommission, remainingCommission, newChannelCosts, netSavings }) {
      const canvas = document.getElementById('simulator-chart');
      if (!canvas || !window.Chart) return;

      const labels = ['Cenário atual\n(100% marketplace)', 'Cenário híbrido\n(com canal próprio)'];
      const data = {
        labels: ['Cenário atual (marketplace)', 'Cenário híbrido (com canal próprio)'],
        datasets: [
          {
            label: 'Comissão no marketplace',
            data: [Math.round(currentCommission), Math.round(remainingCommission)],
            backgroundColor: '#C62828',
            borderRadius: 8,
            maxBarThickness: 72,
          },
          {
            label: 'Custos do canal próprio',
            data: [0, Math.round(newChannelCosts)],
            backgroundColor: '#FFC300',
            borderRadius: 8,
            maxBarThickness: 72,
          },
          {
            label: 'Economia líquida estimada',
            data: [0, Math.max(0, Math.round(netSavings))],
            backgroundColor: '#246A3C',
            borderRadius: 8,
            maxBarThickness: 72,
          },
        ],
      };

      if (chartInstance) {
        chartInstance.data = data;
        chartInstance.update('none');
        return;
      }

      chartInstance = new Chart(canvas, {
        type: 'bar',
        data,
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                usePointStyle: true,
                pointStyle: 'circle',
                padding: 16,
                color: '#1F1F1F',
                font: { family: 'Inter, sans-serif', size: 12, weight: '600' },
              },
            },
            tooltip: {
              backgroundColor: '#1F1F1F',
              titleColor: '#FFF8E7',
              bodyColor: '#FFF8E7',
              padding: 12,
              cornerRadius: 8,
              callbacks: {
                label(ctx) {
                  return `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y)}`;
                },
              },
            },
          },
          scales: {
            x: {
              stacked: true,
              grid: { display: false },
              ticks: { color: '#464038', font: { family: 'Inter, sans-serif', size: 11, weight: '600' } },
            },
            y: {
              stacked: true,
              beginAtZero: true,
              grid: { color: 'rgba(209, 188, 138, 0.35)' },
              ticks: {
                color: '#685E51',
                font: { family: 'Inter, sans-serif', size: 11 },
                callback(val) {
                  return formatCurrencyCompact(val);
                },
              },
            },
          },
        },
      });
    }

    function syncRangeFill(rangeEl) {
      if (!rangeEl) return;
      const min = parseFloat(rangeEl.min) || 0;
      const max = parseFloat(rangeEl.max) || 100;
      const val = parseFloat(rangeEl.value) || 0;
      const pct = Math.min(100, Math.max(0, ((val - min) / (max - min || 1)) * 100));
      rangeEl.style.setProperty('--range-pct', `${pct.toFixed(1)}%`);
    }

    function calculate() {
      const revenue = clampNum(fields.revenue.num.value, 0, 10000000, 50000);
      const commissionPct = clampNum(fields.commission.num.value, 0, 50, 20);
      const migrationPct = clampNum(fields.migration.num.value, 0, 100, 30);
      const paymentPct = clampNum(fields.paymentCost.num.value, 0, 20, 2.5);
      const ticket = Math.max(1, clampNum(fields.ticket.num.value, 1, 5000, 60));
      const monthlyFee = clampNum(fields.monthlyFee.num.value, 0, 50000, 0);

      Object.values(fields).forEach((f) => syncRangeFill(f.range));

      // Atualiza pills de leitura rápida
      if (fields.revenue.pill) fields.revenue.pill.textContent = formatCurrencyCompact(revenue);
      if (fields.commission.pill) fields.commission.pill.textContent = `${formatNumber(commissionPct, 1)}%`;
      if (fields.migration.pill) fields.migration.pill.textContent = `${formatNumber(migrationPct, 0)}%`;
      if (fields.paymentCost.pill) fields.paymentCost.pill.textContent = `${formatNumber(paymentPct, 1)}%`;
      if (fields.ticket.pill) fields.ticket.pill.textContent = formatCurrency(ticket);
      if (fields.monthlyFee.pill) fields.monthlyFee.pill.textContent = formatCurrency(monthlyFee);

      // Fórmulas explícitas
      const currentCommission = revenue * (commissionPct / 100);
      const migratedRevenue = revenue * (migrationPct / 100);
      const avoidedCommission = migratedRevenue * (commissionPct / 100);
      const remainingCommission = currentCommission - avoidedCommission;

      const totalOrders = revenue / ticket;
      const ownOrders = Math.round(migratedRevenue / ticket);

      const paymentFees = migratedRevenue * (paymentPct / 100);
      const newChannelCosts = paymentFees + monthlyFee;

      // Economia potencial = receita migrada × comissão evitada − custos incrementais do canal próprio
      const netSavings = avoidedCommission - newChannelCosts;

      // Referência tributária ilustrativa sobre a comissão da plataforma (5% CIDE-Digital sobre comissão hipotética)
      const cideRef = currentCommission * 0.05;

      out.currentComm.textContent = formatCurrency(currentCommission);
      out.avoidedComm.textContent = formatCurrency(avoidedCommission);
      out.ownOrders.textContent = `${formatNumber(ownOrders, 0)} pedidos`;
      out.ownOrdersSub.textContent = `de ~${formatNumber(Math.round(totalOrders), 0)} pedidos/mês (${formatCurrencyCompact(migratedRevenue)} migrados)`;
      out.newChannelCost.textContent = formatCurrency(newChannelCosts);
      out.newChannelSub.textContent = monthlyFee > 0
        ? `Pagamentos (${formatCurrency(paymentFees)}) + mensalidade (${formatCurrency(monthlyFee)})`
        : `Taxa de pagamento de ${formatNumber(paymentPct, 1)}% sobre ${formatCurrencyCompact(migratedRevenue)}`;
      out.netSavings.textContent = formatCurrency(netSavings);
      const highlightCard = out.netSavings.closest('.sim-kpi--highlight');
      if (highlightCard) highlightCard.classList.toggle('sim-kpi--negative', netSavings < 0);
      const savingsPct = currentCommission > 0 ? (netSavings / currentCommission) * 100 : 0;
      out.netSavingsYear.textContent = netSavings >= 0
        ? `≈ ${formatNumber(savingsPct, 1)}% da comissão atual • Projeção anual: ${formatCurrency(netSavings * 12)}`
        : 'Neste cenário, os custos do canal próprio superam a comissão evitada.';

      document.querySelectorAll('[data-sim-scenario]').forEach((btn) => {
        btn.classList.toggle('is-active', Number(btn.dataset.simScenario) === migrationPct);
      });

      if (out.cideRef) {
        out.cideRef.textContent = formatCurrency(cideRef);
      }

      updateChart({
        currentCommission,
        remainingCommission,
        newChannelCosts,
        netSavings,
      });
    }

    // Sincroniza range ↔ number
    Object.values(fields).forEach((f) => {
      if (f.num) {
        f.num.addEventListener('input', () => {
          if (f.range) f.range.value = f.num.value;
          calculate();
        });
      }
      if (f.range) {
        f.range.addEventListener('input', () => {
          if (f.num) f.num.value = f.range.value;
          calculate();
        });
      }
    });

    document.querySelectorAll('[data-sim-scenario]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pct = Number(btn.dataset.simScenario);
        fields.migration.num.value = pct;
        fields.migration.range.value = pct;
        calculate();
      });
    });

    const presetBtn = document.getElementById('sim-apply-preset');
    if (presetBtn) {
      presetBtn.addEventListener('click', () => {
        fields.revenue.num.value = 50000;
        fields.revenue.range.value = 50000;
        fields.commission.num.value = 20;
        fields.commission.range.value = 20;
        fields.migration.num.value = 30;
        fields.migration.range.value = 30;
        fields.paymentCost.num.value = 2.5;
        fields.paymentCost.range.value = 2.5;
        fields.ticket.num.value = 60;
        fields.ticket.range.value = 60;
        fields.monthlyFee.num.value = 249;
        calculate();
      });
    }

    calculate();
  }

  document.addEventListener('DOMContentLoaded', initSimulator);
})();
