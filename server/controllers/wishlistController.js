const Wishlist = require('../models/Wishlist');

// @desc    Get user wishlist
// @route   GET /api/wishlist
const getWishlist = async (req, res, next) => {
    try {
        let wishlist = await Wishlist.findOne({ user: req.user._id }).populate(
            'products',
            'name brand price discountPrice images ratings numReviews stock'
        );
        if (!wishlist) {
            wishlist = { products: [] };
        }
        res.json({ success: true, wishlist });
    } catch (error) {
        next(error);
    }
};

// @desc    Add product to wishlist
// @route   POST /api/wishlist
const addToWishlist = async (req, res, next) => {
    try {
        const { productId } = req.body;
        let wishlist = await Wishlist.findOne({ user: req.user._id });

        if (!wishlist) {
            wishlist = await Wishlist.create({ user: req.user._id, products: [productId] });
        } else {
            if (wishlist.products.includes(productId)) {
                return res.status(400).json({ success: false, message: 'Product already in wishlist' });
            }
            wishlist.products.push(productId);
            await wishlist.save();
        }

        await wishlist.populate(
            'products',
            'name brand price discountPrice images ratings numReviews stock'
        );
        res.json({ success: true, wishlist });
    } catch (error) {
        next(error);
    }
};

// @desc    Remove product from wishlist
// @route   DELETE /api/wishlist/:productId
const removeFromWishlist = async (req, res, next) => {
    try {
        const wishlist = await Wishlist.findOne({ user: req.user._id });
        if (!wishlist) {
            return res.status(404).json({ success: false, message: 'Wishlist not found' });
        }

        wishlist.products = wishlist.products.filter(
            (p) => p.toString() !== req.params.productId
        );
        await wishlist.save();
        await wishlist.populate(
            'products',
            'name brand price discountPrice images ratings numReviews stock'
        );

        res.json({ success: true, wishlist });
    } catch (error) {
        next(error);
    }
};

module.exports = { getWishlist, addToWishlist, removeFromWishlist };
