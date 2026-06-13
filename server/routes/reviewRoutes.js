const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { addReview, getProductReviews } = require('../controllers/reviewController');

router.post('/:productId', protect, addReview);
router.get('/:productId', getProductReviews);

module.exports = router;
