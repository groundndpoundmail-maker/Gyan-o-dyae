import React, { useState, useEffect } from 'react';
import { supabase, getCurrentUser } from '../supabaseClient';
import { format } from 'date-fns';
import QRCode from 'qrcode.react';

function StudentDashboard() {
  const [student, setStudent] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showIdCard, setShowIdCard] = useState(false);

  useEffect(() => {
    loadStudentData();
  }, []);

  const loadStudentData = async () => {
    try {
      const user = await getCurrentUser();
      
      // Get user's student record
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
        .limit(10);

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
          <h2>No student record found</h2>
          <p>Please contact admin to set up your account.</p>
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

  return (
    <div>
      <div className="header">
        <div className="header-content">
          <h1 className="logo">Gyan-o-daya</h1>
          <button onClick={handleLogout} className="btn btn-secondary">
            Logout
          </button>
        </div>
      </div>

      <div className="container">
        <div className="card" style={{ marginBottom: '24px', textAlign: 'center' }}>
          <h1 style={{ fontSize: '28px', marginBottom: '8px' }}>Welcome, {student.name}!</h1>
          <p style={{ color: '#6b7280', marginBottom: '16px' }}>Student ID: {student.student_id}</p>
          
          <div style={{ display: 'inline-block', marginBottom: '16px' }}>
            <span className="streak-badge" style={{ fontSize: '24px' }}>
              🔥 {student.current_streak || 0} Day Streak
            </span>
          </div>
          
          <p style={{ color: '#6b7280', fontSize: '14px' }}>
            Your best streak: {student.longest_streak || 0} days
          </p>

          <button
            onClick={() => setShowIdCard(true)}
            className="btn btn-primary"
            style={{ marginTop: '16px' }}
          >
            View My ID Card
          </button>
        </div>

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
            Recent Attendance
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
                  : 'In progress';
                
                return (
                  <tr key={record.id}>
                    <td>{format(new Date(record.check_in_time), 'dd MMM yyyy')}</td>
                    <td>{format(new Date(record.check_in_time), 'hh:mm a')}</td>
                    <td>{record.check_out_time ? format(new Date(record.check_out_time), 'hh:mm a') : '-'}</td>
                    <td>{typeof duration === 'string' ? duration : `${duration} hours`}</td>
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
                  <tr key={fee.id}>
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
      </div>

      {/* ID Card Modal */}
      {showIdCard && (
        <div className="modal" onClick={() => setShowIdCard(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="id-card">
              <div className="id-card-header">
                <h2 style={{ fontSize: '24px', marginBottom: '4px' }}>Gyan-o-daya</h2>
                <p style={{ fontSize: '14px', opacity: 0.9 }}>Study Space</p>
              </div>

              {student.photo_url && (
                <img
                  src={student.photo_url}
                  alt={student.name}
                  className="id-card-photo"
                />
              )}

              <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                <div className="id-card-name">{student.name}</div>
                <div className="id-card-id">ID: {student.student_id}</div>
              </div>

              <div className="id-card-qr">
                <QRCode value={student.student_id} size={150} />
              </div>

              <div style={{ textAlign: 'center', fontSize: '14px', opacity: 0.9 }}>
                <p>Show this card at entry</p>
              </div>
            </div>

            <button onClick={() => setShowIdCard(false)} className="btn btn-secondary" style={{ width: '100%', marginTop: '16px' }}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentDashboard;
