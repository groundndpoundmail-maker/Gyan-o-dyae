import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek } from 'date-fns';

function Reports() {
  const [reportType, setReportType] = useState('attendance');
  const [period, setPeriod] = useState('month');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);

  const generateReport = async () => {
    setLoading(true);
    try {
      if (reportType === 'attendance') {
        await generateAttendanceReport();
      } else if (reportType === 'financial') {
        await generateFinancialReport();
      } else if (reportType === 'streaks') {
        await generateStreakReport();
      }
    } catch (error) {
      console.error('Error generating report:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateAttendanceReport = async () => {
    const { start, end } = getDateRange();

    const { data: attendance, error } = await supabase
      .from('attendance')
      .select(`
        *,
        students (
          name,
          student_id
        )
      `)
      .gte('check_in_time', start.toISOString())
      .lte('check_in_time', end.toISOString());

    if (error) throw error;

    // Group by student
    const studentAttendance = {};
    attendance.forEach(record => {
      const studentId = record.students.student_id;
      if (!studentAttendance[studentId]) {
        studentAttendance[studentId] = {
          name: record.students.name,
          studentId: studentId,
          days: 0,
          totalHours: 0,
        };
      }
      studentAttendance[studentId].days++;
      
      if (record.check_out_time) {
        const hours = (new Date(record.check_out_time) - new Date(record.check_in_time)) / (1000 * 60 * 60);
        studentAttendance[studentId].totalHours += hours;
      }
    });

    setReportData({
      type: 'attendance',
      period: period,
      data: Object.values(studentAttendance).sort((a, b) => b.days - a.days),
    });
  };

  const generateFinancialReport = async () => {
    const { start, end } = getDateRange();

    // Get fees
    const { data: fees } = await supabase
      .from('fees')
      .select('*')
      .gte('created_at', start.toISOString())
      .lte('created_at', end.toISOString());

    // Get expenses
    const { data: expenses } = await supabase
      .from('expenses')
      .select('*')
      .gte('date', start.toISOString())
      .lte('date', end.toISOString());

    const totalRevenue = fees?.filter(f => f.status === 'paid').reduce((sum, f) => sum + f.amount, 0) || 0;
    const pendingRevenue = fees?.filter(f => f.status === 'pending').reduce((sum, f) => sum + f.amount, 0) || 0;
    const totalExpenses = expenses?.reduce((sum, e) => sum + e.amount, 0) || 0;

    setReportData({
      type: 'financial',
      period: period,
      revenue: totalRevenue,
      pending: pendingRevenue,
      expenses: totalExpenses,
      profit: totalRevenue - totalExpenses,
      expensesByCategory: expenses?.reduce((acc, e) => {
        acc[e.category] = (acc[e.category] || 0) + e.amount;
        return acc;
      }, {}),
    });
  };

  const generateStreakReport = async () => {
    const { data: students, error } = await supabase
      .from('students')
      .select('name, student_id, current_streak, longest_streak')
      .order('current_streak', { ascending: false });

    if (error) throw error;

    setReportData({
      type: 'streaks',
      data: students,
    });
  };

  const getDateRange = () => {
    const now = new Date();
    let start, end;

    if (period === 'week') {
      start = startOfWeek(now);
      end = endOfWeek(now);
    } else if (period === 'month') {
      start = startOfMonth(now);
      end = endOfMonth(now);
    } else {
      start = new Date(now.getFullYear(), 0, 1);
      end = now;
    }

    return { start, end };
  };

  return (
    <div>
      <h2 style={{ marginBottom: '24px', fontSize: '24px', fontWeight: '600' }}>Reports</h2>

      <div className="card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: '16px', alignItems: 'end' }}>
          <div>
            <label className="label">Report Type</label>
            <select
              className="input"
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
            >
              <option value="attendance">Attendance Report</option>
              <option value="financial">Financial Report</option>
              <option value="streaks">Streak Leaderboard</option>
            </select>
          </div>

          {reportType !== 'streaks' && (
            <div>
              <label className="label">Period</label>
              <select
                className="input"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
              >
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="year">This Year</option>
              </select>
            </div>
          )}

          <div></div>

          <button
            onClick={generateReport}
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Generating...' : 'Generate Report'}
          </button>
        </div>
      </div>

      {reportData && (
        <div className="card">
          {reportData.type === 'attendance' && (
            <div>
              <h3 style={{ marginBottom: '16px', fontSize: '20px', fontWeight: '600' }}>
                Attendance Report - {reportData.period === 'week' ? 'This Week' : reportData.period === 'month' ? 'This Month' : 'This Year'}
              </h3>
              <table className="table">
                <thead>
                  <tr>
                    <th>Student ID</th>
                    <th>Name</th>
                    <th>Days Attended</th>
                    <th>Total Hours</th>
                    <th>Avg Hours/Day</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.data.map((student, idx) => (
                    <tr key={idx}>
                      <td>{student.studentId}</td>
                      <td>{student.name}</td>
                      <td>{student.days}</td>
                      <td>{student.totalHours.toFixed(1)}</td>
                      <td>{(student.totalHours / student.days).toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {reportData.type === 'financial' && (
            <div>
              <h3 style={{ marginBottom: '16px', fontSize: '20px', fontWeight: '600' }}>
                Financial Report - {reportData.period === 'week' ? 'This Week' : reportData.period === 'month' ? 'This Month' : 'This Year'}
              </h3>
              <div className="stats-grid" style={{ marginBottom: '24px' }}>
                <div className="stat-card">
                  <div className="stat-value" style={{ color: '#10b981' }}>
                    ₹{reportData.revenue.toLocaleString()}
                  </div>
                  <div className="stat-label">Revenue (Paid)</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value" style={{ color: '#f59e0b' }}>
                    ₹{reportData.pending.toLocaleString()}
                  </div>
                  <div className="stat-label">Pending</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value" style={{ color: '#ef4444' }}>
                    ₹{reportData.expenses.toLocaleString()}
                  </div>
                  <div className="stat-label">Expenses</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value" style={{ color: reportData.profit >= 0 ? '#10b981' : '#ef4444' }}>
                    ₹{reportData.profit.toLocaleString()}
                  </div>
                  <div className="stat-label">Net Profit</div>
                </div>
              </div>

              <h4 style={{ marginBottom: '12px', fontSize: '18px', fontWeight: '600' }}>Expenses by Category</h4>
              <table className="table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(reportData.expensesByCategory || {}).map(([category, amount]) => (
                    <tr key={category}>
                      <td style={{ textTransform: 'capitalize' }}>{category}</td>
                      <td>₹{amount.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {reportData.type === 'streaks' && (
            <div>
              <h3 style={{ marginBottom: '16px', fontSize: '20px', fontWeight: '600' }}>
                🔥 Streak Leaderboard
              </h3>
              <table className="table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Student ID</th>
                    <th>Name</th>
                    <th>Current Streak</th>
                    <th>Longest Streak</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.data.map((student, idx) => (
                    <tr key={idx}>
                      <td>
                        {idx === 0 && '🥇'}
                        {idx === 1 && '🥈'}
                        {idx === 2 && '🥉'}
                        {idx > 2 && `#${idx + 1}`}
                      </td>
                      <td>{student.student_id}</td>
                      <td>{student.name}</td>
                      <td>
                        <span className="streak-badge" style={{ fontSize: '16px' }}>
                          🔥 {student.current_streak || 0}
                        </span>
                      </td>
                      <td>{student.longest_streak || 0} days</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Reports;
