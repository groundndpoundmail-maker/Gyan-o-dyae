import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { format } from 'date-fns';

function FeeManagement({ onUpdate }) {
  const [students, setStudents] = useState([]);
  const [fees, setFees] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [formData, setFormData] = useState({
    amount: '',
    due_date: '',
    description: 'Monthly Fee',
  });
  const [filter, setFilter] = useState('all'); // all, pending, paid, overdue

  useEffect(() => {
    loadStudents();
    loadFees();
  }, []);

  const loadStudents = async () => {
    try {
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .order('name');

      if (error) throw error;
      setStudents(data || []);
    } catch (error) {
      console.error('Error loading students:', error);
    }
  };

  const loadFees = async () => {
    try {
      const { data, error } = await supabase
        .from('fees')
        .select(`
          *,
          students (
            name,
            student_id,
            phone
          )
        `)
        .order('due_date', { ascending: false });

      if (error) throw error;
      setFees(data || []);
    } catch (error) {
      console.error('Error loading fees:', error);
    }
  };

  const handleAddFee = async (e) => {
    e.preventDefault();

    try {
      const { error } = await supabase
        .from('fees')
        .insert({
          student_id: selectedStudent.id,
          amount: parseFloat(formData.amount),
          due_date: formData.due_date,
          description: formData.description,
          status: 'pending',
        });

      if (error) throw error;

      alert('Fee added successfully!');
      setShowModal(false);
      setSelectedStudent(null);
      setFormData({
        amount: '',
        due_date: '',
        description: 'Monthly Fee',
      });
      loadFees();
      if (onUpdate) onUpdate();
    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  };

  const markAsPaid = async (feeId) => {
    try {
      const { error } = await supabase
        .from('fees')
        .update({
          status: 'paid',
          paid_date: new Date().toISOString(),
        })
        .eq('id', feeId);

      if (error) throw error;

      loadFees();
      if (onUpdate) onUpdate();
    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  };

  const getFilteredFees = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return fees.filter(fee => {
      if (filter === 'paid') return fee.status === 'paid';
      if (filter === 'pending') return fee.status === 'pending' && new Date(fee.due_date) >= today;
      if (filter === 'overdue') return fee.status === 'pending' && new Date(fee.due_date) < today;
      return true;
    });
  };

  const filteredFees = getFilteredFees();

  const stats = {
    total: fees.reduce((sum, fee) => sum + fee.amount, 0),
    paid: fees.filter(f => f.status === 'paid').reduce((sum, fee) => sum + fee.amount, 0),
    pending: fees.filter(f => f.status === 'pending').reduce((sum, fee) => sum + fee.amount, 0),
    overdue: fees.filter(f => f.status === 'pending' && new Date(f.due_date) < new Date()).length,
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '600' }}>Fee Management</h2>
        <button onClick={() => setShowModal(true)} className="btn btn-primary">
          + Add Fee
        </button>
      </div>

      <div className="stats-grid" style={{ marginBottom: '24px' }}>
        <div className="stat-card">
          <div className="stat-value">₹{stats.paid.toLocaleString()}</div>
          <div className="stat-label">Total Collected</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">₹{stats.pending.toLocaleString()}</div>
          <div className="stat-label">Pending</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: '#ef4444' }}>{stats.overdue}</div>
          <div className="stat-label">Defaulters</div>
        </div>
      </div>

      <div style={{ marginBottom: '16px', display: 'flex', gap: '8px' }}>
        {['all', 'pending', 'paid', 'overdue'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`btn ${filter === f ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '8px 16px', fontSize: '14px' }}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Student ID</th>
              <th>Student Name</th>
              <th>Amount</th>
              <th>Description</th>
              <th>Due Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredFees.map((fee) => {
              const isOverdue = fee.status === 'pending' && new Date(fee.due_date) < new Date();
              return (
                <tr key={fee.id} style={{ background: isOverdue ? '#fef2f2' : 'transparent' }}>
                  <td>{fee.students.student_id}</td>
                  <td>{fee.students.name}</td>
                  <td>₹{fee.amount.toLocaleString()}</td>
                  <td>{fee.description}</td>
                  <td>{format(new Date(fee.due_date), 'dd MMM yyyy')}</td>
                  <td>
                    <span className={`badge ${fee.status === 'paid' ? 'badge-success' : isOverdue ? 'badge-danger' : 'badge-warning'}`}>
                      {fee.status === 'paid' ? 'Paid' : isOverdue ? 'Overdue' : 'Pending'}
                    </span>
                  </td>
                  <td>
                    {fee.status === 'pending' && (
                      <button
                        onClick={() => markAsPaid(fee.id)}
                        className="btn btn-success"
                        style={{ padding: '6px 12px', fontSize: '14px' }}
                      >
                        Mark Paid
                      </button>
                    )}
                    {fee.status === 'paid' && (
                      <span style={{ color: '#10b981', fontSize: '14px' }}>
                        ✓ {fee.paid_date ? format(new Date(fee.paid_date), 'dd MMM') : 'Paid'}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add Fee Modal */}
      {showModal && (
        <div className="modal" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">Add Fee</div>
            
            {!selectedStudent ? (
              <div>
                <label className="label">Select Student</label>
                <select
                  className="input"
                  onChange={(e) => {
                    const student = students.find(s => s.id === e.target.value);
                    setSelectedStudent(student);
                  }}
                >
                  <option value="">Choose a student...</option>
                  {students.map(student => (
                    <option key={student.id} value={student.id}>
                      {student.student_id} - {student.name}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => setShowModal(false)}
                  className="btn btn-secondary"
                  style={{ width: '100%', marginTop: '16px' }}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <form onSubmit={handleAddFee}>
                <div style={{ marginBottom: '16px', padding: '12px', background: '#f3f4f6', borderRadius: '8px' }}>
                  <strong>{selectedStudent.name}</strong> ({selectedStudent.student_id})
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
                  <label className="label">Due Date *</label>
                  <input
                    type="date"
                    className="input"
                    value={formData.due_date}
                    onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="label">Description</label>
                  <input
                    type="text"
                    className="input"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                    Add Fee
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setSelectedStudent(null);
                      setFormData({
                        amount: '',
                        due_date: '',
                        description: 'Monthly Fee',
                      });
                    }}
                    className="btn btn-secondary"
                    style={{ flex: 1 }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default FeeManagement;
