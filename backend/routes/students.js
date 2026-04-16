const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const upload = require('../middleware/upload');
const {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
} = require('../controllers/studentController');

const studentValidation = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }),
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('mobile')
    .trim()
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Valid 10-digit Indian mobile number required'),
  body('gender').isIn(['Male', 'Female', 'Other']).withMessage('Gender must be Male, Female, or Other'),
  body('date_of_birth').isDate().withMessage('Valid date of birth required'),
  body('course').trim().notEmpty().withMessage('Course is required'),
  body('year').isInt({ min: 1, max: 6 }).withMessage('Year must be between 1 and 6'),
  body('address').trim().notEmpty().withMessage('Address is required'),
];

router.get('/', getAllStudents);
router.get('/:id', getStudentById);
router.post('/', upload.single('photo'), studentValidation, createStudent);
router.put('/:id', upload.single('photo'), studentValidation, updateStudent);
router.delete('/:id', deleteStudent);

module.exports = router;
