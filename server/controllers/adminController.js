const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');

// @desc    Get admin dashboard stats
// @route   GET /api/admin/stats
const getStats = async (req, res, next) => {
    try {
        const [totalUsers, totalProducts, totalOrders, orders] = await Promise.all([
            User.countDocuments(),
            Product.countDocuments(),
            Order.countDocuments(),
            Order.find(),
        ]);

        const totalRevenue = orders.reduce((sum, o) => sum + o.totalPrice, 0);

        // Monthly revenue (last 6 months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const monthlyRevenue = await Order.aggregate([
            { $match: { createdAt: { $gte: sixMonthsAgo } } },
            {
                $group: {
                    _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
                    revenue: { $sum: '$totalPrice' },
                    count: { $sum: 1 },
                },
            },
            { $sort: { _id: 1 } },
        ]);

        // Order status counts
        const statusCounts = await Order.aggregate([
            { $group: { _id: '$status', count: { $sum: 1 } } },
        ]);

        // Low stock products
        const lowStock = await Product.find({ stock: { $lte: 5 } })
            .select('name stock brand')
            .sort({ stock: 1 })
            .limit(10);

        res.json({
            success: true,
            stats: {
                totalUsers,
                totalProducts,
                totalOrders,
                totalRevenue,
                monthlyRevenue,
                statusCounts,
                lowStock,
            },
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all users (Admin)
// @route   GET /api/admin/users
const getUsers = async (req, res, next) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json({ success: true, users });
    } catch (error) {
        next(error);
    }
};

// @desc    Set featured product (Admin)
// @route   PUT /api/admin/featured/:productId
const setFeatured = async (req, res, next) => {
    try {
        // Unset previous featured
        await Product.updateMany({ isFeatured: true }, { isFeatured: false });
        // Set new featured
        const product = await Product.findByIdAndUpdate(
            req.params.productId,
            { isFeatured: true },
            { new: true }
        );
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        res.json({ success: true, product });
    } catch (error) {
        next(error);
    }
};

// @desc    Toggle block/unblock a user
// @route   PUT /api/admin/toggle-block/:userId
const toggleBlockUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        if (user.role === 'admin') {
            return res.status(400).json({ success: false, message: 'Cannot block an admin' });
        }
        user.isBlocked = !user.isBlocked;
        await user.save({ validateBeforeSave: false });
        res.json({ success: true, user, message: user.isBlocked ? 'User blocked' : 'User unblocked' });
    } catch (error) {
        next(error);
    }
};

module.exports = { getStats, getUsers, setFeatured, toggleBlockUser };
