const Student = require('../models/Student');
const Teacher = require('../models/Teacher');

// Helper function to send token response
const sendTokenResponse = (user, statusCode, res) => {
  const token = user.getSignedJwtToken();

  const options = {
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production'
  };

  res.status(statusCode).cookie('token', token, options).json({
    success: true,
    token,
    user: {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      role: user.role
    }
  });
};

// @desc    Register student
// @route   POST /api/auth/student/register
// @access  Public
exports.registerStudent = async (req, res) => {
  try {
    const { fullName, email, studentId, password } = req.body;

    // Check if student exists
    const existingStudent = await Student.findOne({ $or: [{ email }, { studentId }] });
    if (existingStudent) {
      return res.status(400).json({
        success: false,
        message: 'Student with this email or student ID already exists'
      });
    }

    // Create student
    const student = await Student.create({
      fullName,
      email,
      studentId,
      password
    });

    sendTokenResponse(student, 201, res);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error registering student',
      error: error.message
    });
  }
};

// @desc    Login student
// @route   POST /api/auth/student/login
// @access  Public
exports.loginStudent = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    // Find student and include password
    const student = await Student.findOne({ email }).select('+password');

    if (!student) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check password
    const isMatch = await student.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    sendTokenResponse(student, 200, res);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error logging in',
      error: error.message
    });
  }
};

// @desc    Register teacher
// @route   POST /api/auth/teacher/register
// @access  Public
exports.registerTeacher = async (req, res) => {
  try {
    const { fullName, email, employeeId, password } = req.body;

    // Check if teacher exists
    const existingTeacher = await Teacher.findOne({ $or: [{ email }, { employeeId }] });
    if (existingTeacher) {
      return res.status(400).json({
        success: false,
        message: 'Teacher with this email or employee ID already exists'
      });
    }

    // Create teacher
    const teacher = await Teacher.create({
      fullName,
      email,
      employeeId,
      password
    });

    sendTokenResponse(teacher, 201, res);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error registering teacher',
      error: error.message
    });
  }
};

// @desc    Login teacher
// @route   POST /api/auth/teacher/login
// @access  Public
exports.loginTeacher = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    // Find teacher and include password
    const teacher = await Teacher.findOne({ email }).select('+password');

    if (!teacher) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check password
    const isMatch = await teacher.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    sendTokenResponse(teacher, 200, res);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error logging in',
      error: error.message
    });
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
exports.logout = async (req, res) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true
  });

  res.status(200).json({
    success: true,
    message: 'User logged out successfully'
  });
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    let user;
    
    if (req.user.role === 'student') {
      user = await Student.findById(req.user.id);
    } else {
      user = await Teacher.findById(req.user.id);
    }

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching user',
      error: error.message
    });
  }
};
