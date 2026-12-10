const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { computePlanDates } = require('../utils/planDates');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../utils/sendVerificationEmail');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const formatAuthResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  plan: user.plan || 'Free',
  billingCycle: user.billingCycle || 'monthly',
  planStartDate: user.planStartDate || null,
  planEndDate: user.planEndDate || null,
  token: generateToken(user._id),
});

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

/**
 * Register a new user account.
 * POST /api/auth/register
 */
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    if (!PASSWORD_REGEX.test(password)) {
      return res.status(400).json({
        message:
          'Password must be at least 8 characters and include uppercase, lowercase, number, and special character',
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ message: 'User already exists with this email' });
    }

    const verificationToken = crypto.randomBytes(32).toString('hex');
    const user = await User.create({
      name,
      email,
      password,
      isVerified: false,
      verificationToken,
    });

    const clientBaseUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const verifyUrl = `${clientBaseUrl}/verify-email/${verificationToken}`;
    const emailResult = await sendVerificationEmail({
      to: user.email,
      name: user.name,
      verifyUrl,
    });

    return res.status(201).json({
      requiresVerification: true,
      emailSent: emailResult.sent,
      message: 'Account created! Please check your email for verification.',
      ...(emailResult.sent ? {} : { demoVerifyUrl: `/verify-email/${verificationToken}` }),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Verify a user's email address using the token sent via email.
 * GET /api/auth/verify-email/:token
 */
const verifyEmail = async (req, res, next) => {
  try {
    const user = await User.findOne({ verificationToken: req.params.token });
    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired verification link.' });
    }

    user.isVerified = true;
    user.verificationToken = null;
    await user.save();

    return res.json({ message: 'Email verified successfully! You can now sign in.' });
  } catch (error) {
    next(error);
  }
};

/**
 * Authenticate user and return JWT.
 * POST /api/auth/login
 */
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (user.isVerified === false) {
      return res.status(403).json({
        message: 'Please verify your email address before signing in.',
      });
    }

    return res.json(formatAuthResponse(user));
  } catch (error) {
    next(error);
  }
};

/**
 * Get current logged-in user profile.
 * GET /api/auth/me
 */
const getMe = async (req, res) => {
  return res.json(req.user);
};

/**
 * Update current user's SaaS subscription plan.
 * PUT /api/auth/plan
 */
const updatePlan = async (req, res, next) => {
  try {
    const { plan, billingCycle } = req.body;
    const allowedPlans = ['Free', 'Standard', 'Pro'];
    const allowedCycles = ['monthly', 'annual'];

    if (!allowedPlans.includes(plan)) {
      return res.status(400).json({ message: 'Invalid plan selected' });
    }

    const cycle = billingCycle && allowedCycles.includes(billingCycle) ? billingCycle : 'monthly';
    const { planStartDate, planEndDate } = computePlanDates(plan, cycle);

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { plan, billingCycle: cycle, planStartDate, planEndDate },
      { new: true }
    ).select('-password');

    return res.json(user);
  } catch (error) {
    next(error);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (user) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      user.resetPasswordToken = crypto.createHash('sha256').update(rawToken).digest('hex');
      user.resetPasswordExpire = new Date(Date.now() + 15 * 60 * 1000);
      await user.save({ validateBeforeSave: false });

      const clientBaseUrl = process.env.CLIENT_URL || 'http://localhost:5173';
      const resetUrl = `${clientBaseUrl}/reset-password/${rawToken}`;
      await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        resetUrl,
      });
    }

    return res.json({
      message: 'If an account exists for that email, a password reset link has been sent.',
    });
  } catch (error) {
    next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { password } = req.body;
    if (!password || !PASSWORD_REGEX.test(password)) {
      return res.status(400).json({
        message:
          'Password must be at least 8 characters and include uppercase, lowercase, number, and special character',
      });
    }

    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired password reset link.' });
    }

    user.password = password;
    user.resetPasswordToken = null;
    user.resetPasswordExpire = null;
    await user.save();

    return res.json({ message: 'Password reset successful! You can now sign in.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  verifyEmail,
  loginUser,
  getMe,
  updatePlan,
  forgotPassword,
  resetPassword,
};
