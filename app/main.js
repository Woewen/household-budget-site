// Hearth — household budget site.
// One job: hash routing and the four pages (Dashboard, Transactions,
// Budgets, Reports). All rendering is plain DOM, no framework.

import {
  ALL_CATEGORIES,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  categoryById,
  loadState,
  saveState,
  resetState,
  monthOf,
  monthLabel,
  sumBy,
  formatMoney,
  formatDate,
  availableMonths,
} from './data.js';

let state = loadState();
let editingId = null;
let filterCategory = 'all';
let filterMonth = 'all';

const app = document.getElementById('app');

function uid() {
  return 't' + Date.now().toString(36) + Math.floor(Math.random() * 1000);
}

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function monthTransactions(ym) {
  return state.transactions.filter((t) => monthOf(t.date) === ym);
}

function categoryOptions(type, selected) {
  const list = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  return list.map((c) => `<option value="${c.id}"${c.id === selected ? ' selected' : ''}>${c.name}</option>`).join('');
}

function monthSelect(current) {
  return availableMonths(state.transactions)
    .map((m) => `<option value="${m}"${m === current ? ' selected' : ''}>${monthLabel(m)}</option>`)
    .join('');
}

function nav(active) {
  const link = (hash, label) => `<a href="#/${hash}" class="nav-link${active === hash ? ' active' : ''}">${label}</a>`;
  return `<nav class="nav" aria-label="Main navigation">
    ${link('dashboard', 'Dashboard')}
    ${link('transactions', 'Transactions')}
    ${link('budgets', 'Budgets')}
    ${link('reports', 'Reports')}
  </nav>`;
}

function header(active, title, subtitle) {
  return `<header class="site-header">
    <div class="brand"><span class="brand-mark">⌂</span><span class="brand-name">Hearth</span><span class="brand-tag">Household Budget</span></div>
    ${nav(active)}
  </header>
  <main class="page"><h1>${title}</h1><p class="page-sub">${subtitle}</p>`;
}

function footer() {
  return `</main>
  <footer class="site-footer">
    <span>Hearth keeps your household budget on this device only — nothing is uploaded.</span>
    <button id="reset-data" type="button" class="link-button">Reset demo data</button>
  </footer>`;
}

function wireReset() {
  const btn = document.getElementById('reset-data');
  if (btn) {
    btn.addEventListener('click', () => {
      if (window.confirm('Reset all transactions and budgets back to the demo data?')) {
        state = resetState();
        editingId = null;
        render();
      }
    });
  }
}

// ---------- Dashboard ----------

function renderDashboard() {
  const ym = state.month;
  const txs = monthTransactions(ym).slice().sort((a, b) => b.date.localeCompare(a.date));
  const income = sumBy(txs, 'income');
  const spent = sumBy(txs, 'expense');
  const balance = income - spent;
  const budgetTotal = Object.values(state.budgets).reduce((s, v) => s + v, 0);
  const budgetLeft = budgetTotal - spent;

  const byCat = EXPENSE_CATEGORIES.map((c) => ({
    ...c,
    spent: txs.filter((t) => t.type === 'expense' && t.category === c.id).reduce((s, t) => s + t.amount, 0),
  })).filter((c) => c.spent > 0).sort((a, b) => b.spent - a.spent);
  const maxCat = byCat.length ? byCat[0].spent : 1;

  const bars = byCat.length
    ? byCat.map((c) => `<div class="bar-row">
        <span class="bar-label">${c.name}</span>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.round((c.spent / maxCat) * 100)}%;background:${c.color}"></div></div>
        <span class="bar-value">${formatMoney(c.spent)}</span>
      </div>`).join('')
    : '<p class="empty-note">No spending recorded this month yet.</p>';

  const recent = txs.slice(0, 6).map((t) => {
    const c = categoryById(t.category);
    return `<li class="tx-row">
      <span class="tx-dot" style="background:${c.color}"></span>
      <span class="tx-main"><strong>${escapeHtml(t.note)}</strong><small>${c.name} · ${formatDate(t.date)}</small></span>
      <span class="tx-amount ${t.type}">${t.type === 'income' ? '+' : '−'}${formatMoney(t.amount)}</span>
    </li>`;
  }).join('');

  app.innerHTML = header('dashboard', 'Dashboard', `Your household at a glance for ${monthLabel(ym)}.`) + `
    <div class="month-picker"><label for="month-select">Month</label>
      <select id="month-select">${monthSelect(ym)}</select>
    </div>
    <section class="cards">
      <div class="card income"><span class="card-label">Total income</span><strong class="card-value">${formatMoney(income)}</strong><span class="card-note">${txs.filter((t) => t.type === 'income').length} income entries</span></div>
      <div class="card spending"><span class="card-label">Total spending</span><strong class="card-value">${formatMoney(spent)}</strong><span class="card-note">of ${formatMoney(budgetTotal)} budgeted</span></div>
      <div class="card balance"><span class="card-label">Balance</span><strong class="card-value">${formatMoney(balance)}</strong><span class="card-note">${budgetLeft >= 0 ? formatMoney(budgetLeft) + ' left in the budget' : formatMoney(-budgetLeft) + ' over the budget'}</span></div>
    </section>
    <section class="panel">
      <h2>Spending by category</h2>
      <div class="bars">${bars}</div>
    </section>
    <section class="panel">
      <h2>Recent transactions</h2>
      <ul class="tx-list">${recent || '<li class="empty-note">No transactions this month yet.</li>'}</ul>
      <p><a class="button" href="#/transactions">See all transactions</a></p>
    </section>` + footer();

  document.getElementById('month-select').addEventListener('change', (e) => {
    state.month = e.target.value;
    saveState(state);
    render();
  });
  wireReset();
}

