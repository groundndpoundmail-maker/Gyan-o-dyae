import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import CheckInOut from './CheckInOut';
import StudentManagement from './StudentManagement';
import FeeManagement from './FeeManagement';
import ExpenseManagement from './ExpenseManagement';
import Reports from './Reports';

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('checkin');
  const [stats, setStats] = useState({
    totalStudents: 0,
    checkedIn: 0,
    pendingFees: 0,
    monthlyRevenue: 0,
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      // Get total students
      const { count: totalStudents } = await supabase
        .from('students')
        .select('*', { count: 'exact', head: true });

      // Get currently checked in students
      const { count: checkedIn } = await supabase
        .from('attendance')
        .select('*', { count: 'exact', head: true })
        .is('check_out_time', null);

      // Get pending fees
      const { data: feeData } = await supabase
        .from('fees')
        .select('amount')
        .eq('status', 'pending');
      
      const pendingFees = feeData?.reduce((sum, fee) => sum + (fee.amount || 0), 0) || 0;

      // Get monthly revenue
      const firstDayOfMonth = new Date();
      firstDayOfMonth.setDate(1);
      firstDayOfMonth.setHours(0, 0, 0, 0);

      const { data: paidFees } = await supabase
        .from('fees')
        .select('amount')
        .eq('status', 'paid')
        .gte('paid_date', firstDayOfMonth.toISOString());

      const monthlyRevenue = paidFees?.reduce((sum, fee) => sum + (fee.amount || 0), 0) || 0;

      setStats({
        totalStudents: totalStudents || 0,
        checkedIn: checkedIn || 0,
        pendingFees,
        monthlyRevenue,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const tabs = [
    { id: 'checkin', label: 'Check In/Out' },
    { id: 'students', label: 'Students' },
    { id: 'fees', label: 'Fees' },
    { id: 'expenses', label: 'Expenses' },
    { id: 'reports', label: 'Reports' },
  ];

  return (
    <div>
      <div className="header">
        <div className="header-content">
          <h1 className="logo">Gyan-o-daya Admin</h1>
          <button onClick={handleLogout} className="btn btn-secondary">
            Logout
          </button>
        </div>
      </div>

      <div className="container">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{stats.totalStudents}</div>
            <div className="stat-label">Total Students</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.checkedIn}</div>
            <div className="stat-label">Currently Inside</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">₹{stats.pendingFees.toLocaleString()}</div>
            <div className="stat-label">Pending Fees</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">₹{stats.monthlyRevenue.toLocaleString()}</div>
            <div className="stat-label">This Month Revenue</div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', gap: '12px', borderBottom: '2px solid #e5e7eb', marginBottom: '24px' }}>
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '12px 24px',
                  border: 'none',
                  background: 'none',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: activeTab === tab.id ? '600' : '400',
                  color: activeTab === tab.id ? '#4f46e5' : '#6b7280',
                  borderBottom: activeTab === tab.id ? '2px solid #4f46e5' : 'none',
                  marginBottom: '-2px',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'checkin' && <CheckInOut onUpdate={loadStats} />}
          {activeTab === 'students' && <StudentManagement onUpdate={loadStats} />}
          {activeTab === 'fees' && <FeeManagement onUpdate={loadStats} />}
          {activeTab === 'expenses' && <ExpenseManagement />}
          {activeTab === 'reports' && <Reports />}
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
