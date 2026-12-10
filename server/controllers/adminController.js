const User = require('../models/User');
const Lead = require('../models/Lead');
const { computePlanDates } = require('../utils/planDates');

/**
 * Get platform-wide overview and all registered users with their lead counts.
 * GET /api/admin/overview
 */
const getAdminOverview = async (req, res, next) => {
  try {
    const [users, totalLeads, leadCountsByUser] = await Promise.all([
      User.find({ role: { $ne: 'superadmin' } }).select('-password').sort({ createdAt: -1 }).lean(),
      Lead.countDocuments(),
      Lead.aggregate([{ $group: { _id: '$createdBy', count: { $sum: 1 } } }]),
    ]);

    const leadCountMap = new Map(
      leadCountsByUser.map((item) => [String(item._id), item.count])
    );

    const enrichedUsers = users.map((u) => ({
      ...u,
      leadCount: leadCountMap.get(String(u._id)) || 0,
    }));

    const paidUsers = users.filter((u) => u.plan && u.plan !== 'Free').length;

    return res.json({
      stats: {
        totalUsers: users.length,
        paidUsers,
        totalLeads,
      },
      users: enrichedUsers,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update a user's role or subscription plan from the Super Admin panel.
 * PUT /api/admin/users/:id
 */
const updateUserAccess = async (req, res, next) => {
  try {
    const { role, plan } = req.body;
    const updates = {};

    if (role && ['superadmin', 'admin', 'agent', 'client'].includes(role)) {
      updates.role = role;
    }
    if (plan && ['Free', 'Standard', 'Pro'].includes(plan)) {
      const existing = await User.findById(req.params.id).select('billingCycle');
      const cycle = existing?.billingCycle || 'monthly';
      const { planStartDate, planEndDate } = computePlanDates(plan, cycle);
      updates.plan = plan;
      updates.planStartDate = planStartDate;
      updates.planEndDate = planEndDate;
    }

    const updated = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).select('-password');

    if (!updated) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.json(updated);
  } catch (error) {
    next(error);
  }
};

module.exports = { getAdminOverview, updateUserAccess };
