import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { format } from 'date-fns';

function CheckInOut({ onUpdate }) {
  const [students, setStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [checkedInStudents, setCheckedInStudents] = useState([]);

  useEffect(() => {
    loadStudents();
    loadCheckedInStudents();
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

  const loadCheckedInStudents = async () => {
    try {
      const { data, error } = await supabase
        .from('attendance')
        .select(`
          id,
          check_in_time,
          students (
            id,
            name,
            student_id,
            current_streak
          )
        `)
        .is('check_out_time', null)
        .order('check_in_time', { ascending: false });

      if (error) throw error;
      setCheckedInStudents(data || []);
    } catch (error) {
      console.error('Error loading checked in students:', error);
    }
  };

  const handleCheckIn = async (student) => {
    setLoading(true);
    setMessage('');

    try {
      // Check if already checked in
      const { data: existing } = await supabase
        .from('attendance')
        .select('*')
        .eq('student_id', student.id)
        .is('check_out_time', null)
        .single();

      if (existing) {
        setMessage(`${student.name} is already checked in!`);
        setLoading(false);
        return;
      }

      // Create check-in record
      const { error: checkInError } = await supabase
        .from('attendance')
        .insert({
          student_id: student.id,
          check_in_time: new Date().toISOString(),
        });

      if (checkInError) throw checkInError;

      // Update streak
      await updateStreak(student.id);

      setMessage(`✓ ${student.name} checked in successfully!`);
      loadCheckedInStudents();
      if (onUpdate) onUpdate();
    } catch (error) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const handleCheckOut = async (attendanceId, studentName) => {
    setLoading(true);
    setMessage('');

    try {
      const { error } = await supabase
        .from('attendance')
        .update({ check_out_time: new Date().toISOString() })
        .eq('id', attendanceId);

      if (error) throw error;

      setMessage(`✓ ${studentName} checked out successfully!`);
      loadCheckedInStudents();
      if (onUpdate) onUpdate();
    } catch (error) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const updateStreak = async (studentId) => {
    try {
      // Get student's last check-in date (excluding today)
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const { data: lastAttendance } = await supabase
        .from('attendance')
        .select('check_in_time')
        .eq('student_id', studentId)
        .lt('check_in_time', today.toISOString())
        .order('check_in_time', { ascending: false })
        .limit(1)
        .single();

      const { data: student } = await supabase
        .from('students')
        .select('current_streak, longest_streak')
        .eq('id', studentId)
        .single();

      let newStreak = 1;

      if (lastAttendance) {
        const lastDate = new Date(lastAttendance.check_in_time);
        lastDate.setHours(0, 0, 0, 0);
        
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        yesterday.setHours(0, 0, 0, 0);

        // If last check-in was yesterday, increment streak
        if (lastDate.getTime() === yesterday.getTime()) {
          newStreak = (student?.current_streak || 0) + 1;
        }
        // If last check-in was today, don't change streak
        else if (lastDate.getTime() === today.getTime()) {
          newStreak = student?.current_streak || 1;
        }
        // Otherwise, streak is broken, reset to 1
      }

      const longestStreak = Math.max(newStreak, student?.longest_streak || 0);

      await supabase
        .from('students')
        .update({
          current_streak: newStreak,
          longest_streak: longestStreak,
        })
        .eq('id', studentId);
    } catch (error) {
      console.error('Error updating streak:', error);
    }
  };

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.student_id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <h2 style={{ marginBottom: '24px', fontSize: '24px', fontWeight: '600' }}>
        Check In / Check Out
      </h2>

      {message && (
        <div style={{
          padding: '12px 16px',
          background: message.includes('Error') ? '#fee2e2' : '#d1fae5',
          color: message.includes('Error') ? '#991b1b' : '#065f46',
          borderRadius: '8px',
          marginBottom: '16px',
        }}>
          {message}
        </div>
      )}

      <div className="search-box">
        <input
          type="text"
          className="input"
          placeholder="Search by name or student ID..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Currently Checked In Students */}
      {checkedInStudents.length > 0 && (
        <div style={{ marginBottom: '32px' }}>
          <h3 style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '600', color: '#10b981' }}>
            Currently Inside ({checkedInStudents.length})
          </h3>
          <div className="card" style={{ background: '#f0fdf4' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Streak</th>
                  <th>Check-In Time</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {checkedInStudents.map((record) => (
                  <tr key={record.id}>
                    <td>{record.students.student_id}</td>
                    <td>{record.students.name}</td>
                    <td>
                      <span className="streak-badge" style={{ fontSize: '14px', padding: '4px 12px' }}>
                        🔥 {record.students.current_streak}
                      </span>
                    </td>
                    <td>{format(new Date(record.check_in_time), 'hh:mm a')}</td>
                    <td>
                      <button
                        onClick={() => handleCheckOut(record.id, record.students.name)}
                        className="btn btn-danger"
                        style={{ padding: '8px 16px', fontSize: '14px' }}
                        disabled={loading}
                      >
                        Check Out
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* All Students List */}
      <h3 style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '600' }}>
        All Students
      </h3>
      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Student ID</th>
              <th>Name</th>
              <th>Streak</th>
              <th>Phone</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.map((student) => (
              <tr key={student.id}>
                <td>{student.student_id}</td>
                <td>{student.name}</td>
                <td>
                  <span className="streak-badge" style={{ fontSize: '14px', padding: '4px 12px' }}>
                    🔥 {student.current_streak || 0}
                  </span>
                  <span style={{ fontSize: '12px', color: '#6b7280', marginLeft: '8px' }}>
                    (Best: {student.longest_streak || 0})
                  </span>
                </td>
                <td>{student.phone}</td>
                <td>
                  <button
                    onClick={() => handleCheckIn(student)}
                    className="btn btn-success"
                    style={{ padding: '8px 16px', fontSize: '14px' }}
                    disabled={loading}
                  >
                    Check In
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default CheckInOut;
