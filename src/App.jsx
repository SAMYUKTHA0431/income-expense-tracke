import { useState, useEffect } from "react";
import { Wallet, TrendingUp, TrendingDown, Plus, Trash2, Pencil, X } from "lucide-react";
import "./App.css";

function App() {
  const [transactions, setTransactions] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("transactions")) || [];
    } catch {
      return [];
    }
  });

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const initialForm = {
    title: "",
    amount: "",
    type: "income",
    category: "Salary",
    date: new Date().toISOString().split("T")[0]
  };

  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }, [transactions]);

  const income = transactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const expenses = transactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const balance = income - expenses;

  const currency = amount =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR"
    }).format(amount);

  const handleSubmit = e => {
    e.preventDefault();

    if (!form.title.trim() || Number(form.amount) <= 0) {
      alert("Enter valid transaction details");
      return;
    }

    if (editingId !== null) {
      setTransactions(prev =>
        prev.map(t =>
          t.id === editingId
            ? { ...form, amount: Number(form.amount), id: editingId }
            : t
        )
      );
    } else {
      setTransactions(prev => [
        ...prev,
        { ...form, amount: Number(form.amount), id: Date.now() }
      ]);
    }

    setForm(initialForm);
    setEditingId(null);
    setShowForm(false);
  };

  const deleteTransaction = id => {
    if (window.confirm("Delete this transaction?")) {
      setTransactions(prev => prev.filter(t => t.id !== id));
    }
  };

  const editTransaction = t => {
    setForm({ ...t, amount: String(t.amount) });
    setEditingId(t.id);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(initialForm);
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo">
          <Wallet size={30} />
          <h2>MoneyTrack</h2>
        </div>

        <button className="add-btn" onClick={() => setShowForm(true)}>
          <Plus size={18} /> Add Transaction
        </button>
      </header>

      <main className="dashboard">
        <h1>Income & Expense Dashboard</h1>
        <p className="subtitle">
          Manage your money and track your financial activities.
        </p>

        <div className="summary-cards">
          <div className="card balance-card">
            <Wallet size={28} />
            <p>Available Balance</p>
            <h2>{currency(balance)}</h2>
          </div>

          <div className="card income-card">
            <TrendingUp size={28} />
            <p>Total Income</p>
            <h2>{currency(income)}</h2>
          </div>

          <div className="card expense-card">
            <TrendingDown size={28} />
            <p>Total Expenses</p>
            <h2>{currency(expenses)}</h2>
          </div>
        </div>

        <section className="transactions-section">
          <div className="section-header">
            <h2>Recent Transactions</h2>
            <span>{transactions.length} Transactions</span>
          </div>

          {transactions.length === 0 ? (
            <div className="empty-state">
              <Wallet size={45} />
              <h3>No transactions yet</h3>
              <p>Add your first income or expense to get started.</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {[...transactions].reverse().map(t => (
                    <tr key={t.id}>
                      <td>{t.title}</td>
                      <td>{t.category}</td>
                      <td>{t.date}</td>
                      <td>
                        <span className={`badge ${t.type}`}>
                          {t.type}
                        </span>
                      </td>
                      <td className={t.type}>
                        {t.type === "income" ? "+" : "-"}
                        {currency(t.amount)}
                      </td>
                      <td>
                        <button
                          className="icon-btn edit"
                          onClick={() => editTransaction(t)}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          className="icon-btn delete"
                          onClick={() => deleteTransaction(t.id)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>
                {editingId !== null ? "Edit Transaction" : "Add Transaction"}
              </h2>
              <button className="close-btn" onClick={closeForm}>
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Transaction Title</label>
              <input
                type="text"
                placeholder="Enter title"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                required
              />

              <label>Amount (₹)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Enter amount"
                value={form.amount}
                onChange={e => setForm({ ...form, amount: e.target.value })}
                required
              />

              <label>Transaction Type</label>
              <select
                value={form.type}
                onChange={e => setForm({ ...form, type: e.target.value })}
              >
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>

              <label>Category</label>
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
              >
                <option>Salary</option>
                <option>Business</option>
                <option>Food</option>
                <option>Shopping</option>
                <option>Transport</option>
                <option>Education</option>
                <option>Health</option>
                <option>Entertainment</option>
                <option>Other</option>
              </select>

              <label>Date</label>
              <input
                type="date"
                value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })}
                required
              />

              <button className="submit-btn" type="submit">
                {editingId !== null ? "Update Transaction" : "Save Transaction"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
