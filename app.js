// Expense Tracker — CRUD app using the browser's localStorage
const STORAGE_KEY = "expense-tracker.expenses";

// ---------- Data layer (CRUD) ----------
function loadExpenses() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveExpenses(expenses) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  } catch {
    /* storage unavailable — data stays in memory for this session */
  }
}

let expenses = loadExpenses();

// Create
function createExpense(data) {
  const expense = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ...data };
  expenses.push(expense);
  saveExpenses(expenses);
  return expense;
}

// Read
function getExpense(id) {
  return expenses.find((e) => e.id === id);
}

// Update
function updateExpense(id, data) {
  expenses = expenses.map((e) => (e.id === id ? { ...e, ...data } : e));
  saveExpenses(expenses);
}

// Delete
function deleteExpense(id) {
  expenses = expenses.filter((e) => e.id !== id);
  saveExpenses(expenses);
}

// ---------- UI ----------
const form = document.getElementById("expenseForm");
const idInput = document.getElementById("expenseId");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const formError = document.getElementById("formError");
const formTitle = document.getElementById("formTitle");
const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");
const list = document.getElementById("expenseList");
const emptyState = document.getElementById("emptyState");
const search = document.getElementById("search");
const filterCategory = document.getElementById("filterCategory");
const toast = document.getElementById("toast");

const money = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" });
const today = () => new Date().toISOString().slice(0, 10);

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2000);
}

function resetForm() {
  form.reset();
  idInput.value = "";
  dateInput.value = today();
  formError.textContent = "";
  formTitle.textContent = "Add expense";
  submitBtn.textContent = "Add expense";
  cancelBtn.classList.add("hidden");
}

function validate() {
  const title = titleInput.value.trim();
  const amount = parseFloat(amountInput.value);
  if (!title) return "Please enter a title.";
  if (!amount || amount <= 0) return "Please enter an amount greater than 0.";
  if (!dateInput.value) return "Please pick a date.";
  return "";
}

function render() {
  const query = search.value.trim().toLowerCase();
  const cat = filterCategory.value;

  const visible = expenses
    .filter((e) => (cat === "All" || e.category === cat) && e.title.toLowerCase().includes(query))
    .sort((a, b) => b.date.localeCompare(a.date));

  list.innerHTML = "";
  for (const e of visible) {
    const li = document.createElement("li");
    li.className = "expense-item";
    li.innerHTML = `
      <div class="expense-main">
        <span class="expense-title"></span>
        <span class="expense-meta">
          <span class="badge"></span>
          <span class="expense-date"></span>
        </span>
      </div>
      <div class="expense-right">
        <span class="expense-amount"></span>
        <button class="btn small edit" data-action="edit" data-id="${e.id}">Edit</button>
        <button class="btn small delete" data-action="delete" data-id="${e.id}">Delete</button>
      </div>`;
    // Set text safely (no HTML injection)
    li.querySelector(".expense-title").textContent = e.title;
    li.querySelector(".badge").textContent = e.category;
    li.querySelector(".expense-date").textContent = new Date(e.date + "T00:00").toLocaleDateString("en-GB", {
      day: "numeric", month: "short", year: "numeric",
    });
    li.querySelector(".expense-amount").textContent = money.format(e.amount);
    list.appendChild(li);
  }

  emptyState.style.display = visible.length ? "none" : "block";
  emptyState.textContent = expenses.length
    ? "No expenses match your search."
    : "No expenses yet. Add your first one above.";

  // Summary
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const month = today().slice(0, 7);
  const monthTotal = expenses.filter((e) => e.date.startsWith(month)).reduce((s, e) => s + e.amount, 0);
  document.getElementById("total").textContent = money.format(total);
  document.getElementById("monthTotal").textContent = money.format(monthTotal);
  document.getElementById("count").textContent = expenses.length;
}

// Submit = Create or Update
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const error = validate();
  if (error) {
    formError.textContent = error;
    return;
  }
  const data = {
    title: titleInput.value.trim(),
    amount: Math.round(parseFloat(amountInput.value) * 100) / 100,
    category: categoryInput.value,
    date: dateInput.value,
  };
  if (idInput.value) {
    updateExpense(idInput.value, data);
    showToast("Expense updated");
  } else {
    createExpense(data);
    showToast("Expense added");
  }
  resetForm();
  render();
});

cancelBtn.addEventListener("click", resetForm);

// Edit / Delete buttons
list.addEventListener("click", (event) => {
  const btn = event.target.closest("button[data-action]");
  if (!btn) return;
  const { action, id } = btn.dataset;

  if (action === "edit") {
    const e = getExpense(id);
    if (!e) return;
    idInput.value = e.id;
    titleInput.value = e.title;
    amountInput.value = e.amount;
    categoryInput.value = e.category;
    dateInput.value = e.date;
    formError.textContent = "";
    formTitle.textContent = "Edit expense";
    submitBtn.textContent = "Save changes";
    cancelBtn.classList.remove("hidden");
    form.scrollIntoView({ behavior: "smooth" });
    titleInput.focus();
  }

  if (action === "delete") {
    deleteExpense(id);
    if (idInput.value === id) resetForm();
    showToast("Expense deleted");
    render();
  }
});

search.addEventListener("input", render);
filterCategory.addEventListener("change", render);

resetForm();
render();

// Export all expenses as a CSV file
function exportCSV() {
  const header = ["Title", "Amount", "Category", "Date"];
  const rows = expenses.map((e) => [e.title, e.amount, e.category, e.date]);
  const csv = [header, ...rows]
    .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  link.download = "expenses.csv";
  link.click();
  showToast("Exported " + expenses.length + " expenses");
}
document.getElementById("exportBtn").addEventListener("click", exportCSV);
