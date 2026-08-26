const express = require('express');
const router = express.Router();
const {
  getAllPhysios,
  getPhysioById,
  updateAvailability,
  getPatientDetails,
  getPhysioAppointments,
  getSchedule,
  updateSchedule,
  getPhysioProfile,
  updatePhysioProfile,
  getPhysioPatients,
  getPhysioEarnings,
  getAvailableCities
} = require('../controllers/physioController');
const { protect } = require('../middleware/authMiddleware');

router.get('/all', protect, getAllPhysios);
router.get('/cities', protect, getAvailableCities);
router.get('/profile', protect, getPhysioProfile);
router.put('/profile', protect, updatePhysioProfile);
router.get('/appointments', protect, getPhysioAppointments);
router.get('/earnings', protect, getPhysioEarnings);
router.get('/patients', protect, getPhysioPatients);
router.get('/schedule', protect, getSchedule);
router.put('/schedule', protect, updateSchedule);
router.get('/patients/:patientId', protect, getPatientDetails);
router.get('/:id', protect, getPhysioById);
router.put('/availability', protect, updateAvailability);

module.exports = router;
