const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Physiotherapist = require('../models/Physiotherapist');
const { sendNotification } = require('../services/notificationService');
const { sendEmail, sendPhysioRegistrationEmail, sendLoginNotificationEmail } = require('../utils/emailService');
const admin = require('../config/firebaseAdmin');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// Generate 4-digit OTP
const generateOTP = () => {
  return Math.floor(1000 + Math.random() * 9000).toString();
};

const parseMetricNumber = (value) => {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  const parsed = Number(String(value).replace(/[^0-9.]/g, ''));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
};

const computeBmi = (heightCm, weightKg) => {
  if (!heightCm || !weightKg || heightCm <= 0 || weightKg <= 0) return null;
  const heightMeters = heightCm / 100;
  return Number((weightKg / (heightMeters * heightMeters)).toFixed(2));
};

const resolveBodyMetrics = (payload = {}) => {
  const heightCm = parseMetricNumber(payload.heightCm ?? payload.height);
  const weightKg = parseMetricNumber(payload.weightKg ?? payload.weight);
  const bmi = computeBmi(heightCm, weightKg);

  return {
    height: payload.height ?? (heightCm !== null ? String(heightCm) : undefined),
    weight: payload.weight ?? (weightKg !== null ? String(weightKg) : undefined),
    heightCm,
    weightKg,
    bmi
  };
};

