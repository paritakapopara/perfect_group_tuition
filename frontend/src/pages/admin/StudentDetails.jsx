import { useState, useEffect } from 'react';
import { getStudents, getFees, getAttendanceSummary, getAttendance, getMarks } from '../../services/api';
import { Search, IndianRupee, Award, ClipboardCheck, ArrowLeft, Download, Eye } from 'lucide-react';

const StudentDetails = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [studentData, setStudentData] = useState({
    fees: null,
    attendanceSummary: null,
    attendanceDetails: [],
    marks: []
  });

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    setLoading(true);
    try {
      const res = await getStudents({});
      setStudents(res.data);
      setFilteredStudents(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!searchTerm) {
      setFilteredStudents(students);
    } else {
      const lower = searchTerm.toLowerCase();
      setFilteredStudents(students.filter(s => 
        s.name.toLowerCase().includes(lower) || 
        (s.rollNo && s.rollNo.toLowerCase().includes(lower))
      ));
    }
  }, [searchTerm, students]);

  const handleSelectStudent = async (student) => {
    setSelectedStudent(student);
    setLoading(true);
    try {
      const [feesRes, attSummaryRes, attDetailsRes, marksRes] = await Promise.all([
        getFees({ studentId: student._id }),
        getAttendanceSummary(student._id),
        getAttendance({ userId: student._id }),
        getMarks({ studentId: student._id })
      ]);
      setStudentData({
        fees: feesRes.data[0] || null,
        attendanceSummary: attSummaryRes.data,
        attendanceDetails: attDetailsRes.data,
        marks: marksRes.data
      });
    } catch (err) {
      console.error('Failed to load student full details', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (d) => {
    if (!d) return '—';
    const parts = d.split('-');
    return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : d;
  };

  if (loading && !students.length) return <div className="loading-container"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="page-header" style={{ marginBottom: selectedStudent ? 16 : 24 }}>
        <h1>Student Details Search</h1>
        <p>Search and view complete profile, fees, attendance, and marks of any student.</p>
      </div>

      {!selectedStudent ? (
        <div className="card">
          <div className="card-header" style={{ display: 'flex', gap: 16 }}>
            <div className="search-bar" style={{ flex: 1, maxWidth: 400 }}>
              <Search size={18} />
              <input 
                type="text" 
                placeholder="Search by student name or roll no..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div style={{ alignSelf: 'center', color: '#64748b', fontSize: 13, fontWeight: 500 }}>
              Showing {filteredStudents.length} students
            </div>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {filteredStudents.length > 0 ? (
              <div style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                <table className="data-table">
                  <thead style={{ position: 'sticky', top: 0, zIndex: 1, background: '#f8fafc' }}>
                    <tr>
                      <th>Roll No</th>
                      <th>Name</th>
                      <th>Standard</th>
                      <th>Batch</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map(student => (
                      <tr key={student._id} className="hover-row" onClick={() => handleSelectStudent(student)} style={{ cursor: 'pointer' }}>
                        <td style={{ fontWeight: 600 }}>{student.rollNo || '—'}</td>
                        <td>
                          <div style={{ fontWeight: 600, color: '#1e293b' }}>{student.name}</div>
                          <div style={{ fontSize: 12, color: '#64748b' }}>{student.mobile || student.email}</div>
                        </td>
                        <td><span className="badge badge-blue">Std {student.standard}</span></td>
                        <td>{student.batch || '—'}</td>
                        <td><button className="btn btn-primary btn-sm" onClick={(e) => { e.stopPropagation(); handleSelectStudent(student); }}>View Profile</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state">
                <Search size={48} />
                <h3>No students found</h3>
                <p>Try adjusting your search query.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="student-profile-view">
          <button className="btn btn-secondary" onClick={() => setSelectedStudent(null)} style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6 }}>
            <ArrowLeft size={16} /> Back to Search
          </button>
          
          {/* Profile Header */}
          <div className="card" style={{ marginBottom: 24, borderTop: '4px solid #2563eb' }}>
            <div className="card-body" style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
              <div style={{
                width: 80, height: 80, borderRadius: '50%', background: '#eff6ff', 
                color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 700
              }}>
                {selectedStudent.name.charAt(0)}
              </div>
              <div style={{ flex: 1 }}>
                <h2 style={{ margin: '0 0 8px 0', color: '#1e293b' }}>{selectedStudent.name}</h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, color: '#475569', fontSize: 14 }}>
                  <div><strong>Roll No:</strong> {selectedStudent.rollNo || '—'}</div>
                  <div><strong>Standard:</strong> {selectedStudent.standard}</div>
                  <div><strong>Batch:</strong> {selectedStudent.batch || '—'}</div>
                  <div><strong>Mobile:</strong> {selectedStudent.mobile || '—'}</div>
                  <div><strong>Email:</strong> {selectedStudent.email || '—'}</div>
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, marginBottom: 24 }}>
            
            {/* Fees Summary */}
            <div className="card">
              <div className="card-header"><h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}><IndianRupee size={18} /> Fee Status</h3></div>
              <div className="card-body">
                {studentData.fees ? (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, paddingBottom: 12, borderBottom: '1px solid #e2e8f0' }}>
                      <span style={{ color: '#64748b' }}>Total Fee:</span>
                      <span style={{ fontWeight: 700 }}>₹{studentData.fees.totalAmount?.toLocaleString()}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, paddingBottom: 12, borderBottom: '1px solid #e2e8f0' }}>
                      <span style={{ color: '#64748b' }}>Paid Amount:</span>
                      <span style={{ fontWeight: 700, color: '#059669' }}>₹{studentData.fees.paidAmount?.toLocaleString()}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#64748b' }}>Due Amount:</span>
                      <span style={{ fontWeight: 700, color: studentData.fees.dueAmount > 0 ? '#dc2626' : '#059669' }}>₹{studentData.fees.dueAmount?.toLocaleString()}</span>
                    </div>
                    {studentData.fees.status === 'paid' && <div style={{ marginTop: 16 }}><span className="badge badge-green" style={{ width: '100%', textAlign: 'center', display: 'block' }}>Fully Paid</span></div>}
                  </div>
                ) : (
                  <div className="empty-state" style={{ padding: 20 }}>
                    <IndianRupee size={24} style={{ color: '#94a3b8' }} />
                    <p style={{ marginTop: 8, color: '#64748b' }}>No fee record found for this student.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Attendance Summary */}
            <div className="card">
              <div className="card-header"><h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}><ClipboardCheck size={18} /> Attendance Overview</h3></div>
              <div className="card-body">
                {studentData.attendanceSummary && studentData.attendanceSummary.total > 0 ? (
                  <div>
                    <div style={{ fontSize: 36, fontWeight: 800, color: studentData.attendanceSummary.percentage >= 75 ? '#059669' : '#dc2626', textAlign: 'center', marginBottom: 16 }}>
                      {studentData.attendanceSummary.percentage}%
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, textAlign: 'center', marginBottom: 16 }}>
                      <div style={{ background: '#f8fafc', padding: 8, borderRadius: 6 }}>
                        <div style={{ fontSize: 18, fontWeight: 700, color: '#334155' }}>{studentData.attendanceSummary.total}</div>
                        <div style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase' }}>Total</div>
                      </div>
                      <div style={{ background: '#ecfdf5', padding: 8, borderRadius: 6 }}>
                        <div style={{ fontSize: 18, fontWeight: 700, color: '#059669' }}>{studentData.attendanceSummary.present}</div>
                        <div style={{ fontSize: 11, color: '#059669', textTransform: 'uppercase' }}>Present</div>
                      </div>
                      <div style={{ background: '#fef2f2', padding: 8, borderRadius: 6 }}>
                        <div style={{ fontSize: 18, fontWeight: 700, color: '#dc2626' }}>{studentData.attendanceSummary.absent}</div>
                        <div style={{ fontSize: 11, color: '#dc2626', textTransform: 'uppercase' }}>Absent</div>
                      </div>
                    </div>
                    
                    {/* Date-wise Detailed List */}
                    <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                      <table className="data-table" style={{ fontSize: 13 }}>
                        <thead style={{ position: 'sticky', top: 0, background: '#f8fafc' }}>
                          <tr>
                            <th>Date</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {studentData.attendanceDetails.map(record => (
                            <tr key={record._id}>
                              <td>{formatDate(record.date)}</td>
                              <td>
                                <span className={`badge ${record.status === 'present' ? 'badge-green' : 'badge-red'}`}>
                                  {record.status === 'present' ? 'Present' : 'Absent'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="empty-state" style={{ padding: 20 }}>
                    <ClipboardCheck size={24} style={{ color: '#94a3b8' }} />
                    <p style={{ marginTop: 8, color: '#64748b' }}>No attendance records found.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Marks & Performance */}
          <div className="card">
            <div className="card-header"><h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Award size={18} /> Marks & Performance (Subject & Date Wise)</h3></div>
            <div className="card-body" style={{ padding: 0 }}>
              {studentData.marks.length > 0 ? (
                <div style={{ overflowX: 'auto' }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Subject</th>
                        <th>Exam Type</th>
                        <th>Marks Obtained</th>
                        <th>Remarks</th>
                      </tr>
                    </thead>
                    <tbody>
                      {studentData.marks.sort((a,b) => new Date(b.date) - new Date(a.date)).map(mark => (
                        <tr key={mark._id}>
                          <td>{formatDate(mark.date)}</td>
                          <td style={{ fontWeight: 600 }}>{mark.subject}</td>
                          <td><span className="badge badge-purple">{mark.examType}</span></td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <span style={{ 
                                fontWeight: 700, 
                                color: (mark.obtainedMarks / mark.totalMarks) >= 0.8 ? '#059669' : (mark.obtainedMarks / mark.totalMarks) < 0.35 ? '#dc2626' : '#2563eb'
                              }}>
                                {mark.obtainedMarks}
                              </span>
                              <span style={{ color: '#94a3b8' }}>/ {mark.totalMarks}</span>
                            </div>
                          </td>
                          <td>
                            <span className={`badge ${
                              mark.remarks === 'Excellent' ? 'badge-green' :
                              mark.remarks === 'Very Good' ? 'badge-blue' :
                              (mark.remarks === 'Need Improvement' || mark.remarks === 'Absent') ? 'badge-red' : 'badge-orange'
                            }`}>
                              {mark.remarks || '—'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty-state">
                  <Award size={48} />
                  <h3>No Marks Recorded</h3>
                  <p>This student hasn't received any marks yet.</p>
                </div>
              )}
            </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default StudentDetails;
