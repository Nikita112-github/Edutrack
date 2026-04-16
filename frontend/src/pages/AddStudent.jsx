import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { studentAPI } from '../utils/api';
import StudentForm from '../components/StudentForm';
import styles from './FormPage.module.css';

export default function AddStudent() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      const res = await studentAPI.create(formData);
      toast.success(`${res.data.student.name} added! Admission: ${res.data.student.admission_number}`);
      navigate('/students');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button className={styles.back} onClick={() => navigate('/students')}>← Back</button>
        <div>
          <h1 className={styles.title}>Add New Student</h1>
          <p className={styles.subtitle}>Admission number will be auto-generated</p>
        </div>
      </div>
      <div className={styles.card}>
        <StudentForm onSubmit={handleSubmit} loading={loading} submitLabel="Add Student" />
      </div>
    </div>
  );
}
