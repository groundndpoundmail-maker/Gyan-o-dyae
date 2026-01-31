import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import QRCode from 'qrcode.react';

function StudentManagement({ onUpdate }) {
  const [students, setStudents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showIdCard, setShowIdCard] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    guardian_name: '',
    guardian_phone: '',
    guardian_email: '',
    address: '',
    photo_url: '',
  });

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    try {
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setStudents(data || []);
    } catch (error) {
      console.error('Error loading students:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      // Generate student ID
      const studentId = `STU${Date.now().toString().slice(-6)}`;

      // Insert student
      const { data: studentData, error: studentError } = await supabase
        .from('students')
        .insert({
          ...formData,
          student_id: studentId,
          current_streak: 0,
          longest_streak: 0,
        })
        .select()
        .single();

      if (studentError) throw studentError;

      // Create auth account for student
      const { error: authError } = await supabase.auth.admin.createUser({
        email: formData.email,
        password: studentId, // Use student ID as default password
        email_confirm: true,
      });

      if (authError) console.error('Auth error:', authError);

      // Create user record with role
      await supabase
        .from('users')
        .insert({
          email: formData.email,
          role: 'student',
          student_id: studentData.id,
        });

      // Create guardian auth if email provided
      if (formData.guardian_email) {
        await supabase.auth.admin.createUser({
          email: formData.guardian_email,
          password: studentId,
          email_confirm: true,
        });

        await supabase
          .from('users')
          .insert({
            email: formData.guardian_email,
            role: 'guardian',
            student_id: studentData.id,
          });
      }

      alert(`Student added successfully!\nStudent ID: ${studentId}\nDefault Password: ${studentId}\nPlease share these credentials with the student.`);
      
      setShowModal(false);
      resetForm();
      loadStudents();
      if (onUpdate) onUpdate();
    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      guardian_name: '',
      guardian_phone: '',
      guardian_email: '',
      address: '',
      photo_url: '',
    });
  };

  const viewIdCard = (student) => {
    setSelectedStudent(student);
    setShowIdCard(true);
  };

  const downloadIdCard = () => {
    // In a real app, you'd convert the ID card to an image and download
    alert('ID Card download functionality would be implemented here. For now, students can take a screenshot.');
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '600' }}>Student Management</h2>
        <button onClick={() => setShowModal(true)} className="btn btn-primary">
          + Add Student
        </button>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Student ID</th>
              <th>Name</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Current Streak</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id}>
                <td>{student.student_id}</td>
                <td>{student.name}</td>
                <td>{student.phone}</td>
                <td>{student.email}</td>
                <td>
                  <span className="streak-badge" style={{ fontSize: '14px', padding: '4px 12px' }}>
                    🔥 {student.current_streak || 0}
                  </span>
                </td>
                <td>
                  <button
                    onClick={() => viewIdCard(student)}
                    className="btn btn-primary"
                    style={{ padding: '6px 12px', fontSize: '14px' }}
                  >
                    View ID Card
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Student Modal */}
      {showModal && (
        <div className="modal" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">Add New Student</div>
            <form onSubmit={handleSubmit}>
              <div>
                <label className="label">Name *</label>
                <input
                  type="text"
                  className="input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="label">Email *</label>
                <input
                  type="email"
                  className="input"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="label">Phone *</label>
                <input
                  type="tel"
                  className="input"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="label">Guardian Name *</label>
                <input
                  type="text"
                  className="input"
                  value={formData.guardian_name}
                  onChange={(e) => setFormData({ ...formData, guardian_name: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="label">Guardian Phone *</label>
                <input
                  type="tel"
                  className="input"
                  value={formData.guardian_phone}
                  onChange={(e) => setFormData({ ...formData, guardian_phone: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="label">Guardian Email (optional)</label>
                <input
                  type="email"
                  className="input"
                  value={formData.guardian_email}
                  onChange={(e) => setFormData({ ...formData, guardian_email: e.target.value })}
                />
              </div>

              <div>
                <label className="label">Address</label>
                <input
                  type="text"
                  className="input"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>

              <div>
                <label className="label">Photo URL (optional)</label>
                <input
                  type="url"
                  className="input"
                  value={formData.photo_url}
                  onChange={(e) => setFormData({ ...formData, photo_url: e.target.value })}
                  placeholder="https://example.com/photo.jpg"
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Add Student
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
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

      {/* ID Card Modal */}
      {showIdCard && selectedStudent && (
        <div className="modal" onClick={() => setShowIdCard(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="id-card">
              <div className="id-card-header">
                <h2 style={{ fontSize: '24px', marginBottom: '4px' }}>Gyan-o-daya</h2>
                <p style={{ fontSize: '14px', opacity: 0.9 }}>Study Space</p>
              </div>

              {selectedStudent.photo_url && (
                <img
                  src={selectedStudent.photo_url}
                  alt={selectedStudent.name}
                  className="id-card-photo"
                />
              )}

              <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                <div className="id-card-name">{selectedStudent.name}</div>
                <div className="id-card-id">ID: {selectedStudent.student_id}</div>
              </div>

              <div className="id-card-qr">
                <QRCode value={selectedStudent.student_id} size={150} />
              </div>

              <div style={{ textAlign: 'center', fontSize: '14px', opacity: 0.9 }}>
                <p>Show this card at entry</p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
              <button onClick={downloadIdCard} className="btn btn-primary" style={{ flex: 1 }}>
                Download
              </button>
              <button onClick={() => setShowIdCard(false)} className="btn btn-secondary" style={{ flex: 1 }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentManagement;
