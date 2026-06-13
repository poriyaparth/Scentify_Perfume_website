const Order = require('../models/Order');
const Product = require('../models/Product');
const { sendEmail, orderConfirmationEmail } = require('../utils/email');

// @desc    Place new order
// @route   POST /api/orders
const createOrder = async (req, res, next) => {
    try {
        const { orderItems, shippingAddress, paymentMethod, couponApplied, discountAmount } = req.body;

        if (!orderItems || orderItems.length === 0) {
            return res.status(400).json({ success: false, message: 'No order items' });
        }

        // Verify stock and calculate prices
        let itemsPrice = 0;
        for (const item of orderItems) {
            const product = await Product.findById(item.product);
            if (!product) {
                return res.status(404).json({ success: false, message: `Product ${item.product} not found` });
            }
            if (product.stock < item.quantity) {
                return res.status(400).json({
                    success: false,
                    message: `${product.name} is out of stock. Available: ${product.stock}`,
                });
            }
            let currentPrice = product.discountPrice || product.price;
            
            if (item.name.includes('(2ml Sample)')) {
                currentPrice = Math.round(currentPrice * 0.08);
            } else if (item.name.includes('(5ml Sample)')) {
                currentPrice = Math.round(currentPrice * 0.15);
            }
            
            item.price = currentPrice;
            itemsPrice += currentPrice * item.quantity;
        }

        const shippingPrice = itemsPrice > 999 ? 0 : 99;
        const discount = discountAmount || 0;
        const totalPrice = itemsPrice + shippingPrice - discount;

        const order = await Order.create({
            user: req.user._id,
            orderItems,
            shippingAddress,
            paymentMethod,
            itemsPrice,
            shippingPrice,
            discountAmount: discount,
            totalPrice,
            couponApplied: couponApplied || '',
        });

        // Reduce stock
        for (const item of orderItems) {
            await Product.findByIdAndUpdate(item.product, {
                $inc: { stock: -item.quantity },
            });
        }

        // Send confirmation email (non-blocking)
        sendEmail({
            to: req.user.email,
            subject: `Scentify — Order Confirmed #${order._id}`,
            html: orderConfirmationEmail(order, req.user),
        }).catch(() => { });

        res.status(201).json({ success: true, order });
    } catch (error) {
        next(error);
    }
};

// @desc    Get user's orders
// @route   GET /api/orders/my-orders
const getMyOrders = async (req, res, next) => {
    try {
        const orders = await Order.find({ user: req.user._id })
            .sort({ createdAt: -1 })
            .populate('user', 'name email phone')
            .populate('orderItems.product', 'name images');
        res.json({ success: true, orders });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders
const getAllOrders = async (req, res, next) => {
    try {
        const orders = await Order.find()
            .sort({ createdAt: -1 })
            .populate('user', 'name email')
            .populate('orderItems.product', 'name');
        res.json({ success: true, orders });
    } catch (error) {
        next(error);
    }
};

// @desc    Update order status (Admin)
// @route   PUT /api/orders/:id/status
const updateOrderStatus = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        order.status = req.body.status;
        if (req.body.status === 'Delivered') {
            order.deliveredAt = Date.now();
        }
        await order.save();

        res.json({ success: true, order });
    } catch (error) {
        next(error);
    }
};

module.exports = { createOrder, getMyOrders, getAllOrders, updateOrderStatus };
