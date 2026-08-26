const express = require('express');
const router = express.Router();
const {
  getUsers,
  getDashboardStats,
  getSensors,
  getPayments,
  getRevenueStats,
  updateUserStatus,
  updateUserRole,
  approvePhysio,
  rejectPhysio,
  deleteUser,
  getPhysiotherapists,
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/users', protect, admin, getUsers);
router.delete('/users/:id', protect, admin, deleteUser);
router.get('/stats', protect, admin, getDashboardStats);
router.get('/sensors', protect, admin, getSensors);
router.get('/payments', protect, admin, getPayments);
router.get('/revenue', protect, admin, getRevenueStats);
router.get('/physios', protect, admin, getPhysiotherapists);
router.patch('/users/:id/status', protect, admin, updateUserStatus);
router.patch('/users/:id/role', protect, admin, updateUserRole);
router.patch('/physio/:id/approve', protect, admin, approvePhysio);
router.patch('/physio/:id/reject', protect, admin, rejectPhysio);

module.exports = router;
