const User = require('../models/User');

// Submit verification documents for an admin (or prospective admin)
// Expected body: { degree, institution, year, documentUrl }
const submitVerification = async (req, res) => {
  try {
    const userId = req.user._id;
    const { degree, institution, year, documentUrl } = req.body;
    if (!degree || !institution || !year || !documentUrl) {
      return res.status(400).json({ success: false, message: 'All verification fields are required' });
    }
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    // Store verification data and mark as pending
    user.verification = { degree, institution, year, documentUrl };
    user.isVerifiedAdmin = false;
    await user.save();
    return res.json({ success: true, message: 'Verification data submitted. Await admin approval.' });
  } catch (err) {
    console.error('Admin verification submit error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get list of admins pending verification
const getPendingAdmins = async (req, res) => {
  try {
    const pending = await User.find({ role: 'admin', isVerifiedAdmin: false })
      .select('name email verification');
    return res.json({ success: true, count: pending.length, data: pending });
  } catch (err) {
    console.error('Get pending admins error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Approve or reject an admin verification
// Expected body: { approve: true/false }
const verifyAdmin = async (req, res) => {
  try {
    const { adminId } = req.params;
    const { approve } = req.body;
    const admin = await User.findById(adminId);
    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin user not found' });
    }
    if (admin.role !== 'admin') {
      return res.status(400).json({ success: false, message: 'User is not an admin' });
    }
    admin.isVerifiedAdmin = !!approve;
    if (!approve) {
      admin.verification = undefined;
    }
    await admin.save();
    return res.json({ success: true, message: approve ? 'Admin verified' : 'Verification rejected' });
  } catch (err) {
    console.error('Admin verification decision error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { submitVerification, getPendingAdmins, verifyAdmin };
