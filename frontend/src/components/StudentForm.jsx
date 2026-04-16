import { useState, useRef } from 'react';
import styles from './StudentForm.module.css';

const COURSES = [
  'B.Tech Computer Science', 'B.Tech Electronics', 'B.Tech Mechanical',
  'B.Tech Civil', 'BCA', 'MCA', 'B.Sc IT', 'B.Sc Physics',
  'B.Com', 'MBA', 'B.Pharm', 'M.Tech'
];

const emptyForm = {
  name: '', email: '', mobile: '', gender: '',
  date_of_birth: '', course: '', year: '', address: '',
};

function validate(fields) {
  const errs = {};
  if (!fields.name.trim()) errs.name = 'Name is required';
  if (!fields.email.trim()) errs.email = 'Email is required';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) errs.email = 'Enter a valid email';
  if (!fields.mobile.trim()) errs.mobile = 'Mobile is required';
  else if (!/^[6-9]\d{9}$/.test(fields.mobile)) errs.mobile = 'Enter valid 10-digit mobile number';
  if (!fields.gender) errs.gender = 'Select gender';
  if (!fields.date_of_birth) errs.date_of_birth = 'Date of birth required';
  if (!fields.course) errs.course = 'Select a course';
  if (!fields.year) errs.year = 'Select year';
  if (!fields.address.trim()) errs.address = 'Address is required';
  return errs;
}

export default function StudentForm({ initialData = {}, onSubmit, loading, submitLabel = 'Save' }) {
  const [fields, setFields] = useState({ ...emptyForm, ...initialData });
  const [errors, setErrors] = useState({});
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(initialData.photo_url || null);
  const fileRef = useRef();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFields((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: '' }));
  };

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrors((p) => ({ ...p, photo: 'Photo must be under 5MB' }));
      return;
    }
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
    setErrors((p) => ({ ...p, photo: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate(fields);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    const formData = new FormData();
    Object.entries(fields).forEach(([k, v]) => formData.append(k, v));
    if (photo) formData.append('photo', photo);
    onSubmit(formData);
  };

  const Field = ({ label, name, type = 'text', ...rest }) => (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={name}>{label}</label>
      <input
        id={name} name={name} type={type}
        value={fields[name]} onChange={handleChange}
        className={`${styles.input} ${errors[name] ? styles.inputError : ''}`}
        {...rest}
      />
      {errors[name] && <span className={styles.error}>{errors[name]}</span>}
    </div>
  );

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {/* Photo */}
      <div className={styles.photoSection}>
        <div
          className={styles.photoBox}
          onClick={() => fileRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && fileRef.current?.click()}
        >
          {photoPreview ? (
            <img src={photoPreview.startsWith('http') || photoPreview.startsWith('blob') || photoPreview.startsWith('/uploads')
              ? photoPreview : `http://localhost:5000${photoPreview}`}
              alt="Preview" className={styles.photoImg} />
          ) : (
            <div className={styles.photoPlaceholder}>
              <div className={styles.photoIcon}>📷</div>
              <div className={styles.photoHint}>Click to upload photo</div>
              <div className={styles.photoSub}>JPG, PNG or WebP · Max 5MB</div>
            </div>
          )}
          <div className={styles.photoOverlay}>
            <span>Change Photo</span>
          </div>
        </div>
        <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} hidden />
        {errors.photo && <span className={styles.error}>{errors.photo}</span>}
      </div>

      <div className={styles.grid}>
        <Field label="Full Name *" name="name" placeholder="e.g. Rahul Sharma" />
        <Field label="Email Address *" name="email" type="email" placeholder="student@example.com" />
        <Field label="Mobile Number *" name="mobile" type="tel" placeholder="10-digit number" maxLength={10} />
        <Field label="Date of Birth *" name="date_of_birth" type="date" max={new Date().toISOString().split('T')[0]} />

        {/* Gender */}
        <div className={styles.field}>
          <label className={styles.label}>Gender *</label>
          <div className={styles.genderGroup}>
            {['Male', 'Female', 'Other'].map((g) => (
              <label key={g} className={`${styles.genderBtn} ${fields.gender === g ? styles.genderActive : ''}`}>
                <input type="radio" name="gender" value={g} checked={fields.gender === g} onChange={handleChange} hidden />
                {g}
              </label>
            ))}
          </div>
          {errors.gender && <span className={styles.error}>{errors.gender}</span>}
        </div>

        {/* Course */}
        <div className={styles.field}>
          <label className={styles.label} htmlFor="course">Course *</label>
          <select id="course" name="course" value={fields.course} onChange={handleChange}
            className={`${styles.input} ${errors.course ? styles.inputError : ''}`}>
            <option value="">Select Course</option>
            {COURSES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          {errors.course && <span className={styles.error}>{errors.course}</span>}
        </div>

        {/* Year */}
        <div className={styles.field}>
          <label className={styles.label} htmlFor="year">Year *</label>
          <select id="year" name="year" value={fields.year} onChange={handleChange}
            className={`${styles.input} ${errors.year ? styles.inputError : ''}`}>
            <option value="">Select Year</option>
            {[1, 2, 3, 4, 5, 6].map((y) => <option key={y} value={y}>Year {y}</option>)}
          </select>
          {errors.year && <span className={styles.error}>{errors.year}</span>}
        </div>
      </div>

      {/* Address */}
      <div className={styles.field}>
        <label className={styles.label} htmlFor="address">Address *</label>
        <textarea id="address" name="address" value={fields.address} onChange={handleChange}
          className={`${styles.input} ${styles.textarea} ${errors.address ? styles.inputError : ''}`}
          placeholder="Full residential address" rows={3} />
        {errors.address && <span className={styles.error}>{errors.address}</span>}
      </div>

      <div className={styles.actions}>
        <button type="submit" className={styles.submitBtn} disabled={loading}>
          {loading ? <span className={styles.spinner} /> : null}
          {loading ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
