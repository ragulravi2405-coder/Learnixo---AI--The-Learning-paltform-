const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  planId: { type: String, required: true }, // e.g., 'monthly_1999'
  razorpayOrderId: { type: String, required: true },
  status: { type: String, enum: ['active', 'inactive', 'cancelled'], default: 'inactive' },
  startDate: { type: Date },
  endDate: { type: Date },
});

module.exports = mongoose.model('Subscription', subscriptionSchema);
