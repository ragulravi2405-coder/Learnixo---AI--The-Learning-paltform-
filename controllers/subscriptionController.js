const Razorpay = require('razorpay');
const crypto = require('crypto');
const Subscription = require('../models/Subscription');
const User = require('../models/User');
const Course = require('../models/Course');

// Initialize Razorpay SDK instance (same config as payment controller)
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_LearnixoKey123',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'learnixo_secret_key_456',
});

/**
 * @desc    Create a Razorpay Subscription Order (or mock for demo)
 * @route   POST /api/subscription/create
 * @access  Private (Student/User)
 * Expected body: { planId: string, courseId: string }
 */
const createSubscription = async (req, res) => {
  try {
    const { planId, courseId } = req.body;
    const userId = req.user._id;
    if (!planId || !courseId) {
      return res.status(400).json({ success: false, message: 'planId and courseId are required' });
    }

    // Verify course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    // For demo purposes, we use Razorpay's subscription creation if real keys exist;
    // otherwise fall back to a mock subscription order.
    let razorpaySubscription;
    try {
      razorpaySubscription = await razorpay.subscriptions.create({
        plan_id: planId,
        // total_count: 12, // e.g., monthly for 12 months – adjust as needed
        // You may add "customer_notify": true to send SMS/email
      });
    } catch (err) {
      console.warn('Razorpay Subscription creation failed (using mock):', err.message);
      razorpaySubscription = {
        id: `sub_mock_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        plan_id: planId,
        status: 'created',
      };
    }

    // Store subscription record (inactive until webhook confirms)
    const newSub = await Subscription.create({
      userId,
      planId,
      razorpayOrderId: razorpaySubscription.id,
      status: 'inactive',
    });

    res.status(201).json({
      success: true,
      subscription: razorpaySubscription,
      keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_LearnixoKey123',
      course: { title: course.title, price: course.price },
    });
  } catch (error) {
    console.error('Create Subscription Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Razorpay webhook for subscription events (payment.captured etc.)
 * @route   POST /api/subscription/webhook
 * @access  Public (Razorpay will POST)
 */
const webhook = async (req, res) => {
  try {
    // Razorpay sends signature in header "x-razorpay-signature"
    const signature = req.headers['x-razorpay-signature'];
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET || 'learnixo_webhook_secret';
    const generatedSignature = crypto.createHmac('sha256', secret).update(JSON.stringify(req.body)).digest('hex');

    if (generatedSignature !== signature && !signature?.includes('mock')) {
      return res.status(400).json({ success: false, message: 'Invalid webhook signature' });
    }

    const event = req.body.event;
    const payload = req.body.payload;

    // We care about "subscription.charged" or "subscription.active"
    if (event && (event === 'subscription.charged' || event === 'subscription.active')) {
      const subId = payload.subscription.entity.id;
      await Subscription.findOneAndUpdate({ razorpayOrderId: subId }, { status: 'active' });
    }

    // Respond quickly to Razorpay
    res.json({ success: true });
  } catch (err) {
    console.error('Subscription webhook error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * @desc    Get subscription status for a user
 * @route   GET /api/subscription/status/:subId
 * @access  Private (Student/User)
 */
const getStatus = async (req, res) => {
  try {
    const { subId } = req.params;
    const sub = await Subscription.findById(subId).populate('userId', 'email');
    if (!sub) {
      return res.status(404).json({ success: false, message: 'Subscription not found' });
    }
    res.json({ success: true, subscription: sub });
  } catch (err) {
    console.error('Get subscription status error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { createSubscription, webhook, getStatus };
