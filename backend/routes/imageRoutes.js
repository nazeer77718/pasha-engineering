const express = require('express');
const router = express.Router();
const imageController = require('../controllers/imageController');
const authenticateAdmin = require('../middleware/auth');
const upload = require('../middleware/upload');

// UPLOAD image (admin only)
router.post('/upload', authenticateAdmin, upload.single('image'), imageController.uploadImage);

// GET images by category (public)
router.get('/:categoryId', imageController.getImagesByCategory);

// DELETE image (admin only)
router.delete('/:id', authenticateAdmin, imageController.deleteImage);

module.exports = router;
