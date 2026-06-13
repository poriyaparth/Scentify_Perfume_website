const nodemailer = require('nodemailer');

const sendEmail = async ({ to, subject, html }) => {
    try {
        if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
            console.log('\n========================================================');
            console.log('📬 MOCK EMAIL (No SMTP credentials found in .env)');
            console.log(`To: ${to}`);
            console.log(`Subject: ${subject}`);
            console.log('--- Content ---');
            console.log(html);
            console.log('========================================================\n');
            return true;
        }

        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: process.env.SMTP_PORT,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });

        await transporter.sendMail({
            from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
            to,
            subject,
            html,
        });

        return true;
    } catch (error) {
        console.error('Email send error:', error.message);
        return false;
    }
};

const orderConfirmationEmail = (order, user) => {
    const itemsList = order.orderItems
        .map((item) => `<li>${item.name} x${item.quantity} — ₹${item.price}</li>`)
        .join('');

    return `
    <div style="font-family: 'Segoe UI', sans-serif; max-width: 600px; margin: auto; background: #1a1a2e; color: #eee; border-radius: 12px; overflow: hidden;">
      <div style="background: linear-gradient(135deg, #c9a96e, #8b6914); padding: 30px; text-align: center;">
        <h1 style="margin: 0; color: #1a1a2e; font-size: 28px;">Scentify</h1>
        <p style="margin: 5px 0 0; color: #1a1a2e;">Order Confirmation</p>
      </div>
      <div style="padding: 30px;">
        <p>Hello <strong>${user.name}</strong>,</p>
        <p>Thank you for your order! Here are your details:</p>
        <p><strong>Order ID:</strong> ${order._id}</p>
        <ul style="padding-left: 20px;">${itemsList}</ul>
        <hr style="border-color: #333;">
        <p><strong>Total:</strong> ₹${order.totalPrice}</p>
        <p><strong>Status:</strong> ${order.status}</p>
        <p style="margin-top: 20px; color: #c9a96e;">We'll notify you when your order ships.</p>
      </div>
    </div>
  `;
};

const passwordResetEmail = (resetUrl, user) => {
    return `
    <div style="font-family: 'Segoe UI', sans-serif; max-width: 600px; margin: auto; background: #1a1a2e; color: #eee; border-radius: 12px; overflow: hidden;">
      <div style="background: linear-gradient(135deg, #c9a96e, #8b6914); padding: 30px; text-align: center;">
        <h1 style="margin: 0; color: #1a1a2e; font-size: 28px;">Scentify</h1>
        <p style="margin: 5px 0 0; color: #1a1a2e;">Password Reset Request</p>
      </div>
      <div style="padding: 30px;">
        <p>Hello <strong>${user.name}</strong>,</p>
        <p>We received a request to reset your Scentify account password.</p>
        <p>Click the button below to reset it. This link is valid for 15 minutes.</p>
        <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" style="background-color: #c9a96e; color: #1a1a2e; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">Reset Password</a>
        </div>
        <p>If you prefer, you can copy and paste this link into your browser:</p>
        <p style="font-size: 12px; word-break: break-all; color: #a0a0a0;">${resetUrl}</p>
        <hr style="border-color: #333; margin: 20px 0;">
        <p style="font-size: 14px; color: #c9a96e;">If you did not request a password reset, you can safely ignore this email.</p>
      </div>
    </div>
  `;
};

const welcomeEmail = (user) => {
    return `
    <div style="font-family: 'Segoe UI', sans-serif; max-width: 600px; margin: auto; background: #1a1a2e; color: #eee; border-radius: 12px; overflow: hidden;">
      <div style="background: linear-gradient(135deg, #c9a96e, #8b6914); padding: 30px; text-align: center;">
        <h1 style="margin: 0; color: #1a1a2e; font-size: 28px;">Scentify</h1>
        <p style="margin: 5px 0 0; color: #1a1a2e;">Welcome to the Club!</p>
      </div>
      <div style="padding: 30px;">
        <p>Hello <strong>${user.name}</strong>,</p>
        <p>Your Scentify account has been successfully created and we are thrilled to have you here.</p>
        <p>Uncover our luxurious collection of exclusive fragrances and immerse yourself in a world of elegance. Get started easily below!</p>
        <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}" style="background-color: #c9a96e; color: #1a1a2e; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">Explore Perfumes</a>
        </div>
        <hr style="border-color: #333; margin: 20px 0;">
        <p style="font-size: 14px; color: #c9a96e;">If you have any questions, reply to this email to get in touch with our support team.</p>
      </div>
    </div>
  `;
};

module.exports = { sendEmail, orderConfirmationEmail, passwordResetEmail, welcomeEmail };