// ---------- Transactions ----------

function txFormHtml(editing) {
  const t = editing || { date: state.month + '-28', type: 'expense', category: 'groceries', amount: '', note: '' };
  return `<section class="panel">
    <h2>${editing ? 'Edit transaction' : 'Add a transaction'}</h2>
    <form id="tx-form" class="form-grid">
      <label>Date<input type="date" name="date" value="${t.date}" required></label>
      <label>Type<select name="type" id="tx-type">
        <option value="expense"${t.type === 'expense' ? ' selected' : ''}>Expense</option>
        <option value="income"${t.type === 'income' ? ' selected' : ''}>Income</option>
      </select></label>
      <label>Category<select name="category" id="tx-category">${categoryOptions(t.type, t.category)}</select></label>
      <label>Amount (¥)<input type="number" name="amount" min="1" step="1" value="${t.amount}" placeholder="0" required></label>
      <label class="wide">Note<input type="text" name="note" value="${escapeHtml(t.note)}" placeholder="What was this for?" maxlength="80" required></label>
      <div class="form-actions wide">
        <button class="button primary" type="submit">${editing ? 'Save changes' : 'Add transaction'}</button>
        ${editing ? '<button class="button" type="button" id="cancel-edit">Cancel</button>' : ''}
      </div>
    </form>
  </section>`;
}

function renderTransactions() {
  let txs = state.transactions.slice().sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  if (filterMonth !== 'all') txs = txs.filter((t) => monthOf(t.date) === filterMonth);
  if (filterCategory !== 'all') txs = txs.filter((t) => t.category === filterCategory);
  const totalIn = sumBy(txs, 'income');
  const totalOut = sumBy(txs, 'expense');

  const editing = editingId ? state.transactions.find((t) => t.id === editingId) : null;

  const rows = txs.map((t) => {
    const c = categoryById(t.category);
    return `<li class="tx-row">
      <span class="tx-dot" style="background:${c.color}"></span>
      <span class="tx-main"><strong>${escapeHtml(t.note)}</strong><small>${c.name} · ${formatDate(t.date)}</small></span>
      <span class="tx-amount ${t.type}">${t.type === 'income' ? '+' : '−'}${formatMoney(t.amount)}</span>
      <span class="tx-actions">
        <button type="button" class="mini-button" data-edit="${t.id}">Edit</button>
        <button type="button" class="mini-button danger" data-delete="${t.id}">Delete</button>
      </span>
    </li>`;
  }).join('');

  app.innerHTML = header('transactions', 'Transactions', 'Every yuan in and out, with filters to find it fast.') + `
    ${txFormHtml(editing)}
    <section class="panel">
      <h2>All transactions <span class="count">${txs.length} shown</span></h2>
      <div class="filters">
        <label>Month <select id="filter-month">
          <option value="all"${filterMonth === 'all' ? ' selected' : ''}>All months</option>
          ${monthSelect(filterMonth === 'all' ? '' : filterMonth)}
        </select></label>
        <label>Category <select id="filter-category">
          <option value="all">All categories</option>
          ${ALL_CATEGORIES.map((c) => `<option value="${c.id}"${filterCategory === c.id ? ' selected' : ''}>${c.name}</option>`).join('')}
        </select></label>
        <span class="filter-totals">In ${formatMoney(totalIn)} · Out ${formatMoney(totalOut)}</span>
      </div>
      <ul class="tx-list">${rows || '<li class="empty-note">No transactions match these filters.</li>'}</ul>
    </section>` + footer();

  const typeSel = document.getElementById('tx-type');
  const catSel = document.getElementById('tx-category');
  typeSel.addEventListener('change', () => {
    catSel.innerHTML = categoryOptions(typeSel.value, '');
  });
  document.getElementById('tx-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const amount = Math.round(Number(fd.get('amount')));
    if (!amount || amount <= 0) return;
    const data = {
      date: String(fd.get('date')),
      type: String(fd.get('type')),
      category: String(fd.get('category')),
      amount,
      note: String(fd.get('note')).trim() || 'Untitled',
    };
    if (editing) {
      Object.assign(editing, data);
    } else {
      state.transactions.push({ id: uid(), ...data });
    }
    editingId = null;
    saveState(state);
    render();
  });
  const cancel = document.getElementById('cancel-edit');
  if (cancel) cancel.addEventListener('click', () => { editingId = null; render(); });
  document.getElementById('filter-month').addEventListener('change', (e) => { filterMonth = e.target.value; render(); });
  document.getElementById('filter-category').addEventListener('change', (e) => { filterCategory = e.target.value; render(); });
  app.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => {
    editingId = b.getAttribute('data-edit');
    render();
    document.getElementById('tx-form')?.scrollIntoView({ behavior: 'smooth' });
  }));
  app.querySelectorAll('[data-delete]').forEach((b) => b.addEventListener('click', () => {
    const t = state.transactions.find((x) => x.id === b.getAttribute('data-delete'));
    if (t && window.confirm(`Delete "${t.note}" (${formatMoney(t.amount)})?`)) {
      state.transactions = state.transactions.filter((x) => x.id !== t.id);
      saveState(state);
      render();
    }
  }));
  wireReset();
}

