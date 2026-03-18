// --- ESTADO E VARIÁVEIS ---
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let myChart = null;

// --- ELEMENTOS DO DOM ---
const form = document.getElementById('transaction-form');
const navLinks = document.querySelectorAll('.nav-link');
const views = document.querySelectorAll('.view');
const welcomeTitle = document.getElementById('welcome-title');
const nameInput = document.getElementById('settings-name');

// --- NAVEGAÇÃO SPA ---
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = link.getAttribute('data-target');
        
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');

        views.forEach(v => v.style.display = 'none');
        document.getElementById(target).style.display = 'block';

        if(target === 'view-dashboard') updateChart();
        if(target === 'view-transactions') renderHistory();
    });
});

// --- LÓGICA DE FINANÇAS ---
function updateApp() {
    const amounts = transactions.map(t => t.amount);
    const total = amounts.reduce((acc, it) => acc + it, 0);
    const inc = amounts.filter(v => v > 0).reduce((acc, it) => acc + it, 0);
    const exp = Math.abs(amounts.filter(v => v < 0).reduce((acc, it) => acc + it, 0));

    const format = (v) => v.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});
    
    document.getElementById('total-balance').innerText = format(total);
    document.getElementById('total-income').innerText = format(inc);
    document.getElementById('total-expense').innerText = format(exp);
    
    updateChart();
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

function renderHistory() {
    const list = document.getElementById('full-history-list');
    list.innerHTML = transactions.length ? '' : '<p style="color:var(--text-dim)">Nenhuma transação registrada.</p>';
    
    // Mostra as mais recentes primeiro
    [...transactions].reverse().forEach(t => {
        const li = document.createElement('li');
        li.className = 'item';
        li.innerHTML = `
            <div><strong>${t.desc}</strong><br><small style="color:var(--text-dim)">${t.category}</small></div>
            <span class="${t.amount > 0 ? 'pos' : 'neg'}">${t.amount.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}</span>
        `;
        list.appendChild(li);
    });
}

// --- GRÁFICO ---
function updateChart() {
    const canvas = document.getElementById('financeChart');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    
    const expenseData = transactions.filter(t => t.amount < 0);
    const categories = [...new Set(expenseData.map(t => t.category))];
    const dataValues = categories.map(cat => 
        expenseData.filter(t => t.category === cat).reduce((a, b) => a + Math.abs(b.amount), 0)
    );

    if(myChart) myChart.destroy();
    
    if(expenseData.length === 0) return;

    myChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: categories,
            datasets: [{
                data: dataValues,
                backgroundColor: ['#6366f1', '#a855f7', '#10b981', '#f59e0b', '#ef4444', '#ec4899'],
                borderWidth: 0,
                hoverOffset: 20
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom', labels: { color: '#94a3b8', padding: 20, font: { family: 'Inter', size: 12 } } }
            },
            cutout: '75%'
        }
    });
}

// --- CONFIGURAÇÕES ---
function saveSettings() {
    const name = nameInput.value.trim();
    if(name) {
        localStorage.setItem('userName', name);
        applyName(name);
        alert("Configurações salvas!");
    }
}

function applyName(name) {
    welcomeTitle.innerText = `Olá, ${name}`;
}

function clearData() {
    if(confirm("Tem certeza? Isso apagará todo o seu histórico financeiro.")) {
        transactions = [];
        localStorage.removeItem('transactions');
        updateApp();
        renderHistory();
        alert("Dados resetados.");
    }
}

// --- INICIALIZAÇÃO ---
form.addEventListener('submit', (e) => {
    e.preventDefault();
    const desc = document.getElementById('desc').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const category = document.getElementById('category').value;
    
    transactions.push({
        desc,
        amount: category === 'Entrada' ? amount : -amount,
        category,
        date: new Date().toLocaleDateString()
    });

    updateApp();
    form.reset();
});

// Carregar nome e iniciar app
const savedName = localStorage.getItem('userName') || 'Desenvolvedor';
nameInput.value = savedName;
applyName(savedName);

lucide.createIcons();
updateApp();