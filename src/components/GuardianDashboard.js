import React, { useState, useEffect } from 'react';
import { supabase, getCurrentUser } from '../supabaseClient';
import { format } from 'date-fns';

function GuardianDashboard() {
  const [student, setStudent] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStudentData();
  }, []);

  const loadStudentData = async () => {
    try {
      const user = await getCurrentUser();
      
      // Get user's linked student
      const { data: userData } = await supabase
        .from('users')
        .select('student_id')
        .eq('email', user.email)
        .single();

      if (!userData?.student_id) {
        setLoading(false);
        return;
      }

      // Get student details
      const { data: studentData } = await supabase
        .from('students')
        .select('*')
        .eq('id', userData.student_id)
        .single();

      setStudent(studentData);

      // Get attendance records
      const { data: attendanceData } = await supabase
        .from('attendance')
        .select('*')
        .eq('student_id', userData.student_id)
        .order('check_in_time', { ascending: false })
        .limit(15);

      setAttendance(attendanceData || []);

      // Get fee records
      const { data: feeData } = await supabase
        .from('fees')
        .select('*')
        .eq('student_id', userData.student_id)
        .order('due_date', { ascending: false });

      setFees(feeData || []);
    } catch (error) {
      console.error('Error loading student data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="container">
        <div className="card">
          <h2>No student linked to this account</h2>
          <p>Please contact admin to link your account to your child.</p>
        </div>
      </div>
    );
  }

  const pendingFees = fees.filter(f => f.status === 'pending').reduce((sum, f) => sum + f.amount, 0);
  const totalAttendance = attendance.length;
  const thisMonthAttendance = attendance.filter(a => {
    const recordDate = new Date(a.check_in_time);
    const now = new Date();
    return recordDate.getMonth() === now.getMonth() && recordDate.getFullYear() === now.getFullYear();
  }).length;

  const overdueFees = fees.filter(f => f.status === 'pending' && new Date(f.due_date) < new Date());

  return (
    <div>
      <div className="header">
        <div className="header-content">
          <h1 className="logo">Gyan-o-daya Guardian Portal</h1>
          <button onClick={handleLogout} className="btn btn-secondary">
            Logout
          </button>
        </div>
      </div>

      <div className="container">
        <div className="card" style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: '28px', marginBottom: '8px' }}>
            {student.name}'s Progress
          </h1>
          <p style={{ color: '#6b7280', marginBottom: '16px' }}>
            Student ID: {student.student_id} | Phone: {student.phone}
          </p>
          
          <div style={{ display: 'inline-block' }}>
            <span className="streak-badge" style={{ fontSize: '20px' }}>
              🔥 {student.current_streak || 0} Day Streak
            </span>
          </div>
          
          <p style={{ color: '#6b7280', fontSize: '14px', marginTop: '12px' }}>
            Best streak: {student.longest_streak || 0} days
          </p>
        </div>

        {overdueFees.length > 0 && (
          <div className="card" style={{ background: '#fef2f2', border: '2px solid #ef4444', marginBottom: '24px' }}>
            <h3 style={{ color: '#991b1b', marginBottom: '12px', fontSize: '18px', fontWeight: '600' }}>
              ⚠️ Overdue Fees
            </h3>
            <p style={{ color: '#7f1d1d' }}>
              You have {overdueFees.length} overdue payment(s) totaling ₹{overdueFees.reduce((sum, f) => sum + f.amount, 0).toLocaleString()}. 
              Please contact admin for payment.
            </p>
          </div>
        )}

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{totalAttendance}</div>
            <div className="stat-label">Total Visits</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{thisMonthAttendance}</div>
            <div className="stat-label">This Month</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: pendingFees > 0 ? '#ef4444' : '#10b981' }}>
              ₹{pendingFees.toLocaleString()}
            </div>
            <div className="stat-label">Pending Fees</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{student.current_streak || 0}</div>
            <div className="stat-label">Current Streak</div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: '24px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '16px' }}>
            Attendance History
          </h2>
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Duration</th>
              </tr>
            </thead>
            <tbody>
              {attendance.map((record) => {
                const duration = record.check_out_time
                  ? ((new Date(record.check_out_time) - new Date(record.check_in_time)) / (1000 * 60 * 60)).toFixed(1)
                  : 'Currently inside';
                
                return (
                  <tr key={record.id}>
                    <td>{format(new Date(record.check_in_time), 'dd MMM yyyy')}</td>
                    <td>{format(new Date(record.check_in_time), 'hh:mm a')}</td>
                    <td>{record.check_out_time ? format(new Date(record.check_out_time), 'hh:mm a') : '-'}</td>
                    <td>
                      {typeof duration === 'string' ? (
                        <span style={{ color: '#10b981', fontWeight: '600' }}>{duration}</span>
                      ) : (
                        `${duration} hours`
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '16px' }}>
            Fee Status
          </h2>
          <table className="table">
            <thead>
              <tr>
                <th>Description</th>
                <th>Amount</th>
                <th>Due Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {fees.map((fee) => {
                const isOverdue = fee.status === 'pending' && new Date(fee.due_date) < new Date();
                return (
                  <tr key={fee.id} style={{ background: isOverdue ? '#fef2f2' : 'transparent' }}>
                    <td>{fee.description}</td>
                    <td>₹{fee.amount.toLocaleString()}</td>
                    <td>{format(new Date(fee.due_date), 'dd MMM yyyy')}</td>
                    <td>
                      <span className={`badge ${fee.status === 'paid' ? 'badge-success' : isOverdue ? 'badge-danger' : 'badge-warning'}`}>
                        {fee.status === 'paid' ? 'Paid' : isOverdue ? 'Overdue' : 'Pending'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="card" style={{ marginTop: '24px', background: '#f9fafb' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '12px' }}>
            Contact Information
          </h3>
          <p style={{ marginBottom: '8px' }}>
            <strong>Guardian Name:</strong> {student.guardian_name}
          </p>
          <p style={{ marginBottom: '8px' }}>
            <strong>Guardian Phone:</strong> {student.guardian_phone}
          </p>
          <p>
            <strong>Address:</strong> {student.address || 'Not provided'}
          </p>
        </div>
      </div>
    </div>
  );
}

export default GuardianDashboard;
