const { pool } = require('../db');
const { validationResult } = require('express-validator');
const path = require('path');
const fs = require('fs');

// GET /students — Fetch all students (with optional search)
const getAllStudents = async (req, res) => {
  try {
    const { search, course, year, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    const params = [];
    let conditions = [];

    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(name ILIKE $${params.length} OR email ILIKE $${params.length} OR admission_number ILIKE $${params.length})`);
    }
    if (course) {
      params.push(course);
      conditions.push(`course = $${params.length}`);
    }
    if (year) {
      params.push(parseInt(year));
      conditions.push(`year = $${params.length}`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countQuery = `SELECT COUNT(*) FROM students ${whereClause}`;
    const dataQuery = `
      SELECT id, admission_number, name, email, mobile, gender,
             TO_CHAR(date_of_birth, 'YYYY-MM-DD') as date_of_birth,
             course, year, address, photo_url, created_at
      FROM students ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;

    const [countResult, dataResult] = await Promise.all([
      pool.query(countQuery, params),
      pool.query(dataQuery, [...params, limit, offset]),
    ]);

    res.json({
      success: true,
      total: parseInt(countResult.rows[0].count),
      page: parseInt(page),
      limit: parseInt(limit),
      students: dataResult.rows,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// GET /students/:id
const getStudentById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT id, admission_number, name, email, mobile, gender,
              TO_CHAR(date_of_birth, 'YYYY-MM-DD') as date_of_birth,
              course, year, address, photo_url, created_at, updated_at
       FROM students WHERE id = $1`,
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    res.json({ success: true, student: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// POST /students
const createStudent = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    if (req.file) fs.unlinkSync(req.file.path);
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const { name, email, mobile, gender, date_of_birth, course, year, address } = req.body;
    const photo_url = req.file ? `/uploads/${req.file.filename}` : null;

    const result = await pool.query(
      `INSERT INTO students (admission_number, name, email, mobile, gender, date_of_birth, course, year, address, photo_url)
       VALUES ('', $1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [name, email, mobile, gender, date_of_birth, course, parseInt(year), address, photo_url]
    );

    res.status(201).json({ success: true, message: 'Student added successfully', student: result.rows[0] });
  } catch (err) {
    if (req.file) fs.unlinkSync(req.file.path);
    if (err.code === '23505') {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// PUT /students/:id
const updateStudent = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    if (req.file) fs.unlinkSync(req.file.path);
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const { id } = req.params;
    const { name, email, mobile, gender, date_of_birth, course, year, address } = req.body;

    const existing = await pool.query('SELECT * FROM students WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    let photo_url = existing.rows[0].photo_url;
    if (req.file) {
      // Delete old photo if exists
      if (photo_url) {
        const oldPath = path.join(__dirname, '../', photo_url);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      photo_url = `/uploads/${req.file.filename}`;
    }

    const result = await pool.query(
      `UPDATE students SET
        name = $1, email = $2, mobile = $3, gender = $4,
        date_of_birth = $5, course = $6, year = $7,
        address = $8, photo_url = $9, updated_at = CURRENT_TIMESTAMP
       WHERE id = $10 RETURNING *`,
      [name, email, mobile, gender, date_of_birth, course, parseInt(year), address, photo_url, id]
    );

    res.json({ success: true, message: 'Student updated successfully', student: result.rows[0] });
  } catch (err) {
    if (req.file) fs.unlinkSync(req.file.path);
    if (err.code === '23505') {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// DELETE /students/:id
const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await pool.query('SELECT * FROM students WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    // Remove photo file
    const { photo_url } = existing.rows[0];
    if (photo_url) {
      const photoPath = path.join(__dirname, '../', photo_url);
      if (fs.existsSync(photoPath)) fs.unlinkSync(photoPath);
    }

    await pool.query('DELETE FROM students WHERE id = $1', [id]);
    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

module.exports = { getAllStudents, getStudentById, createStudent, updateStudent, deleteStudent };