// ---------- Budgets ----------

function renderBudgets() {
  const ym = state.month;
  const txs = monthTransactions(ym);
  const totalBudget = Object.values(state.budgets).reduce((s, v) => s + v, 0);
  const totalSpent = sumBy(txs, 'expense');

  const rows = EXPENSE_CATEGORIES.map((c) => {
    const spent = txs.filter((t) => t.type === 'expense' && t.category === c.id).reduce((s, t) => s + t.amount, 0);
    const budget = state.budgets[c.id] ?? 0;
    const pct = budget > 0 ? Math.round((spent / budget) * 100) : 0;
    const over = spent > budget;
    return `<li class="budget-row">
      <div class="budget-head">
        <span class="budget-name"><span class="tx-dot" style="background:${c.color}"></span>${c.name}</span>
        <span class="budget-numbers">${formatMoney(spent)} of ${formatMoney(budget)} · ${pct}%</span>
      </div>
      <div class="bar-track budget-track"><div class="bar-fill${over ? ' over' : ''}" style="width:${Math.min(100, pct)}%;background:${over ? '#dc2626' : c.color}"></div></div>
      <div class="budget-foot">
        <span class="${over ? 'over-text' : ''}">${over ? formatMoney(spent - budget) + ' over budget' : formatMoney(budget - spent) + ' left'}</span>
        <label>Monthly budget ¥ <input type="number" min="0" step="50" value="${budget}" data-budget="${c.id}" aria-label="${c.name} monthly budget"></label>
      </div>
    </li>`;
  }).join('');

  app.innerHTML = header('budgets', 'Budgets', `Monthly limits for ${monthLabel(ym)} — edit any amount and it saves at once.`) + `
    <div class="month-picker"><label for="month-select">Month</label>
      <select id="month-select">${monthSelect(ym)}</select>
    </div>
    <section class="cards">
      <div class="card spending"><span class="card-label">Total budgeted</span><strong class="card-value">${formatMoney(totalBudget)}</strong></div>
      <div class="card balance"><span class="card-label">Total spent</span><strong class="card-value">${formatMoney(totalSpent)}</strong><span class="card-note">${Math.round((totalSpent / totalBudget) * 100)}% of the month's budget used</span></div>
    </section>
    <section class="panel">
      <h2>Category budgets</h2>
      <ul class="budget-list">${rows}</ul>
      <p class="hint">Tip: a red bar means that category is already over its monthly limit.</p>
    </section>` + footer();

  document.getElementById('month-select').addEventListener('change', (e) => {
    state.month = e.target.value;
    saveState(state);
    render();
  });
  app.querySelectorAll('[data-budget]').forEach((input) => {
    input.addEventListener('change', () => {
      const v = Math.max(0, Math.round(Number(input.value) || 0));
      state.budgets[input.getAttribute('data-budget')] = v;
      saveState(state);
      render();
    });
  });
  wireReset();
}

