// Hearth — household budget data.
// One job: hold the seed ledger and the localStorage store.
// All amounts are Chinese yuan (¥). Dates are ISO (YYYY-MM-DD).

export const EXPENSE_CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#4f6df5' },
  { id: 'groceries', name: 'Groceries', color: '#2e9e6b' },
  { id: 'dining', name: 'Dining Out', color: '#e07b39' },
  { id: 'transport', name: 'Transport', color: '#7c5cd6' },
  { id: 'utilities', name: 'Utilities', color: '#0e7490' },
  { id: 'entertainment', name: 'Entertainment', color: '#d63384' },
  { id: 'shopping', name: 'Shopping', color: '#b45309' },
  { id: 'health', name: 'Health', color: '#dc2626' },
  { id: 'education', name: 'Education', color: '#2563eb' },
  { id: 'other', name: 'Other', color: '#64748b' },
];

export const INCOME_CATEGORIES = [
  { id: 'salary', name: 'Salary', color: '#2e9e6b' },
  { id: 'freelance', name: 'Freelance', color: '#0e7490' },
  { id: 'refund', name: 'Refund', color: '#64748b' },
  { id: 'other-income', name: 'Other Income', color: '#b45309' },
];

export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export function categoryById(id) {
  return ALL_CATEGORIES.find((c) => c.id === id) ?? { id, name: id, color: '#64748b' };
}

// Monthly budget targets (¥) for each expense category.
export const DEFAULT_BUDGETS = {
  housing: 3800,
  groceries: 2200,
  dining: 1200,
  transport: 600,
  utilities: 800,
  entertainment: 500,
  shopping: 900,
  health: 400,
  education: 600,
  other: 300,
};

