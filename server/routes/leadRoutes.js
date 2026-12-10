const express = require('express');
const {
  getLeads,
  getLeadStats,
  getLeadById,
  createLead,
  updateLead,
  addLeadNote,
  deleteLead,
  importLeads,
} = require('../controllers/leadController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/stats', getLeadStats);
router.post('/import', importLeads);
router.route('/').get(getLeads).post(createLead);
router.route('/:id').get(getLeadById).put(updateLead).delete(deleteLead);
router.post('/:id/notes', addLeadNote);

module.exports = router;
