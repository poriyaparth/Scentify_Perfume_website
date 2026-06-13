const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');

// @desc    Add review
// @route   POST /api/reviews/:productId
const addReview = async (req, res, next) => {
    try {
        const { rating, comment } = req.body;
        const hasPurchasedProduct = await Order.exists({
            user: req.user._id,
            status: 'Delivered',
            'orderItems.product': req.params.productId,
        });

        if (!hasPurchasedProduct) {
            return res.status(403).json({
                success: false,
                message: 'Only customers who purchased and received this product can review it',
            });
        }

        const existingReview = await Review.findOne({
            user: req.user._id,
            product: req.params.productId,
        });

        if (existingReview) {
            return res.status(400).json({ success: false, message: 'You already reviewed this product' });
        }

        const review = await Review.create({
            user: req.user._id,
            product: req.params.productId,
            rating: Number(rating),
            comment,
        });

        await review.populate('user', 'name avatar');
        await Review.calcAverageRating(req.params.productId);

        const product = await Product.findById(req.params.productId)
            .select('ratings numReviews')
            .lean();

        res.status(201).json({
            success: true,
            review,
            product: {
                ratings: product?.ratings || 0,
                numReviews: product?.numReviews || 0,
            },
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get product reviews
// @route   GET /api/reviews/:productId
const getProductReviews = async (req, res, next) => {
    try {
        const reviews = await Review.find({ product: req.params.productId })
            .populate('user', 'name avatar')
            .sort({ createdAt: -1 });

        res.json({ success: true, reviews });
    } catch (error) {
        next(error);
    }
};

module.exports = { addReview, getProductReviews };
