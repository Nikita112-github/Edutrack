import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { studentAPI } from '../utils/api';
import StudentForm from '../components/StudentForm';
import styles from './FormPage.module.css';

export default function EditStudent() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    studentAPI.getById(id)
      .then((res) => setStudent(res.data.student))
      .catch((err) => { toast.error(err.message); navigate('/students'); })
      .finally(() => setFetching(false));
  }, [id]);

  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      await studentAPI.update(id, formData);
      toast.success('Student details updated successfully!');
      navigate(`/students/${id}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className={styles.page}>
        <div className={styles.loadingText}>Loading student data…</div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button className={styles.back} onClick={() => navigate(`/students/${id}`)}>← Back</button>
        <div>
          <h1 className={styles.title}>Edit Student</h1>
          <p className={styles.subtitle}>
            Admission: <strong style={{ color: 'var(--accent-bright)' }}>{student?.admission_number}</strong>
          </p>
        </div>
      </div>
      <div className={styles.card}>
        {student && (
          <StudentForm initialData={student} onSubmit={handleSubmit} loading={loading} submitLabel="Save Changes" />
        )}
      </div>
    </div>
  );
}
