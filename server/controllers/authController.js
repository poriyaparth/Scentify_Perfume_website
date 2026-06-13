const { validationResult, body } = require('express-validator');
const User = require('../models/User');
const crypto = require('crypto');
const { sendEmail, passwordResetEmail, welcomeEmail } = require('../utils/email');

const buildAuthResponse = (user) => ({
    success: true,
    token: user.generateToken(),
    user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
    },
});

const verifyGoogleCredential = async (credential) => {
    const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
    if (!googleClientId) {
        const error = new Error('Google sign in is not configured on the server');
        error.statusCode = 500;
        throw error;
    }

    const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
    if (!response.ok) {
        const error = new Error('Google token verification failed');
        error.statusCode = 401;
        throw error;
    }

    const payload = await response.json();
    if (payload.aud !== googleClientId) {
        const error = new Error('Google client ID does not match');
        error.statusCode = 401;
        throw error;
    }

    if (!['accounts.google.com', 'https://accounts.google.com'].includes(payload.iss)) {
        const error = new Error('Google token issuer is invalid');
        error.statusCode = 401;
        throw error;
    }

    if (payload.email_verified !== 'true' || !payload.email) {
        const error = new Error('Google account email is not verified');
        error.statusCode = 401;
        throw error;
    }

    return payload;
};

// Validation rules
const registerValidation = [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

const loginValidation = [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
];

// @desc    Register user
// @route   POST /api/auth/register
const register = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        const { name, email, password } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'Email already registered' });
        }

        const user = await User.create({ name, email, password });

        // Send Welcome Email asynchronously
        sendEmail({
            to: user.email,
            subject: 'Scentify - Welcome to the Club!',
            html: welcomeEmail(user),
        }).catch(() => {});

        res.status(201).json(buildAuthResponse(user));
    } catch (error) {
        next(error);
    }
};

// @desc    Login user
// @route   POST /api/auth/login
const login = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        const { email, password } = req.body;

        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        if (user.isBlocked) {
            return res.status(403).json({ success: false, message: 'Your account has been blocked' });
        }

        if (!user.password) {
            return res.status(401).json({ success: false, message: 'This account uses Google sign in' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        res.json(buildAuthResponse(user));
    } catch (error) {
        next(error);
    }
};

// @desc    Google sign in / sign up
// @route   POST /api/auth/google
const googleAuth = async (req, res, next) => {
    try {
        const { credential } = req.body;
        if (!credential) {
            return res.status(400).json({ success: false, message: 'Google credential is required' });
        }

        const profile = await verifyGoogleCredential(credential);
        const email = profile.email.toLowerCase();
        let user = await User.findOne({ email }).select('+password');

        if (user?.isBlocked) {
            return res.status(403).json({ success: false, message: 'Your account has been blocked' });
        }

        if (user) {
            user.googleId = profile.sub;
            user.name = user.name || profile.name || email.split('@')[0];
            user.avatar = user.avatar || profile.picture || '';
            await user.save({ validateBeforeSave: false });
        } else {
            user = await User.create({
                name: profile.name || email.split('@')[0],
                email,
                googleId: profile.sub,
                avatar: profile.picture || '',
            });

            sendEmail({
                to: user.email,
                subject: 'Scentify - Welcome to the Club!',
                html: welcomeEmail(user),
            }).catch(() => {});
        }

        res.json(buildAuthResponse(user));
    } catch (error) {
        next(error);
    }
};

// @desc    Get current user
// @route   GET /api/auth/me
const getMe = async (req, res) => {
    res.json({
        success: true,
        user: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email,
            role: req.user.role,
            phone: req.user.phone,
            address: req.user.address,
            avatar: req.user.avatar,
        },
    });
};

// @desc    Update profile
// @route   PUT /api/auth/profile
const updateProfile = async (req, res, next) => {
    try {
        const { name, phone, address, avatar } = req.body;
        const user = await User.findByIdAndUpdate(
            req.user._id,
            { name, phone, address, avatar },
            { new: true, runValidators: true }
        );

        res.json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                phone: user.phone,
                address: user.address,
                avatar: user.avatar,
            },
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Forgot password
// @route   POST /api/auth/forgotpassword
const forgotPassword = async (req, res, next) => {
    try {
        const user = await User.findOne({ email: req.body.email });
        if (!user) {
            // Send back success anyway to prevent email enumeration
            return res.json({ success: true, message: 'If the email exists, a reset link will be sent.' });
        }

        const resetToken = user.createPasswordResetToken();
        await user.save({ validateBeforeSave: false });

        // Create reset url with the raw token, since we expect the Client URL from env
        const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

        const emailSent = await sendEmail({
            to: user.email,
            subject: 'Scentify - Password Reset Request',
            html: passwordResetEmail(resetUrl, user),
        });

        if (!emailSent) {
            user.resetPasswordToken = undefined;
            user.resetPasswordExpire = undefined;
            await user.save({ validateBeforeSave: false });
            return res.status(500).json({ success: false, message: 'Email could not be sent' });
        }

        res.json({ success: true, message: 'If the email exists, a reset link will be sent.' });
    } catch (error) {
        next(error);
    }
};

// @desc    Reset password
// @route   PUT /api/auth/resetpassword/:resettoken
const resetPassword = async (req, res, next) => {
    try {
        // Hash token from URL
        const resetPasswordToken = crypto
            .createHash('sha256')
            .update(req.params.resettoken)
            .digest('hex');

        // Find user by hashed token & check expiration
        const user = await User.findOne({
            resetPasswordToken,
            resetPasswordExpire: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({ success: false, message: 'Invalid or expired token' });
        }

        // Set new password
        user.password = req.body.password;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save();

        res.json({ success: true, message: 'Password has been reset successfully. Please log in.' });
    } catch (error) {
        next(error);
    }
};

module.exports = { register, login, googleAuth, getMe, updateProfile, forgotPassword, resetPassword, registerValidation, loginValidation };