const serializeUser = (user, includeToken = false) => {
  const response = {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    age: user.age,
    height: user.height,
    weight: user.weight,
    heightCm: user.heightCm,
    weightKg: user.weightKg,
    bmi: user.bmi,
    bmiCategory: user.bmiCategory,
    status: user.status,
    firebaseUid: user.firebaseUid
  };

  if (includeToken) {
    response.token = generateToken(user._id);
  }

  return response;
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  const {
    name, email, password, firebaseUid,
    registrationNumber, cnic, clinicalAddress, specialization, experience, qualification,
    degreeCertificate, licenseCertificate, address, googleMeetLink, city
  } = req.body;

  let { role } = req.body;
  if (role) role = role.toLowerCase(); // Normalize role to lowercase
  const bodyMetrics = resolveBodyMetrics(req.body);

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      // Check if role matches (Prevent cross-role account creation/linking)
      const existingRole = userExists.role;
      const requestedRole = role || 'patient';

      // Normalize roles for comparison (handle 'physio' vs 'physiotherapist')
      const isExistingPhysio = existingRole === 'physio' || existingRole === 'physiotherapist';
      const isRequestedPhysio = requestedRole === 'physio' || requestedRole === 'physiotherapist';

      if (isExistingPhysio !== isRequestedPhysio) {
        return res.status(400).json({
          message: `Email already registered as ${existingRole}. Cannot register as ${requestedRole}.`
        });
      }

      // If user exists but no firebaseUid, link it (migration/fix)
      if (!userExists.firebaseUid && firebaseUid) {
        userExists.firebaseUid = firebaseUid;
        await userExists.save();
        return res.status(201).json({ // Return success if linked
          ...serializeUser(userExists, true)
        });
      }
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      phone: req.body.phone, // Ensure phone is explicitly saved
      password,
      role: role || 'patient',
      age: req.body.age,
      height: bodyMetrics.height,
      weight: bodyMetrics.weight,
      heightCm: bodyMetrics.heightCm,
      weightKg: bodyMetrics.weightKg,
      bmi: bodyMetrics.bmi,
      status: (role === 'physiotherapist' || role === 'physio') ? 'pending' : 'approved',
      isActive: (role === 'physiotherapist' || role === 'physio') ? false : true,
      firebaseUid,
      // Optional physio fields
      registrationNumber,
      cnic,
      clinicalAddress,
      specialization,
      experience,
      qualification,
      degreeCertificate,
      licenseCertificate,
      address,
      city
    });

    if (user) {
      console.log(`[AuthController] User created successfully: ${user._id}`);
      // Create Physiotherapist Profile if role matches
      if (role === 'physiotherapist' || role === 'physio') {
        const defaultSchedule = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(day => ({
          day,
          start: '09:00',
          end: '17:00',
          active: true
        }));

        await Physiotherapist.create({
          userId: user._id,
          specialization: specialization || 'General',
          city: city || 'Gujranwala',
          googleMeetLink: googleMeetLink || '',
          schedule: defaultSchedule
          // latitude and longitude default to 0 via model
        });

        // 3. Notify Physio about Google Meet (Email)
        await sendPhysioRegistrationEmail(user.email, user.name);
      }

      // --- NOTIFICATION: Welcome & Admin Alert ---
      // 1. Notify User (Welcome)
      await sendNotification({
        userId: user._id,
        role: 'user',
        title: 'Welcome to PostureAware!',
        message: 'Your account has been successfully created. Complete your profile to get started.',
        type: 'system',
        relatedEntityId: user._id
      });

      // 2. Notify Admin
      const admins = await User.find({ role: 'admin' });
      for (const admin of admins) {
        await sendNotification({
          userId: admin._id,
          role: 'admin',
          title: 'New User Registration',
          message: `New user ${name} (${email}) has registered.`,
          type: 'system',
          relatedEntityId: user._id
        });
      }
      // -------------------------------------------

      res.status(201).json({
        ...serializeUser(user, true)
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      // Check for Physio Approval Status
      if (user.role === 'physiotherapist' || user.role === 'physio') {
        if (user.status === 'rejected') {
          return res.status(403).json({
            message: `Your account has been rejected. Reason: ${user.rejectionReason || 'Contact support'}`,
            error: 'ACCOUNT_REJECTED'
          });
        }
        if (user.status !== 'approved') {
          return res.status(403).json({
            message: 'Your account is pending admin approval',
            error: 'ACCOUNT_PENDING_APPROVAL'
          });
        }
      }

      // Generate and save OTP
      const otp = generateOTP();
      user.otp = otp;
      user.otpExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
      await user.save();

      // Send OTP via Email
      await sendEmail({
        to: user.email,
        subject: 'Posture Aware Chair - Login OTP',
        text: `Your OTP for login is: ${otp}. It expires in 10 minutes.`
      });

      res.json({
        message: 'OTP sent to email',
        email: user.email,
        userId: user._id
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify OTP and Login
// @route   POST /api/auth/verify-otp
// @access  Public
const verifyOTP = async (req, res) => {
  const { email, otp } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.otp !== otp || user.otpExpires < Date.now()) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    // Clear OTP
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    // Send Login Notification Email
    await sendLoginNotificationEmail(user.email, user.name, user.role);

    res.json({
      ...serializeUser(user, true)
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Forgot Password - Send OTP
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res) => {
  const { email, role } = req.body; // Expect role

  try {
    const query = { email };
    if (role) {
      // Allow 'physio' or 'physiotherapist'
      if (role === 'physiotherapist') {
        query.role = { $in: ['physio', 'physiotherapist'] };
      } else {
        query.role = role;
      }
    }

    const user = await User.findOne(query);

    if (!user) {
      return res.status(404).json({ message: 'User not found with this email and role' });
    }

    // Generate and save OTP
    const otp = generateOTP();
    user.otp = otp;
    user.otpExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
    await user.save();

    // Send OTP via Email
    await sendEmail({
      to: user.email,
      subject: 'Posture Aware Chair - Reset Password OTP',
      text: `Your OTP to reset password is: ${otp}. It expires in 10 minutes.`
    });

    res.json({ message: 'OTP sent to email' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Validate Reset OTP (without consuming)
// @route   POST /api/auth/validate-reset-otp
// @access  Public
const validateResetOTP = async (req, res) => {
  const { email, otp } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.otp !== otp || user.otpExpires < Date.now()) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    res.json({ message: 'OTP is valid' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Reset Password
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.otp !== otp || user.otpExpires < Date.now()) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    // Update Password
    user.password = newPassword; // Will be hashed by pre-save hook
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    // Sync Password with Firebase
    try {
      let firebaseUid = user.firebaseUid;

      // If no stored UID, try to fetch by email
      if (!firebaseUid) {
        try {
          const firebaseUser = await admin.auth().getUserByEmail(email);
          firebaseUid = firebaseUser.uid;

          // Save it for future
          user.firebaseUid = firebaseUid;
          await user.save();
        } catch (err) {
          console.log(`Firebase user not found for email: ${email}`);
        }
      }

      if (firebaseUid) {
        await admin.auth().updateUser(firebaseUid, {
          password: newPassword
        });
        console.log(`Firebase password updated for user: ${email}`);
      }
    } catch (firebaseError) {
      console.error('Error updating Firebase password:', firebaseError);
      // Proceed even if Firebase update fails, but log it. 
      // User might need to use "Forgot Password" on Firebase side or re-sync.
    }

    res.json({ message: 'Password reset successful' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Upload documents
// @route   POST /api/auth/upload-docs
// @access  Public
const uploadDocuments = async (req, res) => {
  try {
    const files = req.files;
    const uploadedFiles = {};

    if (files.degreeCertificate) {
      uploadedFiles.degreeCertificate = files.degreeCertificate[0].filename;
    }
    if (files.licenseCertificate) {
      uploadedFiles.licenseCertificate = files.licenseCertificate[0].filename;
    }

    res.status(200).json({
      message: 'Files uploaded successfully',
      files: uploadedFiles
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify Firebase Token & Get User Role
// @route   POST /api/auth/verify
// @access  Protected (Firebase)
const verifyUser = async (req, res) => {
  try {
    const { uid, email } = req.firebaseUser;
    console.log('🔹 [Auth Controller] Verifying user:', { uid, email });

    // 1. Try to find user by firebaseUid
    let user = await User.findOne({ firebaseUid: uid });
    console.log('🔍 [Auth Controller] DB Lookup by UID:', user ? 'Found' : 'Not Found');

    if (user) {
      // 2. Check for Physio Approval Status
      if ((user.role === 'physiotherapist' || user.role === 'physio') && user.status !== 'approved') {
        console.warn(`⛔ [Auth Controller] Login blocked for pending physio: ${user.email}`);
        return res.status(403).json({
          message: 'Your account is pending admin approval',
          error: 'ACCOUNT_PENDING_APPROVAL'
        });
      }

      console.log('✅ [Auth Controller] User verified:', user.email);
      res.json({
        ...serializeUser(user)
      });
    } else {
      console.log('✨ [Auth Controller] New user detected. Auto-creating account for:', email);

      // Auto-create new user
      // Note: We set a placeholder password because the schema requires it,
      // but this user will authenticate via Firebase.
      user = await User.create({
        firebaseUid: uid,
        email: email,
        name: email.split('@')[0], // Default name from email
        password: 'FIREBASE_AUTH_USER_' + Math.random().toString(36).slice(-8), // Dummy password
        role: 'patient'
      });

      console.log('✅ [Auth Controller] New user created:', user.email);

      res.status(201).json({
        ...serializeUser(user)
      });
    }
  } catch (error) {
    console.error('❌ [Auth Controller] Verification Error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update User Profile
// @route   PUT /api/auth/profile
// @access  Protected
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      const bodyMetrics = resolveBodyMetrics(req.body);
      user.name = req.body.name || user.name;
      user.email = req.body.email || user.email;
      if (req.body.password) {
        user.password = req.body.password;
      }
      user.age = req.body.age || user.age;
      user.height = bodyMetrics.height || user.height;
      user.weight = bodyMetrics.weight || user.weight;
      user.heightCm = bodyMetrics.heightCm ?? user.heightCm;
      user.weightKg = bodyMetrics.weightKg ?? user.weightKg;
      user.bmi = bodyMetrics.bmi ?? user.bmi;
      user.address = req.body.address || user.address;
      user.phone = req.body.phone || user.phone;
      
      // Update Notification Preferences
      if (req.body.emailNotifications !== undefined) {
        user.emailNotifications = req.body.emailNotifications;
      }
      if (req.body.pushNotifications !== undefined) {
        user.pushNotifications = req.body.pushNotifications;
      }
      if (req.body.twoFactorAuth !== undefined) {
        user.twoFactorAuth = req.body.twoFactorAuth;
      }

      const updatedUser = await user.save();

      res.json({
        ...serializeUser(updatedUser, true),
        emailNotifications: updatedUser.emailNotifications,
        pushNotifications: updatedUser.pushNotifications,
        twoFactorAuth: updatedUser.twoFactorAuth
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get User Profile
// @route   GET /api/auth/profile
// @access  Protected
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      res.json({
        ...serializeUser(user),
        emailNotifications: user.emailNotifications,
        pushNotifications: user.pushNotifications,
        twoFactorAuth: user.twoFactorAuth
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Upload generic file
// @route   POST /api/auth/upload
// @access  Protected
const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    const fileUrl = `/uploads/${req.file.filename}`;
    res.json({ success: true, url: fileUrl, name: req.file.originalname, type: req.file.mimetype });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  verifyOTP,
  verifyUser,
  forgotPassword,
  validateResetOTP,
  resetPassword,
  uploadDocuments,
  updateUserProfile,
  getUserProfile,
  uploadFile
};
