const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/auth');
const { validateCoupon, createCoupon, getCoupons, updateCoupon, deleteCoupon } = require('../controllers/couponController');

router.post('/validate', protect, validateCoupon);
router.post('/', protect, admin, createCoupon);
router.get('/', protect, admin, getCoupons);
router.put('/:id', protect, admin, updateCoupon);
router.delete('/:id', protect, admin, deleteCoupon);

module.exports = router;
