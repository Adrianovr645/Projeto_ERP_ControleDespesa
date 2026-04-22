// Global API Base URL
const API_URL = "http://127.0.0.1:8000/api";

// Variables
let revenuesData = [];
let expensesData = [];

// Utility: Format currency (BRL)
const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(value);
};

// Map status for Variance
const getVarianceBadge = (desvio, isRevenue) => {
    if (desvio === 0) {
        return `<span class="badge" style="background: rgba(255,255,255,0.1); color: var(--text-primary)">No Alvo</span>`;
    }
    const positiveImpact = isRevenue ? (desvio > 0) : (desvio < 0);
    
    if (positiveImpact) {
        return `<span class="badge badge-success"><i class="fa-solid fa-arrow-trend-up"></i> Positivo</span>`;
    } else {
        return `<span class="badge badge-danger"><i class="fa-solid fa-arrow-trend-down"></i> Negativo</span>`;
    }
};

// Initialize Chart.js configuration
const initChart = () => {
    const canvas = document.getElementById('balanceChart');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    
    const gradientLine = ctx.createLinearGradient(0, 0, 0, 300);
    gradientLine.addColorStop(0, 'rgba(99, 102, 241, 0.4)'); 
    gradientLine.addColorStop(1, 'rgba(99, 102, 241, 0.0)');

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['01/04', '05/04', '10/04', '15/04', '20/04', '25/04', '30/04', '05/05 (Proj)'],
            datasets: [{
                label: 'Saldo Acumulado (R$)',
                data: [0, 18200, 15400, 15050, 14520, 14520, 14520, 10400],
                borderColor: '#6366f1',
                backgroundColor: gradientLine,
                borderWidth: 3,
                pointBackgroundColor: '#0f172a',
                pointBorderColor: '#6366f1',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6,
                fill: true,
                tension: 0.4 
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    titleColor: '#fff',
                    bodyColor: '#cbd5e1',
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: false,
                    callbacks: {
                        label: function(context) { return formatCurrency(context.raw); }
                    }
                }
            },
            scales: {
                y: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)', drawBorder: false },
                    ticks: {
                        color: '#64748b',
                        callback: function(value) { return 'R$ ' + value / 1000 + 'k'; }
                    }
                },
                x: {
                    grid: { display: false, drawBorder: false },
                    ticks: { color: '#64748b' }
                }
            },
            interaction: {
                intersect: false,
                mode: 'index',
            },
        }
    });
};

// Render Table: Receitas
const renderRevenuesTable = (data) => {
    const tbody = document.getElementById('revenues-body');
    if(!tbody) return;
    tbody.innerHTML = '';
    
    if (data.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted)">Nenhuma receita calculada ainda.</td></tr>`;
        return;
    }

    data.forEach(item => {
        const desvio = item.realizado - item.orcado;
        const colorRealizado = item.realizado >= item.orcado ? 'var(--success)' : 'var(--warning)';
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <strong>${item.categoria}</strong> <span class="tag">${item.codigo}</span>
            </td>
            <td style="color: var(--text-secondary)">${formatCurrency(item.orcado)}</td>
            <td style="color: ${colorRealizado}; font-weight: 600;">${formatCurrency(item.realizado)}</td>
            <td style="color: ${desvio >= 0 ? 'var(--success)' : 'var(--danger)'}">
                ${desvio > 0 ? '+' : ''}${formatCurrency(desvio)}
            </td>
            <td>${getVarianceBadge(desvio, true)}</td>
        `;
        tbody.appendChild(tr);
    });
};

// Render Table: Despesas
const renderExpensesTable = (data) => {
    const tbody = document.getElementById('expenses-body');
    if(!tbody) return;
    tbody.innerHTML = '';

    if (data.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted)">Nenhuma despesa calculada ainda.</td></tr>`;
        return;
    }

    data.forEach(item => {
        const desvio = item.realizado - item.orcado;
        const colorRealizado = item.realizado <= item.orcado ? 'var(--text-primary)' : 'var(--danger)'; 
        const corDesvio = desvio <= 0 ? 'var(--success)' : 'var(--danger)';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <strong>${item.categoria}</strong> <span class="tag">${item.codigo}</span>
            </td>
            <td style="color: var(--text-secondary)">${formatCurrency(item.orcado)}</td>
            <td style="color: ${colorRealizado}; font-weight: 600;">${formatCurrency(item.realizado)}</td>
            <td style="color: ${corDesvio}">
                ${desvio > 0 ? '+' : ''}${formatCurrency(desvio)}
            </td>
            <td>${getVarianceBadge(desvio, false)}</td>
        `;
        tbody.appendChild(tr);
    });
};

// Fetch Variancia Flow
const carregarDadosDoBanco = async () => {
    try {
        const response = await fetch(`${API_URL}/fluxo-caixa/variancia`);
        if(!response.ok) throw new Error("Erro de rede nas APIs Backend");
        const resData = await response.json();
        
        // Povoar front
        renderRevenuesTable(resData.receitas);
        renderExpensesTable(resData.despesas);
        
    } catch (error) {
        console.error("Falha ao comunicar com Python Backend (está rodando na porta 8000?):", error);
        alert("Aviso: Falha ao comunicar com o servidor Backend. Mostrando interface limpa.\n\nGaranta que rodou 'uvicorn main:app' e que o MySQL root:@localhost está ativo.");
    }
};

// Upload Event
const csvInput = document.getElementById('csvFileInput');
if (csvInput) {
    csvInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append("file", file);

        try {
            // Loading alert...
            csvInput.value = ''; // clean for new input
            const btn = document.getElementById('btn-importar');
            const originalHTML = btn.innerHTML;
            btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Processando...`;

            const resp = await fetch(`${API_URL}/importar/csv`, {
                method: "POST",
                body: formData
            });

            const data = await resp.json();
            btn.innerHTML = originalHTML;

            if (resp.ok && data.sucesso) {
                alert(`CSV Importado com sucesso!\n${data.linhas_importadas} transações foram persistidas no MySQL Local.`);
                // Atualiza tabelas na tela:
                await carregarDadosDoBanco();
            } else {
                alert("Erro ao importar: " + (data.detail || JSON.stringify(data)));
            }

        } catch (err) {
            alert("Erro de API: " + err.message);
            document.getElementById('btn-importar').innerHTML = `<i class="fa-solid fa-file-import"></i> Importar CSV`;
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    carregarDadosDoBanco(); // Chamada real ao banco agora!!!
    initChart();
});
