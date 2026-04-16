const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authenticateAdmin = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/profile', authenticateAdmin, adminController.getProfile);
router.put('/profile', authenticateAdmin, upload.single('photo'), adminController.updateProfile);
router.get('/stats', authenticateAdmin, adminController.getStats);

module.exports = router;
