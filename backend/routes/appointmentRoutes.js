const express = require('express');
const router = express.Router();
const {
  createAppointment,
  cancelAppointment,
  getAdminCancellations,
  checkRefundEligibility,
  getMyAppointments,
  rescheduleAppointment,
  markAppointmentCompleted,
  reportNoShow,
  joinAppointment
} = require('../controllers/appointmentController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/join/:id', joinAppointment);
router.post('/create', protect, createAppointment);
router.get('/my-appointments', protect, getMyAppointments);
router.post('/:id/cancel', protect, cancelAppointment);
router.put('/:id/reschedule', protect, rescheduleAppointment);
router.patch('/:id/complete', protect, markAppointmentCompleted);
router.get('/:id/check-refund', protect, checkRefundEligibility);
router.post('/:id/report-no-show', protect, reportNoShow);
router.get('/admin/cancellations', protect, admin, getAdminCancellations);

module.exports = router;