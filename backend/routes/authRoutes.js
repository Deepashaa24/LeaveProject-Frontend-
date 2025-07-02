const express = require('express');
const router = express.Router();
const {
  registerStudent,
  loginStudent,
  registerTeacher,
  loginTeacher,
  logout,
  getMe
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// Student routes
router.post('/student/register', registerStudent);
router.post('/student/login', loginStudent);

// Teacher routes
router.post('/teacher/register', registerTeacher);
router.post('/teacher/login', loginTeacher);

// Common routes
router.post('/logout', logout);
router.get('/me', protect, getMe);

module.exports = router;
