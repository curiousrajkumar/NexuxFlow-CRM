const mongoose = require('mongoose');
const Lead = require('../models/Lead');

const VALID_SERVICES = new Set([
  'Web Development',
  'E-Commerce',
  'Mobile App Development',
  'UI/UX Design',
  'Cloud & DevOps',
  'Digital Marketing',
  'SEO',
  'Social Media',
  'CRM / Software',
  'IT Consulting',
  'Others',
]);
const VALID_SOURCES = new Set(['Website', 'Social Media', 'Referral', 'Cold Call']);
const VALID_STATUSES = new Set(['New', 'Contacted', 'Qualified', 'Converted', 'Lost']);

const buildLeadFilter = (userId, query) => {
  const filter = { createdBy: userId };

  if (query.status && query.status !== 'All') {
    filter.status = query.status;
  }
  if (query.source && query.source !== 'All') {
    filter.source = query.source;
  }
  if (query.service && query.service !== 'All') {
    filter.service = query.service;
  }
  if (query.search && query.search.trim()) {
    const regex = new RegExp(query.search.trim(), 'i');
    filter.$or = [
      { name: regex },
      { email: regex },
      { phone: regex },
      { company: regex },
    ];
  }

  return filter;
};

/**
 * Get all leads for the logged-in user with optional search & filters.
 * GET /api/leads
 */
const getLeads = async (req, res, next) => {
  try {
    const filter = buildLeadFilter(req.user._id, req.query);
    const leads = await Lead.find(filter).sort({ createdAt: -1 });
    return res.json(leads);
  } catch (error) {
    next(error);
  }
};

/**
 * Get summary analytics for the dashboard.
 * GET /api/leads/stats
 */
const getLeadStats = async (req, res, next) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const [totalLeads, convertedLeads, pendingFollowUps, statusCounts, sourceCounts] =
      await Promise.all([
        Lead.countDocuments({ createdBy: userId }),
        Lead.countDocuments({ createdBy: userId, status: 'Converted' }),
        Lead.countDocuments({
          createdBy: userId,
          status: { $nin: ['Converted', 'Lost'] },
          nextFollowUpDate: { $ne: null, $lte: todayEnd },
        }),
        Lead.aggregate([
          { $match: { createdBy: userId } },
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ]),
        Lead.aggregate([
          { $match: { createdBy: userId } },
          { $group: { _id: '$source', count: { $sum: 1 } } },
        ]),
      ]);

    const conversionRate =
      totalLeads > 0 ? Number(((convertedLeads / totalLeads) * 100).toFixed(1)) : 0;

    return res.json({
      totalLeads,
      convertedLeads,
      pendingFollowUps,
      conversionRate,
      byStatus: statusCounts.map((item) => ({ status: item._id, count: item.count })),
      bySource: sourceCounts.map((item) => ({ source: item._id, count: item.count })),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get a single lead by ID.
 * GET /api/leads/:id
 */
const getLeadById = async (req, res, next) => {
  try {
    const lead = await Lead.findOne({ _id: req.params.id, createdBy: req.user._id });
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }
    return res.json(lead);
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new lead.
 * POST /api/leads
 */
const createLead = async (req, res, next) => {
  try {
    const {
      name,
      email,
      phone,
      company,
      service,
      customService,
      source,
      status,
      nextFollowUpDate,
      note,
    } = req.body;
    if (!name || !email || !phone) {
      return res.status(400).json({ message: 'Name, email, and phone are required' });
    }

    const notes = note && note.trim()
      ? [{ text: note.trim(), createdBy: req.user._id }]
      : [];

    const lead = await Lead.create({
      name,
      email,
      phone,
      company,
      service,
      customService: service === 'Others' ? (customService || '').trim() : '',
      source,
      status,
      nextFollowUpDate: nextFollowUpDate || null,
      notes,
      createdBy: req.user._id,
    });

    return res.status(201).json(lead);
  } catch (error) {
    next(error);
  }
};

/**
 * Update an existing lead.
 * PUT /api/leads/:id
 */
const updateLead = async (req, res, next) => {
  try {
    const allowedFields = [
      'name',
      'email',
      'phone',
      'company',
      'service',
      'customService',
      'source',
      'status',
      'nextFollowUpDate',
    ];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }
    if (updates.service && updates.service !== 'Others') {
      updates.customService = '';
    }

    const lead = await Lead.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.user._id },
      updates,
      { new: true, runValidators: true }
    );

    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }
    return res.json(lead);
  } catch (error) {
    next(error);
  }
};

/**
 * Add a follow-up note to a lead.
 * POST /api/leads/:id/notes
 */
const addLeadNote = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Note text is required' });
    }

    const lead = await Lead.findOne({ _id: req.params.id, createdBy: req.user._id });
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    lead.notes.unshift({ text: text.trim(), createdBy: req.user._id });
    await lead.save();

    return res.status(201).json(lead);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a lead.
 * DELETE /api/leads/:id
 */
const deleteLead = async (req, res, next) => {
  try {
    const lead = await Lead.findOneAndDelete({ _id: req.params.id, createdBy: req.user._id });
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }
    return res.json({ message: 'Lead deleted successfully' });
  } catch (error) {
    next(error);
  }
};

/**
 * Bulk import leads from parsed CSV rows.
 * POST /api/leads/import
 */
const importLeads = async (req, res, next) => {
  try {
    const { leads } = req.body;
    if (!Array.isArray(leads) || leads.length === 0) {
      return res.status(400).json({ message: 'No leads provided for import' });
    }

    const docs = [];
    let skipped = 0;

    for (const row of leads) {
      const name = String(row.name || '').trim();
      const email = String(row.email || '').trim().toLowerCase();
      const phone = String(row.phone || '').trim();

      if (!name || !email || !phone) {
        skipped += 1;
        continue;
      }

      const rawService = String(row.service || '').trim();
      let service = 'Web Development';
      let customService = '';

      if (VALID_SERVICES.has(rawService)) {
        service = rawService;
      } else if (rawService.startsWith('Others:')) {
        service = 'Others';
        customService = rawService.replace(/^Others:\s*/, '').trim();
      } else if (rawService) {
        service = 'Others';
        customService = rawService;
      }

      const parsedDate = row.nextFollowUpDate ? new Date(row.nextFollowUpDate) : null;

      docs.push({
        name,
        email,
        phone,
        company: String(row.company || '').trim(),
        service,
        customService,
        source: VALID_SOURCES.has(row.source) ? row.source : 'Website',
        status: VALID_STATUSES.has(row.status) ? row.status : 'New',
        nextFollowUpDate: parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : null,
        notes: [],
        createdBy: req.user._id,
      });
    }

    const created = docs.length ? await Lead.insertMany(docs) : [];
    return res.status(201).json({ imported: created.length, skipped });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getLeads,
  getLeadStats,
  getLeadById,
  createLead,
  updateLead,
  addLeadNote,
  deleteLead,
  importLeads,
};
