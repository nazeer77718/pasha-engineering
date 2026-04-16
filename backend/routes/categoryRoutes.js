const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const authenticateAdmin = require('../middleware/auth');
const upload = require('../middleware/upload');

// GET all categories (public)
router.get('/', categoryController.getCategories);

// CREATE new category (admin only)
router.post('/', authenticateAdmin, upload.single('image'), categoryController.createCategory);

// UPDATE category (admin only)
router.put('/:id', authenticateAdmin, upload.single('image'), categoryController.updateCategory);

// DELETE category (admin only)
router.delete('/:id', authenticateAdmin, categoryController.deleteCategory);

module.exports = router;
