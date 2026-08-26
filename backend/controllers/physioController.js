const Physiotherapist = require('../models/Physiotherapist');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Feedback = require('../models/Feedback');

// @desc    Get all physiotherapists
// @route   GET /api/physio/all
// @access  Protected
const getAllPhysios = async (req, res) => {
  try {
    const { city } = req.query;
    let query = {};
    if (city) {
      query.city = city;
    }

    const physios = await Physiotherapist.find(query).populate('userId', 'name email status clinicalAddress');
    // Filter to return only approved physiotherapists
    const approvedPhysios = physios.filter(p => p.userId && p.userId.status === 'approved');

    // Add ratings
    const physiosWithRatings = await Promise.all(approvedPhysios.map(async (physio) => {
      const feedbacks = await Feedback.find({ physiotherapistId: physio._id });
      const reviewCount = feedbacks.length;
      const totalRating = feedbacks.reduce((acc, curr) => acc + (curr.rating || 0), 0);
      const averageRating = reviewCount > 0 ? (totalRating / reviewCount).toFixed(1) : 0;
      
      return {
        ...physio.toObject(),
        rating: parseFloat(averageRating),
        reviewCount
      };
    }));

    res.json(physiosWithRatings);
  } catch (error) {
    console.error('Error in getAllPhysios:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all unique cities where approved physiotherapists are available
// @route   GET /api/physio/cities
// @access  Protected
const getAvailableCities = async (req, res) => {
  try {
    // 1. Find all approved physiotherapists
    const physios = await Physiotherapist.find().populate('userId', 'status');
    const approvedPhysios = physios.filter(p => p.userId && p.userId.status === 'approved');
    
    // 2. Extract unique cities
    const cities = [...new Set(approvedPhysios.map(p => p.city))].filter(Boolean);
    
    res.json(cities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get physiotherapist by ID
// @route   GET /api/physio/:id
// @access  Protected
const getPhysioById = async (req, res) => {
  try {
    const physio = await Physiotherapist.findById(req.params.id).populate('userId', 'name email clinicalAddress');
    if (physio) {
      const feedbacks = await Feedback.find({ physiotherapistId: physio._id });
      const reviewCount = feedbacks.length;
      const totalRating = feedbacks.reduce((acc, curr) => acc + (curr.rating || 0), 0);
      const averageRating = reviewCount > 0 ? (totalRating / reviewCount).toFixed(1) : 0;

      res.json({
        ...physio.toObject(),
        rating: parseFloat(averageRating),
        reviewCount
      });
    } else {
      res.status(404).json({ message: 'Physiotherapist not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update availability
// @route   PUT /api/physio/availability
// @access  Protected (Physio only)
const updateAvailability = async (req, res) => {
  try {
    const physio = await Physiotherapist.findOne({ userId: req.user._id });

    if (physio) {
      physio.isAvailable = req.body.isAvailable;
      const updatedPhysio = await physio.save();
      res.json(updatedPhysio);
    } else {
      res.status(404).json({ message: 'Physiotherapist profile not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get patient details for physiotherapist
// @route   GET /api/physio/patients/:patientId
// @access  Protected (Physio only)
const getPatientDetails = async (req, res) => {
  try {
    const { patientId } = req.params;
    
    // 1. Find the physiotherapist profile for the current user
    const physio = await Physiotherapist.findOne({ userId: req.user._id });
    if (!physio) {
      return res.status(403).json({ message: 'Not authorized as a physiotherapist' });
    }

    // 2. Check if there is an appointment between this physio and the patient
    const appointments = await Appointment.find({ 
      physiotherapistId: physio._id,
      userId: patientId 
    }).sort({ date: -1 });

    if (!appointments || appointments.length === 0) {
      return res.status(404).json({ message: 'No appointment history found with this patient' });
    }

    // 3. Get Patient Details
    const patient = await User.findById(patientId).select('-password');
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // 4. Extract Shared Data from the latest appointment that has it
    let sharedData = {
      fields: {},
      attachments: []
    };

    // Find the latest appointment with ANY shared info
    const latestSharedAppt = appointments.find(appt => 
      (appt.sharedFields && Object.values(appt.sharedFields).some(v => v)) || 
      (appt.sharedAttachments && appt.sharedAttachments.length > 0)
    );

    if (latestSharedAppt) {
      if (latestSharedAppt.sharedFields) {
        if (latestSharedAppt.sharedFields.name) sharedData.fields.name = patient.name;
        if (latestSharedAppt.sharedFields.age) sharedData.fields.age = patient.age;
        if (latestSharedAppt.sharedFields.height) sharedData.fields.height = patient.height;
        if (latestSharedAppt.sharedFields.weight) sharedData.fields.weight = patient.weight;
        // if (latestSharedAppt.sharedFields.medicalHistory) sharedData.fields.medicalHistory = patient.medicalHistory;
      }
      if (latestSharedAppt.sharedAttachments) {
        sharedData.attachments = latestSharedAppt.sharedAttachments;
      }
    }

    res.json({
      patient,
      appointments,
      sharedData
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get appointments for the logged-in physiotherapist
// @route   GET /api/physio/appointments
// @access  Protected (Physio only)
const getPhysioAppointments = async (req, res) => {
  console.log('GET /api/physio/appointments called for user:', req.user._id);
  try {
    const physio = await Physiotherapist.findOne({ userId: req.user._id });
    if (!physio) {
      console.log('Physiotherapist profile not found for user:', req.user._id);
      return res.status(404).json({ message: 'Physiotherapist profile not found' });
    }

    console.log('Found physio profile:', physio._id);
    const appointments = await Appointment.find({ physiotherapistId: physio._id })
      .populate('userId', 'name email') // Populate patient details
      .sort({ date: 1 }); // Sort by date ascending

    console.log(`Found ${appointments.length} appointments`);
    res.json(appointments);
  } catch (error) {
    console.error('Error in getPhysioAppointments:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get physiotherapist schedule
// @route   GET /api/physio/schedule
// @access  Protected (Physio only)
const getSchedule = async (req, res) => {
  try {
    const physio = await Physiotherapist.findOne({ userId: req.user._id });
    if (physio) {
      res.json(physio.schedule || []);
    } else {
      res.status(404).json({ message: 'Physiotherapist profile not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update physiotherapist schedule
// @route   PUT /api/physio/schedule
// @access  Protected (Physio only)
const updateSchedule = async (req, res) => {
  try {
    const physio = await Physiotherapist.findOne({ userId: req.user._id });
    if (physio) {
      physio.schedule = req.body.schedule;
      const updatedPhysio = await physio.save();
      res.json(updatedPhysio.schedule);
    } else {
      res.status(404).json({ message: 'Physiotherapist profile not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get current physiotherapist profile
// @route   GET /api/physio/profile
// @access  Protected (Physio only)
const getPhysioProfile = async (req, res) => {
  try {
    console.log(`[getPhysioProfile] Fetching profile for user: ${req.user._id}`);
    
    const user = await User.findById(req.user._id);
    const physio = await Physiotherapist.findOne({ userId: req.user._id });

    if (!user) {
      console.log('[getPhysioProfile] User not found');
      return res.status(404).json({ message: 'User not found' });
    }

    console.log('[getPhysioProfile] User found:', {
        name: user.name,
        experience: user.experience,
        qualification: user.qualification,
        specialization: user.specialization
    });

    if (!physio) {
        console.log('[getPhysioProfile] Physio profile not found (might be inconsistent state)');
    } else {
        console.log('[getPhysioProfile] Physio found:', {
            specialization: physio.specialization
        });
    }

    const responseData = {
      // User fields
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      profilePicture: user.profilePicture, 
      
      // Physio fields (Stored in User model)
      experience: user.experience || '',
      qualification: user.qualification || '',
      registrationNumber: user.registrationNumber || '',
      cnic: user.cnic || '',
      address: user.address || '',
      degreeCertificate: user.degreeCertificate || null,
      licenseCertificate: user.licenseCertificate || null,
      
      // Physio fields (Prioritize Physio model, fallback to User model)
      specialization: (physio && physio.specialization) ? physio.specialization : (user.specialization || ''),
      googleMeetLink: physio ? physio.googleMeetLink : '',
      
      isVerified: user.status === 'approved'
    };

    console.log('[getPhysioProfile] Sending response:', responseData);
    res.json(responseData);
  } catch (error) {
    console.error('[getPhysioProfile] Error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update physiotherapist profile
// @route   PUT /api/physio/profile
// @access  Protected (Physio only)
const updatePhysioProfile = async (req, res) => {
  try {
    const { 
      name, phone, address, city,
      specialization, experience, qualification, registrationNumber, cnic,
      googleMeetLink
    } = req.body;

    // 1. Update User model (Most physio details are here)
    const user = await User.findById(req.user._id);
    if (user) {
      user.name = name || user.name;
      user.phone = phone || user.phone;
      user.address = address || user.address;
      user.city = city || user.city;
      if (experience) user.experience = experience;
      if (qualification) user.qualification = qualification;
      if (registrationNumber) user.registrationNumber = registrationNumber;
      if (cnic) user.cnic = cnic;
      await user.save();
    }

    // 2. Update Physiotherapist model (Specialization and Meet link are here)
    const physio = await Physiotherapist.findOne({ userId: req.user._id });
    if (physio) {
      physio.specialization = specialization || physio.specialization;
      physio.city = city || physio.city;
      if (googleMeetLink !== undefined) physio.googleMeetLink = googleMeetLink;
      await physio.save();
    }

    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all unique patients for the logged-in physiotherapist
// @route   GET /api/physio/patients
// @access  Protected (Physio only)
const getPhysioPatients = async (req, res) => {
  try {
    const physio = await Physiotherapist.findOne({ userId: req.user._id });
    if (!physio) {
      return res.status(404).json({ message: 'Physiotherapist profile not found' });
    }

    // Find all appointments for this physio and get unique userIds
    const patientIds = await Appointment.distinct('userId', { physiotherapistId: physio._id });

    // Fetch user details for these patients
    const patients = await User.find({ _id: { $in: patientIds } })
      .select('name email phone age height weight status isActive')
      .lean();

    // Optionally, add some stats for each patient (like last appointment)
    const patientsWithStats = await Promise.all(patients.map(async (patient) => {
      const lastAppointment = await Appointment.findOne({ 
        physiotherapistId: physio._id, 
        userId: patient._id 
      }).sort({ date: -1 });

      const totalAppointments = await Appointment.countDocuments({
        physiotherapistId: physio._id,
        userId: patient._id
      });

      // Mock some data for the UI if needed (score, status, initials)
      const initials = patient.name.split(' ').map(n => n[0]).join('').toUpperCase();
      
      return {
        ...patient,
        initials,
        lastActive: lastAppointment ? lastAppointment.date : null,
        totalAppointments,
        // Default values for UI if not present in DB
        score: 75, // Placeholder
        status: 'Good', // Placeholder
        alerts: 0, // Placeholder
        color: 'blue' // Placeholder
      };
    }));

    res.json(patientsWithStats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get earnings stats for the logged-in physiotherapist
// @route   GET /api/physio/earnings
// @access  Protected (Physio only)
const getPhysioEarnings = async (req, res) => {
  try {
    const physio = await Physiotherapist.findOne({ userId: req.user._id });
    if (!physio) {
      return res.status(404).json({ message: 'Physiotherapist profile not found' });
    }

    const appointments = await Appointment.find({ 
      physiotherapistId: physio._id,
      paymentStatus: 'paid' 
    })
    .populate('userId', 'name')
    .sort({ date: -1 });

    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
    const oneYearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());

    const calculateStats = (filteredAppts) => {
      const total = filteredAppts.reduce((sum, appt) => sum + (appt.amount || 0), 0);
      const sessions = filteredAppts.length;
      const rate = sessions > 0 ? Math.round(total / sessions) : 0;
      return { total, sessions, rate };
    };

    const stats = {
      week: calculateStats(appointments.filter(a => new Date(a.date) >= oneWeekAgo)),
      month: calculateStats(appointments.filter(a => new Date(a.date) >= oneMonthAgo)),
      year: calculateStats(appointments.filter(a => new Date(a.date) >= oneYearAgo)),
    };

    const transactions = appointments.map(appt => ({
      id: appt._id,
      patient: appt.userId ? appt.userId.name : 'Unknown Patient',
      date: new Date(appt.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      time: new Date(appt.date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
      type: appt.type || 'Session',
      amount: appt.amount || 0,
      status: appt.status === 'completed' ? 'completed' : 'pending'
    }));

    res.json({ stats, transactions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllPhysios,
  getPhysioById,
  getPhysioProfile,
  updatePhysioProfile,
  updateAvailability,
  getPatientDetails,
  getPhysioAppointments,
  getSchedule,
  updateSchedule,
  getPhysioPatients,
  getPhysioEarnings,
  getAvailableCities
};
