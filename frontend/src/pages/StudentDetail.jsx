import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { studentAPI } from '../utils/api';
import ConfirmModal from '../components/ConfirmModal';
import styles from './StudentDetail.module.css';

const API_BASE = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://localhost:5000';

function InfoRow({ label, value }) {
  return (
    <div className={styles.infoRow}>
      <span className={styles.infoLabel}>{label}</span>
      <span className={styles.infoValue}>{value || '—'}</span>
    </div>
  );
}

export default function StudentDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    studentAPI.getById(id)
      .then((res) => setStudent(res.data.student))
      .catch((err) => { toast.error(err.message); navigate('/students'); })
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await studentAPI.delete(id);
      toast.success('Student record deleted');
      navigate('/students');
    } catch (err) {
      toast.error(err.message);
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.loadingText}>Loading student profile…</div>
      </div>
    );
  }

  if (!student) return null;

  const age = student.date_of_birth
    ? Math.floor((Date.now() - new Date(student.date_of_birth)) / (365.25 * 24 * 3600 * 1000))
    : null;

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <button className={styles.back} onClick={() => navigate('/students')}>← All Students</button>
        <div className={styles.topActions}>
          <button className={styles.editBtn} onClick={() => navigate(`/students/${id}/edit`)}>✏️ Edit</button>
          <button className={styles.deleteBtn} onClick={() => setShowDelete(true)}>🗑️ Delete</button>
        </div>
      </div>

      <div className={styles.profileCard}>
        <div className={styles.profileTop}>
          <div className={styles.avatarWrap}>
            {student.photo_url ? (
              <img src={`${API_BASE}${student.photo_url}`} alt={student.name} className={styles.avatar} />
            ) : (
              <div className={styles.avatarFallback}>{student.name.charAt(0).toUpperCase()}</div>
            )}
          </div>
          <div className={styles.profileMeta}>
            <h1 className={styles.name}>{student.name}</h1>
            <div className={styles.admBadge}>{student.admission_number}</div>
            <div className={styles.tagRow}>
              <span className={styles.courseTag}>{student.course}</span>
              <span className={styles.yearTag}>Year {student.year}</span>
              <span className={`${styles.genderTag} ${styles['g' + student.gender]}`}>{student.gender}</span>
            </div>
          </div>
        </div>

        <div className={styles.infoGrid}>
          <div className={styles.infoSection}>
            <div className={styles.sectionTitle}>Contact</div>
            <InfoRow label="Email" value={student.email} />
            <InfoRow label="Mobile" value={student.mobile} />
          </div>
          <div className={styles.infoSection}>
            <div className={styles.sectionTitle}>Personal</div>
            <InfoRow label="Date of Birth" value={student.date_of_birth ? new Date(student.date_of_birth).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : null} />
            <InfoRow label="Age" value={age ? `${age} years` : null} />
          </div>
          <div className={styles.infoSection + ' ' + styles.fullWidth}>
            <div className={styles.sectionTitle}>Address</div>
            <p className={styles.address}>{student.address}</p>
          </div>
        </div>

        <div className={styles.timestamps}>
          <span>Enrolled: {new Date(student.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
          {student.updated_at !== student.created_at && (
            <span>Last updated: {new Date(student.updated_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Student?"
        message={`Permanently remove ${student.name}'s record? This cannot be undone.`}
      />
    </div>
  );
}