// ---------- Reports ----------

function renderReports() {
  const months = availableMonths(state.transactions).slice(0, 6).reverse();
  const monthly = months.map((ym) => {
    const txs = monthTransactions(ym);
    return { ym, income: sumBy(txs, 'income'), spent: sumBy(txs, 'expense') };
  });
  const maxMonthly = Math.max(...monthly.map((m) => Math.max(m.income, m.spent)), 1);

  const monthBars = monthly.map((m) => `
    <div class="month-bar">
      <div class="month-columns">
        <div class="month-col income" style="height:${Math.round((m.income / maxMonthly) * 100)}%" title="Income ${formatMoney(m.income)}"></div>
        <div class="month-col spending" style="height:${Math.round((m.spent / maxMonthly) * 100)}%" title="Spending ${formatMoney(m.spent)}"></div>
      </div>
      <span class="month-bar-label">${m.ym.slice(5)}月</span>
      <span class="month-bar-value">${formatMoney(m.spent)}</span>
    </div>`).join('');

  const allSpent = state.transactions.filter((t) => t.type === 'expense');
  const byCat = EXPENSE_CATEGORIES.map((c) => ({
    ...c,
    spent: allSpent.filter((t) => t.category === c.id).reduce((s, t) => s + t.amount, 0),
  })).filter((c) => c.spent > 0).sort((a, b) => b.spent - a.spent);
  const totalAll = byCat.reduce((s, c) => s + c.spent, 0);
  const top = byCat.slice(0, 5);
  const maxCat = top.length ? top[0].spent : 1;

  const catRows = top.map((c, i) => `<div class="bar-row">
      <span class="bar-label">#${i + 1} ${c.name}</span>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.round((c.spent / maxCat) * 100)}%;background:${c.color}"></div></div>
      <span class="bar-value">${formatMoney(c.spent)} · ${Math.round((c.spent / totalAll) * 100)}%</span>
    </div>`).join('');

  // Insights computed from the data.
  const insights = [];
  const nov = monthly.find((m) => m.ym === '2026-11');
  const oct = monthly.find((m) => m.ym === '2026-10');
  if (nov && oct) {
    const diff = nov.spent - oct.spent;
    insights.push(diff <= 0
      ? `November spending (${formatMoney(nov.spent)}) is ${formatMoney(-diff)} lower than October — the household is saving more.`
      : `November spending (${formatMoney(nov.spent)}) is ${formatMoney(diff)} higher than October. Check the categories above for what grew.`);
    insights.push(`The savings rate in November is ${Math.round(((nov.income - nov.spent) / nov.income) * 100)}% of income (${formatMoney(nov.income - nov.spent)} kept).`);
  }
  if (top[0]) {
    insights.push(`${top[0].name} is the biggest cost over the last six months at ${formatMoney(top[0].spent)} — ${Math.round((top[0].spent / totalAll) * 100)}% of all spending.`);
  }
  const avgSpent = Math.round(monthly.reduce((s, m) => s + m.spent, 0) / monthly.length);
  insights.push(`Average monthly spending over the last ${monthly.length} months is ${formatMoney(avgSpent)}.`);
  const dining = byCat.find((c) => c.id === 'dining');
  if (dining) {
    insights.push(`Dining out totals ${formatMoney(dining.spent)} in six months — cooking two more meals a week would save roughly ${formatMoney(Math.round(dining.spent * 0.25))}.`);
  }

  app.innerHTML = header('reports', 'Reports', 'Six months of household money, side by side.') + `
    <section class="panel">
      <h2>Monthly income vs spending</h2>
      <div class="legend"><span><i class="legend-swatch income"></i>Income</span><span><i class="legend-swatch spending"></i>Spending</span></div>
      <div class="month-chart">${monthBars}</div>
    </section>
    <section class="panel">
      <h2>Top spending categories — last 6 months</h2>
      <div class="bars">${catRows}</div>
      <p class="hint">Total spending in this period: ${formatMoney(totalAll)}.</p>
    </section>
    <section class="panel">
      <h2>What the numbers say</h2>
      <ul class="insights">${insights.map((s) => `<li>${s}</li>`).join('')}</ul>
    </section>` + footer();
  wireReset();
}

// ---------- router ----------

function render() {
  const hash = (location.hash || '#/dashboard').replace(/^#\/?/, '');
  const page = hash.split('/')[0] || 'dashboard';
  if (page === 'transactions') renderTransactions();
  else if (page === 'budgets') renderBudgets();
  else if (page === 'reports') renderReports();
  else renderDashboard();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', render);
render();
