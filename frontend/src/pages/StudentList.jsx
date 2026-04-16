import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { studentAPI } from '../utils/api';
import ConfirmModal from '../components/ConfirmModal';
import styles from './StudentList.module.css';

const API_BASE = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://localhost:5000';

function Avatar({ student }) {
  if (student.photo_url) {
    return (
      <img
        src={`${API_BASE}${student.photo_url}`}
        alt={student.name}
        className={styles.avatar}
        onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
      />
    );
  }
  return (
    <div className={styles.avatarFallback}>
      {student.name.charAt(0).toUpperCase()}
    </div>
  );
}

export default function StudentList() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCourse, setFilterCourse] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const limit = 10;

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await studentAPI.getAll({ search, course: filterCourse, year: filterYear, page, limit });
      setStudents(res.data.students);
      setTotal(res.data.total);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, filterCourse, filterYear, page]);

  useEffect(() => {
    const timer = setTimeout(fetchStudents, 300);
    return () => clearTimeout(timer);
  }, [fetchStudents]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await studentAPI.delete(deleteTarget.id);
      toast.success(`${deleteTarget.name} has been removed`);
      setDeleteTarget(null);
      fetchStudents();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Students</h2>
          <p className={styles.pageSubtitle}>{total} enrolled student{total !== 1 ? 's' : ''}</p>
        </div>
        <button className={styles.addBtn} onClick={() => navigate('/students/new')}>
          <span>+</span> Add Student
        </button>
      </div>

      {/* Filters */}
      <div className={styles.filters}>
        <div className={styles.searchWrap}>
          <span className={styles.searchIcon}>🔍</span>
          <input
            type="text"
            placeholder="Search by name, email or admission no..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className={styles.searchInput}
          />
          {search && (
            <button className={styles.clearSearch} onClick={() => setSearch('')}>✕</button>
          )}
        </div>
        <select value={filterCourse} onChange={(e) => { setFilterCourse(e.target.value); setPage(1); }} className={styles.filterSelect}>
          <option value="">All Courses</option>
          {['B.Tech Computer Science','B.Tech Electronics','B.Tech Mechanical','B.Tech Civil','BCA','MCA','B.Sc IT','B.Com','MBA'].map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select value={filterYear} onChange={(e) => { setFilterYear(e.target.value); setPage(1); }} className={styles.filterSelect}>
          <option value="">All Years</option>
          {[1,2,3,4,5,6].map(y => <option key={y} value={y}>Year {y}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className={styles.tableWrap}>
        {loading ? (
          <div className={styles.loadingState}>
            {[...Array(5)].map((_, i) => (
              <div key={i} className={styles.skeleton} style={{ animationDelay: `${i * 0.08}s` }} />
            ))}
          </div>
        ) : students.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>🎓</div>
            <div className={styles.emptyTitle}>No students found</div>
            <div className={styles.emptyText}>
              {search || filterCourse || filterYear
                ? 'Try adjusting your filters'
                : 'Add your first student to get started'}
            </div>
            {!search && !filterCourse && !filterYear && (
              <button className={styles.addBtn} onClick={() => navigate('/students/new')}>+ Add Student</button>
            )}
          </div>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Student</th>
                <th>Admission No.</th>
                <th>Course</th>
                <th>Year</th>
                <th>Mobile</th>
                <th>Gender</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id} className={styles.row} onClick={() => navigate(`/students/${s.id}`)}>
                  <td>
                    <div className={styles.studentCell}>
                      <div className={styles.avatarWrap}>
                        {s.photo_url
                          ? <img src={`${API_BASE}${s.photo_url}`} alt={s.name} className={styles.avatar} onError={(e) => { e.target.style.display='none'; }} />
                          : null}
                        <div className={styles.avatarFallback} style={{ display: s.photo_url ? 'none' : 'flex' }}>
                          {s.name.charAt(0).toUpperCase()}
                        </div>
                      </div>
                      <div>
                        <div className={styles.studentName}>{s.name}</div>
                        <div className={styles.studentEmail}>{s.email}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className={styles.admBadge}>{s.admission_number}</span></td>
                  <td><span className={styles.courseText}>{s.course}</span></td>
                  <td><span className={styles.yearBadge}>Y{s.year}</span></td>
                  <td className={styles.mobile}>{s.mobile}</td>
                  <td>
                    <span className={`${styles.genderBadge} ${styles['gender' + s.gender]}`}>
                      {s.gender}
                    </span>
                  </td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <div className={styles.actionBtns}>
                      <button className={styles.editBtn} onClick={() => navigate(`/students/${s.id}/edit`)} title="Edit">✏️</button>
                      <button className={styles.deleteBtn} onClick={() => setDeleteTarget(s)} title="Delete">🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className={styles.pagination}>
          <button className={styles.pageBtn} disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
          <span className={styles.pageInfo}>Page {page} of {totalPages}</span>
          <button className={styles.pageBtn} disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Student?"
        message={`This will permanently remove ${deleteTarget?.name} and all associated data. This action cannot be undone.`}
      />
    </div>
  );
}
