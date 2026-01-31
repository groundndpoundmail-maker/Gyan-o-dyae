import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { format } from 'date-fns';

function ExpenseManagement() {
  const [expenses, setExpenses] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    category: 'wifi',
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
  });

  const categories = [
    { value: 'wifi', label: 'WiFi' },
    { value: 'furniture', label: 'Furniture' },
    { value: 'electricity', label: 'Electricity' },
    { value: 'maintenance', label: 'Maintenance' },
    { value: 'stationary', label: 'Stationary' },
    { value: 'other', label: 'Other' },
  ];

  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = async () => {
    try {
      const { data, error } = await supabase
        .from('expenses')
        .select('*')
        .order('date', { ascending: false });

      if (error) throw error;
      setExpenses(data || []);
    } catch (error) {
      console.error('Error loading expenses:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const { error } = await supabase
        .from('expenses')
        .insert({
          ...formData,
          amount: parseFloat(formData.amount),
        });

      if (error) throw error;

      alert('Expense added successfully!');
      setShowModal(false);
      setFormData({
        category: 'wifi',
        amount: '',
        description: '',
        date: new Date().toISOString().split('T')[0],
      });
      loadExpenses();
    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  };

  const deleteExpense = async (id) => {
    if (!window.confirm('Are you sure you want to delete this expense?')) return;

    try {
      const { error } = await supabase
        .from('expenses')
        .delete()
        .eq('id', id);

      if (error) throw error;
      loadExpenses();
    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  };

  const getCategoryStats = () => {
    const stats = {};
    categories.forEach(cat => {
      stats[cat.value] = expenses
        .filter(e => e.category === cat.value)
        .reduce((sum, e) => sum + e.amount, 0);
    });
    return stats;
  };

  const categoryStats = getCategoryStats();
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '600' }}>Expense Management</h2>
        <button onClick={() => setShowModal(true)} className="btn btn-primary">
          + Add Expense
        </button>
      </div>

      <div className="stats-grid" style={{ marginBottom: '24px' }}>
        <div className="stat-card">
          <div className="stat-value">₹{totalExpenses.toLocaleString()}</div>
          <div className="stat-label">Total Expenses</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">₹{categoryStats.wifi.toLocaleString()}</div>
          <div className="stat-label">WiFi</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">₹{categoryStats.furniture.toLocaleString()}</div>
          <div className="stat-label">Furniture</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">₹{categoryStats.electricity.toLocaleString()}</div>
          <div className="stat-label">Electricity</div>
        </div>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Category</th>
              <th>Description</th>
              <th>Amount</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((expense) => (
              <tr key={expense.id}>
                <td>{format(new Date(expense.date), 'dd MMM yyyy')}</td>
                <td>
                  <span className="badge badge-warning">
                    {categories.find(c => c.value === expense.category)?.label || expense.category}
                  </span>
                </td>
                <td>{expense.description}</td>
                <td style={{ fontWeight: '600' }}>₹{expense.amount.toLocaleString()}</td>
                <td>
                  <button
                    onClick={() => deleteExpense(expense.id)}
                    className="btn btn-danger"
                    style={{ padding: '6px 12px', fontSize: '14px' }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Expense Modal */}
      {showModal && (
        <div className="modal" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">Add Expense</div>
            <form onSubmit={handleSubmit}>
              <div>
                <label className="label">Category *</label>
                <select
                  className="input"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  required
                >
                  {categories.map(cat => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Amount (₹) *</label>
                <input
                  type="number"
                  className="input"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  required
                  min="0"
                  step="0.01"
                />
              </div>

              <div>
                <label className="label">Description *</label>
                <input
                  type="text"
                  className="input"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                  placeholder="e.g., Monthly WiFi bill, New chairs"
                />
              </div>

              <div>
                <label className="label">Date *</label>
                <input
                  type="date"
                  className="input"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Add Expense
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setFormData({
                      category: 'wifi',
                      amount: '',
                      description: '',
                      date: new Date().toISOString().split('T')[0],
                    });
                  }}
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ExpenseManagement;