// A realistic seed ledger for one household, June – November 2026.
// November is the full month; earlier months are lighter but complete.
function seedTransactions() {
  const rows = [];
  let id = 1;
  const add = (date, type, category, amount, note) => {
    rows.push({ id: `t${id++}`, date, type, category, amount, note });
  };
  // June 2026
  add('2026-06-01', 'income', 'salary', 11800, 'June salary — Chen Wei');
  add('2026-06-02', 'expense', 'housing', 3500, 'Monthly rent');
  add('2026-06-03', 'expense', 'groceries', 486, 'Weekly market run');
  add('2026-06-05', 'expense', 'transport', 120, 'Metro card top-up');
  add('2026-06-07', 'expense', 'dining', 268, 'Hotpot with friends');
  add('2026-06-10', 'expense', 'utilities', 312, 'Electricity bill');
  add('2026-06-12', 'expense', 'groceries', 522, 'Supermarket — rice, oil, fruit');
  add('2026-06-15', 'expense', 'entertainment', 198, 'Cinema tickets');
  add('2026-06-18', 'expense', 'shopping', 459, 'Summer clothes');
  add('2026-06-20', 'expense', 'groceries', 391, 'Weekly market run');
  add('2026-06-22', 'expense', 'health', 156, 'Pharmacy — vitamins');
  add('2026-06-25', 'expense', 'transport', 88, 'Taxi to the station');
  add('2026-06-28', 'expense', 'dining', 342, 'Family dinner');
  // July 2026
  add('2026-07-01', 'income', 'salary', 11800, 'July salary — Chen Wei');
  add('2026-07-02', 'expense', 'housing', 3500, 'Monthly rent');
  add('2026-07-04', 'expense', 'groceries', 512, 'Weekly market run');
  add('2026-07-06', 'expense', 'utilities', 428, 'Electricity + water');
  add('2026-07-09', 'expense', 'education', 580, 'Online English course');
  add('2026-07-11', 'expense', 'groceries', 468, 'Supermarket');
  add('2026-07-14', 'expense', 'dining', 296, 'Noodles and barbecue');
  add('2026-07-16', 'income', 'freelance', 1500, 'Weekend design work');
  add('2026-07-19', 'expense', 'transport', 145, 'Metro card top-up');
  add('2026-07-21', 'expense', 'entertainment', 240, 'Board game night');
  add('2026-07-24', 'expense', 'groceries', 502, 'Weekly market run');
  add('2026-07-27', 'expense', 'shopping', 689, 'New kettle and bedding');
  add('2026-07-30', 'expense', 'health', 210, 'Dental check-up');
  // August 2026
  add('2026-08-01', 'income', 'salary', 11800, 'August salary — Chen Wei');
  add('2026-08-02', 'expense', 'housing', 3500, 'Monthly rent');
  add('2026-08-03', 'expense', 'groceries', 534, 'Weekly market run');
  add('2026-08-06', 'expense', 'utilities', 396, 'Electricity bill');
  add('2026-08-08', 'expense', 'dining', 388, 'Birthday dinner');
  add('2026-08-11', 'expense', 'groceries', 471, 'Supermarket');
  add('2026-08-13', 'expense', 'transport', 132, 'Metro card top-up');
  add('2026-08-16', 'expense', 'entertainment', 320, 'Concert tickets');
  add('2026-08-19', 'expense', 'groceries', 518, 'Weekly market run');
  add('2026-08-22', 'expense', 'shopping', 540, 'Shoes');
  add('2026-08-25', 'expense', 'education', 300, 'Books for the kids');
  add('2026-08-28', 'expense', 'health', 98, 'Pharmacy');
  add('2026-08-30', 'expense', 'dining', 264, 'Weekend brunch');
  // September 2026
  add('2026-09-01', 'income', 'salary', 12100, 'September salary — Chen Wei');
  add('2026-09-02', 'expense', 'housing', 3500, 'Monthly rent');
  add('2026-09-04', 'expense', 'groceries', 498, 'Weekly market run');
  add('2026-09-07', 'expense', 'utilities', 342, 'Electricity + gas');
  add('2026-09-09', 'expense', 'education', 1200, 'Autumn term tuition');
  add('2026-09-12', 'expense', 'groceries', 526, 'Supermarket');
  add('2026-09-15', 'expense', 'transport', 150, 'Metro card top-up');
  add('2026-09-17', 'expense', 'dining', 312, 'Dinner with colleagues');
  add('2026-09-20', 'expense', 'groceries', 489, 'Weekly market run');
  add('2026-09-23', 'income', 'freelance', 900, 'Logo design');
  add('2026-09-25', 'expense', 'entertainment', 176, 'Streaming subscription');
  add('2026-09-27', 'expense', 'shopping', 420, 'Autumn jacket');
  add('2026-09-29', 'expense', 'health', 185, 'Eye check-up');
  // October 2026
  add('2026-10-01', 'income', 'salary', 12100, 'October salary — Chen Wei');
  add('2026-10-02', 'expense', 'housing', 3500, 'Monthly rent');
  add('2026-10-03', 'expense', 'groceries', 512, 'Weekly market run');
  add('2026-10-05', 'expense', 'utilities', 388, 'Electricity bill');
  add('2026-10-08', 'expense', 'groceries', 476, 'Supermarket');
  add('2026-10-10', 'expense', 'dining', 356, 'Hotpot night');
  add('2026-10-13', 'expense', 'transport', 128, 'Metro card top-up');
  add('2026-10-15', 'expense', 'groceries', 504, 'Weekly market run');
  add('2026-10-18', 'expense', 'entertainment', 260, 'Museum and cinema');
  add('2026-10-21', 'expense', 'shopping', 610, 'Winter coat');
  add('2026-10-24', 'expense', 'groceries', 488, 'Weekly market run');
  add('2026-10-26', 'expense', 'health', 240, 'Flu vaccination');
  add('2026-10-28', 'expense', 'dining', 298, 'Family dinner');
  add('2026-10-30', 'expense', 'education', 450, 'Piano lessons');
  // November 2026 — the full current month
  add('2026-11-01', 'income', 'salary', 12100, 'November salary — Chen Wei');
  add('2026-11-01', 'expense', 'housing', 3500, 'Monthly rent');
  add('2026-11-02', 'expense', 'groceries', 486, 'Weekly market run');
  add('2026-11-03', 'expense', 'transport', 120, 'Metro card top-up');
  add('2026-11-04', 'expense', 'dining', 186, 'Lunch with colleagues');
  add('2026-11-05', 'expense', 'utilities', 402, 'Electricity bill');
  add('2026-11-06', 'expense', 'groceries', 524, 'Supermarket — rice, oil, fruit');
  add('2026-11-08', 'expense', 'entertainment', 198, 'Cinema tickets');
  add('2026-11-09', 'expense', 'shopping', 389, 'Daily necessities');
  add('2026-11-11', 'expense', 'shopping', 612, 'Double 11 — household goods');
  add('2026-11-12', 'expense', 'groceries', 471, 'Weekly market run');
  add('2026-11-14', 'expense', 'dining', 342, 'Hotpot with friends');
  add('2026-11-15', 'income', 'freelance', 1200, 'Weekend illustration work');
  add('2026-11-16', 'expense', 'transport', 96, 'Taxi to the station');
  add('2026-11-18', 'expense', 'groceries', 503, 'Weekly market run');
  add('2026-11-20', 'expense', 'health', 168, 'Pharmacy — cold medicine');
  add('2026-11-21', 'expense', 'education', 480, 'Piano lessons');
  add('2026-11-23', 'expense', 'dining', 268, 'Weekend brunch');
  add('2026-11-24', 'expense', 'groceries', 492, 'Weekly market run');
  add('2026-11-25', 'expense', 'utilities', 156, 'Water bill');
  add('2026-11-26', 'expense', 'entertainment', 150, 'Streaming subscription');
  add('2026-11-27', 'expense', 'shopping', 245, 'Winter socks and gloves');
  add('2026-11-28', 'income', 'refund', 320, 'Returned jacket refund');
  return rows;
}

const STORE_KEY = 'hearth-budget-v1';

function freshState() {
  return {
    transactions: seedTransactions(),
    budgets: { ...DEFAULT_BUDGETS },
    month: '2026-11',
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) {
      const state = freshState();
      saveState(state);
      return state;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || typeof parsed.budgets !== 'object') {
      return freshState();
    }
    return { month: '2026-11', ...parsed };
  } catch {
    return freshState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or unavailable: the page still works for the session.
  }
}

export function resetState() {
  const state = freshState();
  saveState(state);
  return state;
}

// ---- helpers shared by the views ----

export function monthOf(date) {
  return date.slice(0, 7);
}

export function monthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  const names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${names[m - 1]} ${y}`;
}

export function sumBy(transactions, type) {
  return transactions.filter((t) => t.type === type).reduce((s, t) => s + t.amount, 0);
}

export function formatMoney(n) {
  return '¥' + n.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

export function formatDate(date) {
  const [y, m, d] = date.split('-').map(Number);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${names[m - 1]} ${d}, ${y}`;
}

export function availableMonths(transactions) {
  const set = new Set(transactions.map((t) => monthOf(t.date)));
  return [...set].sort().reverse();
}
