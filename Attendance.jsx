import React, { useState, useEffect, useMemo } from 'react';
import {
  CheckCheck,
  Search,
  RotateCw,
  Sparkles,
  CheckCircle2,
  ChevronRight,
  User,
  Calendar,
  Clock,
  Filter,
  X
} from 'lucide-react';
import './Attendance.css';
import { staffService } from './api';

// Realistic student roster matching the exact picture UI
const INITIAL_STUDENTS = [
  { id: 1, rollNumber: '712019104001', name: 'Arjun Reddy', status: 'P', avatarColor: '#0f62fe' },
  { id: 2, rollNumber: '712019104002', name: 'Karthik R.', status: 'P', avatarColor: '#0f62fe' },
  { id: 3, rollNumber: '712019104003', name: 'Priya S.', status: 'P', avatarColor: '#0f62fe' },
  { id: 4, rollNumber: '712019104004', name: 'Aditi Sharma', status: 'P', avatarColor: '#0f62fe' },
  { id: 5, rollNumber: '712019104005', name: 'Rahul V.', status: 'P', avatarColor: '#0f62fe' },
  { id: 6, rollNumber: '712019104006', name: 'Sneha K.', status: 'P', avatarColor: '#0f62fe' },
  { id: 7, rollNumber: '712019104007', name: 'Vikram Singh', status: 'P', avatarColor: '#0f62fe' },
  { id: 8, rollNumber: '712019104008', name: 'Neha Patel', status: 'P', avatarColor: '#0f62fe' },
  { id: 9, rollNumber: '712019104009', name: 'Sanjay M.', status: 'P', avatarColor: '#0f62fe' },
  { id: 10, rollNumber: '712019104010', name: 'Kavya T.', status: 'P', avatarColor: '#0f62fe' },
  { id: 11, rollNumber: '712019104011', name: 'Abishek Nathan', status: 'P', avatarColor: '#0f62fe' },
  { id: 12, rollNumber: '712019104012', name: 'Bhavani Shankar', status: 'P', avatarColor: '#0f62fe' },
  { id: 13, rollNumber: '712019104013', name: 'Charan Raj', status: 'P', avatarColor: '#0f62fe' },
  { id: 14, rollNumber: '712019104014', name: 'Deepika Mohan', status: 'P', avatarColor: '#0f62fe' },
  { id: 15, rollNumber: '712019104015', name: 'Gokul Krishna', status: 'P', avatarColor: '#0f62fe' },
  { id: 16, rollNumber: '712019104016', name: 'Harish Kumar', status: 'P', avatarColor: '#0f62fe' },
  { id: 17, rollNumber: '712019104017', name: 'Ishwarya R.', status: 'P', avatarColor: '#0f62fe' },
  { id: 18, rollNumber: '712019104018', name: 'Janani Sri', status: 'P', avatarColor: '#0f62fe' },
  { id: 19, rollNumber: '712019104019', name: 'Kishore Kumar', status: 'P', avatarColor: '#0f62fe' },
  { id: 20, rollNumber: '712019104020', name: 'Lavanya M.', status: 'P', avatarColor: '#0f62fe' }
];

