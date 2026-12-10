const express = require('express');
const { getAdminOverview, updateUserAccess } = require('../controllers/adminController');
const { protect, requireSuperAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, requireSuperAdmin);

router.get('/overview', getAdminOverview);
router.put('/users/:id', updateUserAccess);

module.exports = router;
