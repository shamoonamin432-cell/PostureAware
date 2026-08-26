const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const calculateBmi = (heightCm, weightKg) => {
  if (!heightCm || !weightKg || heightCm <= 0 || weightKg <= 0) return null;
  const heightMeters = heightCm / 100;
  return Number((weightKg / (heightMeters * heightMeters)).toFixed(2));
};

const resolveBmiCategory = (bmi) => {
  if (bmi === null || bmi === undefined) return null;
  if (bmi < 18.5) return 'underweight';
  if (bmi < 25) return 'normal';
  if (bmi < 30) return 'overweight';
  return 'obese';
};

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true,
    match: [
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      'Please add a valid email'
    ]
  },
  phone: {
    type: String,
  },
  address: {
    type: String,
  },
  city: {
    type: String,
    default: 'Gujranwala',
  },
  age: {
    type: Number,
  },
  height: {
    type: String, // e.g., "5'10" or cm
  },
  weight: {
    type: String, // e.g., "70kg"
  },
  heightCm: {
    type: Number,
    min: 30,
    max: 300,
  },
  weightKg: {
    type: Number,
    min: 1,
    max: 500,
  },
  bmi: {
    type: Number,
    min: 1,
    max: 100,
  },
  bmiCategory: {
    type: String,
    enum: ['underweight', 'normal', 'overweight', 'obese', null],
    default: null,
  },
  firebaseUid: {
    type: String,
    unique: true,
    sparse: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['patient', 'physiotherapist', 'admin'],
    default: 'patient',
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'approved',
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  subscriptionPlan: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SubscriptionPlan',
  },
  subscriptionStartDate: {
    type: Date,
  },
  subscriptionEndDate: {
    type: Date,
  },
  isSubscribed: {
    type: Boolean,
    default: false,
  },
  isPremium: {
    type: Boolean,
    default: false,
  },
  stripeCustomerId: {
    type: String,
  },
  expoPushToken: {
    type: String,
  },
  otp: {
    type: String,
  },
  otpExpires: {
    type: Date,
  },
  emailNotifications: {
    type: Boolean,
    default: true,
  },
  pushNotifications: {
    type: Boolean,
    default: true,
  },
  twoFactorAuth: {
    type: Boolean,
    default: false,
  },
  // Physiotherapist specific fields
  registrationNumber: { type: String },
  cnic: { type: String },
  clinicalAddress: { type: String },
  specialization: { type: String },
  experience: { type: String },
  qualification: { type: String },
  degreeCertificate: { type: String }, // Path or URL
  licenseCertificate: { type: String }, // Path or URL
  rejectionReason: { type: String },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (this.isModified('heightCm') || this.isModified('weightKg')) {
    this.bmi = calculateBmi(this.heightCm, this.weightKg);
    this.bmiCategory = resolveBmiCategory(this.bmi);
  }

  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Method to compare passwords
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
