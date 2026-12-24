const form = document.querySelector('#expense-form');
const descriptionInput = document.querySelector('#description');
const amountInput = document.querySelector('#amount');
const categoryInput = document.querySelector('#category');
const list = document.querySelector('#expense-list');
const totalOutput = document.querySelector('#total');
const countOutput = document.querySelector('#entry-count');
const empty = document.querySelector('#empty');

let expenses = JSON.parse(localStorage.getItem('budget-buddy-expenses') || '[]');
const icons = { Food: '✳', Transport: '↗', Shopping: '◇', Bills: '⌂', Health: '＋', Other: '•' };
const money = value => new Intl.NumberFormat('en-PL', {
  style: 'currency', currency: 'PLN'
}).format(value);

function save() {
  localStorage.setItem('budget-buddy-expenses', JSON.stringify(expenses));
}

function render() {
  list.innerHTML = '';
  const total = expenses.reduce((sum, item) => sum + item.amount, 0);
  totalOutput.textContent = money(total);
  countOutput.textContent = `${expenses.length} ${expenses.length === 1 ? 'entry' : 'entries'}`;
  empty.hidden = expenses.length > 0;

  expenses.forEach(expense => {
    const item = document.createElement('li');
    item.className = 'expense';

    const icon = document.createElement('span');
    icon.className = 'category-icon';
    icon.textContent = icons[expense.category] || '•';

    const info = document.createElement('div');
    info.className = 'expense-info';
    const name = document.createElement('div');
    name.className = 'expense-name';
    name.textContent = expense.description;
    const meta = document.createElement('div');
    meta.className = 'expense-meta';
    meta.textContent = `${expense.category} · ${new Date(expense.date).toLocaleDateString()}`;
    info.append(name, meta);

    const amount = document.createElement('span');
    amount.className = 'expense-amount';
    amount.textContent = `− ${money(expense.amount)}`;

    const remove = document.createElement('button');
    remove.className = 'remove';
    remove.type = 'button';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `Delete ${expense.description}`);
    remove.addEventListener('click', () => {
      expenses = expenses.filter(entry => entry.id !== expense.id);
      save();
      render();
    });

    item.append(icon, info, amount, remove);
    list.append(item);
  });
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  if (!description || !Number.isFinite(amount) || amount <= 0) return;

  expenses.unshift({
    id: crypto.randomUUID(),
    description,
    amount: Math.round(amount * 100) / 100,
    category: categoryInput.value,
    date: new Date().toISOString()
  });
  save();
  render();
  form.reset();
  descriptionInput.focus();
});

render();