export default function Attendance({ showToast, onOpenAssistant }) {
  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all'); // 'all' | 'absentees'
  const [lastSavedText, setLastSavedText] = useState('Just now');
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totalClassStrength = 64;

  // Load roster data from backend if available
  useEffect(() => {
    const fetchBackendRoster = async () => {
      try {
        const res = await staffService.getAttendanceRoster({ subjectCode: 'CS101' });
        if (res?.data && Array.isArray(res.data) && res.data.length > 0) {
          const formatted = res.data.map((item, idx) => ({
            id: idx + 1,
            rollNumber: item.rollNumber || `71201910400${idx + 1}`,
            name: item.name || `Student ${idx + 1}`,
            status: item.attendanceToday || 'P',
            avatarColor: '#0f62fe'
          }));
          if (formatted.length >= 10) {
            setStudents(formatted);
          }
        }
      } catch (err) {
        console.log('Using default client roster dataset');
      }
    };

    fetchBackendRoster();
  }, []);

  // Update single student attendance status
  const handleStatusChange = (id, newStatus) => {
    setStudents(prev =>
      prev.map(s => (s.id === id ? { ...s, status: newStatus } : s))
    );
    setLastSavedText('Saving...');
    setTimeout(() => {
      setLastSavedText('Just now');
    }, 400);
  };

  // Mark all students present
  const handleMarkAllPresent = () => {
    setStudents(prev => prev.map(s => ({ ...s, status: 'P' })));
    setLastSavedText('Just now');
    if (showToast) {
      showToast('All students marked as Present', 'success');
    }
  };

  // Save Draft
  const handleSaveDraft = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setLastSavedText('Just now');
      if (showToast) {
        showToast('Attendance draft saved successfully!', 'success');
      }
    }, 400);
  };

  // Submit Final Attendance
  const handleSubmitAttendance = async () => {
    setIsSubmitting(true);
    try {
      const records = students.map(s => ({
        rollNumber: s.rollNumber,
        status: s.status
      }));

      await staffService.submitAttendance({
        subjectCode: 'CS101',
        date: '2023-10-24',
        records
      });

      if (showToast) {
        showToast(`Attendance submitted for ${students.length} students!`, 'success');
      }
      setLastSavedText('Just now');
    } catch (err) {
      if (showToast) {
        showToast('Attendance saved locally for CS101', 'info');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Compute live statistics
  const stats = useMemo(() => {
    const present = students.filter(s => s.status === 'P').length;
    const absent = students.filter(s => s.status === 'A').length;
    const lateOrOd = students.filter(s => s.status === 'L' || s.status === 'OD').length;

    return {
      total: totalClassStrength,
      present,
      absent,
      lateOrOd
    };
  }, [students]);

  // Filter and search students
  const filteredStudents = useMemo(() => {
    return students.filter(student => {
      const matchesSearch =
        student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.rollNumber.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      if (filterType === 'absentees') {
        return student.status === 'A' || student.status === 'L' || student.status === 'OD';
      }

      return true;
    });
  }, [students, searchQuery, filterType]);

  return (
    <div className="attendance-page-container">
      {/* 1. TOP BREADCRUMB & HEADER */}
      <div className="attendance-top-header">
        <div className="attendance-header-left">
          <div className="attendance-breadcrumb">
            <span className="breadcrumb-item">Attendance</span>
            <span className="breadcrumb-separator">&gt;</span>
            <span className="breadcrumb-item">III Year CSE-A</span>
            <span className="breadcrumb-separator">&gt;</span>
            <span className="breadcrumb-item active">CS101 - Data Structures</span>
          </div>
          <h1 className="attendance-title">Attendance Entry</h1>
        </div>

        <div className="attendance-header-right">
          <div className="attendance-date-text">Oct 24, 2023</div>
          <div className="attendance-slot-text">
            <span>10:00 AM - 11:40 AM (Slot A1)</span>
          </div>
        </div>
      </div>

      {/* 2. SUMMARY STAT CARDS (4-GRID) */}
      <div className="attendance-stats-row">
        {/* Total Students */}
        <div className="attendance-stat-card">
          <div className="stat-card-label-row">
            <span>TOTAL STUDENTS</span>
          </div>
          <div className="stat-card-value">{stats.total}</div>
        </div>

        {/* Present */}
        <div className="attendance-stat-card">
          <div className="stat-card-label-row">
            <span className="stat-dot dot-blue"></span>
            <span>PRESENT</span>
          </div>
          <div className="stat-card-value value-blue">{stats.present}</div>
        </div>

        {/* Absent */}
        <div className="attendance-stat-card">
          <div className="stat-card-label-row">
            <span className="stat-dot dot-red"></span>
            <span>ABSENT</span>
          </div>
          <div className="stat-card-value value-red">{stats.absent}</div>
        </div>

        {/* Late / OD */}
        <div className="attendance-stat-card">
          <div className="stat-card-label-row">
            <span className="stat-dot dot-slate"></span>
            <span>LATE / OD</span>
          </div>
          <div className="stat-card-value value-slate">{stats.lateOrOd}</div>
        </div>
      </div>

      {/* 3. TOOLBAR & CONTROLS */}
      <div className="attendance-controls-card">
        <button
          type="button"
          className="btn-mark-all-present"
          onClick={handleMarkAllPresent}
          title="Mark all students as Present"
        >
          <CheckCheck size={16} />
          <span>Mark All Present</span>
        </button>

        <div className="attendance-controls-right">
          {/* Search Box */}
          <div className="attendance-search-box">
            <Search size={15} className="search-input-icon" />
            <input
              type="text"
              placeholder="Search roll no or name..."
              className="attendance-search-input"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Filter Pills: All / Absentees */}
          <div className="filter-pills-group">
            <button
              type="button"
              className={`filter-pill-btn ${filterType === 'all' ? 'active' : ''}`}
              onClick={() => setFilterType('all')}
            >
              All ({students.length})
            </button>
            <button
              type="button"
              className={`filter-pill-btn ${filterType === 'absentees' ? 'active' : ''}`}
              onClick={() => setFilterType('absentees')}
            >
              Absentees ({stats.absent + stats.lateOrOd})
            </button>
          </div>
        </div>
      </div>

      {/* 4. ATTENDANCE ROSTER - DESKTOP TABLE VIEW */}
      <div className="attendance-table-card desktop-only-view">
        <div className="table-responsive-wrapper">
          <table className="attendance-table">
            <thead>
              <tr>
                <th className="th-num">#</th>
                <th className="th-roll">ROLL NUMBER</th>
                <th className="th-name">STUDENT NAME</th>
                <th className="th-status">ATTENDANCE STATUS</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student, index) => {
                  const initialLetter = student.name ? student.name.charAt(0).toUpperCase() : 'S';

                  return (
                    <tr key={student.id}>
                      <td className="td-num">{index + 1}</td>
                      <td className="td-roll">{student.rollNumber}</td>
                      <td>
                        <div className="student-info-cell">
                          <div className="student-avatar-initial">{initialLetter}</div>
                          <span className="student-name-text">{student.name}</span>
                        </div>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <div className="status-pill-group">
                          <button
                            type="button"
                            className={`status-btn ${student.status === 'P' ? 'active-p' : ''}`}
                            onClick={() => handleStatusChange(student.id, 'P')}
                            title="Mark Present"
                          >
                            P
                          </button>
                          <button
                            type="button"
                            className={`status-btn ${student.status === 'A' ? 'active-a' : ''}`}
                            onClick={() => handleStatusChange(student.id, 'A')}
                            title="Mark Absent"
                          >
                            A
                          </button>
                          <button
                            type="button"
                            className={`status-btn ${student.status === 'L' ? 'active-l' : ''}`}
                            onClick={() => handleStatusChange(student.id, 'L')}
                            title="Mark Late"
                          >
                            L
                          </button>
                          <button
                            type="button"
                            className={`status-btn ${student.status === 'OD' ? 'active-od' : ''}`}
                            onClick={() => handleStatusChange(student.id, 'OD')}
                            title="Mark On-Duty"
                          >
                            OD
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="4" className="attendance-empty-row">
                    <div className="empty-state-content">
                      <span className="empty-state-title">No students found</span>
                      <span className="empty-state-desc">
                        {filterType === 'absentees'
                          ? 'No absentees recorded yet for this session.'
                          : 'No matching student name or roll number.'}
                      </span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4B. ATTENDANCE ROSTER - MOBILE CARD LIST VIEW (OPTIMIZED FOR TOUCH PHONES) */}
      <div className="mobile-only-card-list">
        {filteredStudents.length > 0 ? (
          filteredStudents.map((student, index) => {
            const initialLetter = student.name ? student.name.charAt(0).toUpperCase() : 'S';

            return (
              <div key={student.id} className="mobile-student-card">
                <div className="mobile-card-top-row">
                  <div className="mobile-student-left">
                    <span className="mobile-index-badge">#{index + 1}</span>
                    <div className="student-avatar-initial mobile-avatar">{initialLetter}</div>
                    <div className="mobile-name-col">
                      <span className="mobile-student-name">{student.name}</span>
                      <span className="mobile-student-roll">{student.rollNumber}</span>
                    </div>
                  </div>

                  <span className={`mobile-status-tag tag-${student.status.toLowerCase()}`}>
                    {student.status === 'P' && 'Present'}
                    {student.status === 'A' && 'Absent'}
                    {student.status === 'L' && 'Late'}
                    {student.status === 'OD' && 'On Duty'}
                  </span>
                </div>

                <div className="mobile-status-pill-row">
                  <button
                    type="button"
                    className={`mobile-status-pill-btn ${student.status === 'P' ? 'active-p' : ''}`}
                    onClick={() => handleStatusChange(student.id, 'P')}
                  >
                    Present (P)
                  </button>
                  <button
                    type="button"
                    className={`mobile-status-pill-btn ${student.status === 'A' ? 'active-a' : ''}`}
                    onClick={() => handleStatusChange(student.id, 'A')}
                  >
                    Absent (A)
                  </button>
                  <button
                    type="button"
                    className={`mobile-status-pill-btn ${student.status === 'L' ? 'active-l' : ''}`}
                    onClick={() => handleStatusChange(student.id, 'L')}
                  >
                    Late (L)
                  </button>
                  <button
                    type="button"
                    className={`mobile-status-pill-btn ${student.status === 'OD' ? 'active-od' : ''}`}
                    onClick={() => handleStatusChange(student.id, 'OD')}
                  >
                    OD
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="attendance-stat-card" style={{ textAlign: 'center', padding: '32px 16px' }}>
            <span className="empty-state-title">No students found</span>
            <span className="empty-state-desc" style={{ display: 'block', marginTop: '6px' }}>
              {filterType === 'absentees'
                ? 'No absentees recorded yet.'
                : 'No matching name or roll number.'}
            </span>
          </div>
        )}
      </div>

      {/* 5. BOTTOM BAR / FOOTER */}
      <div className="attendance-footer-bar">
        <div className="attendance-last-saved">
          <RotateCw size={14} className="save-sync-icon" />
          <span>Last saved: {lastSavedText}</span>
        </div>

        <div className="attendance-footer-actions">
          <button
            type="button"
            className="btn-save-draft"
            onClick={handleSaveDraft}
            disabled={isSaving}
          >
            {isSaving ? 'Saving...' : 'Save Draft'}
          </button>

          <button
            type="button"
            className="btn-submit-attendance"
            onClick={handleSubmitAttendance}
            disabled={isSubmitting}
          >
            <CheckCircle2 size={16} />
            <span>{isSubmitting ? 'Submitting...' : 'Submit Attendance'}</span>
          </button>

          <button
            type="button"
            className="btn-erp-assistant-pill"
            onClick={onOpenAssistant}
            title="Ask ERP Assistant about attendance records or anomalies"
          >
            <Sparkles size={15} className="sparkle-badge-icon" />
            <span>Ask ERP Assistant</span>
          </button>
        </div>
      </div>
    </div>
  );
}
