const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/auth');
const { getStats, getUsers, setFeatured, toggleBlockUser } = require('../controllers/adminController');

router.get('/stats', protect, admin, getStats);
router.get('/users', protect, admin, getUsers);
router.put('/featured/:productId', protect, admin, setFeatured);
router.put('/toggle-block/:userId', protect, admin, toggleBlockUser);

module.exports = router;
