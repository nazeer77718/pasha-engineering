const pool = require('../config/db');
const fs = require('fs');
const path = require('path');

// UPLOAD image
const uploadImage = async (req, res) => {
  const { categoryId } = req.body;

  if (!categoryId || isNaN(categoryId)) {
    // Clean up uploaded file if validation fails
    if (req.file) {
      fs.unlinkSync(path.join(__dirname, '../uploads/', req.file.filename));
    }
    return res.status(400).json({ error: 'Valid category ID is required' });
  }

  if (!req.file) {
    return res.status(400).json({ error: 'Image file is required' });
  }

  try {
    const connection = await pool.getConnection();

    // Check if category exists
    const [categories] = await connection.execute(
      'SELECT id FROM categories WHERE id = ?',
      [categoryId]
    );

    if (categories.length === 0) {
      connection.release();
      fs.unlinkSync(path.join(__dirname, '../uploads/', req.file.filename));
      return res.status(404).json({ error: 'Category not found' });
    }

    // Insert image record
    const imageUrl = `/uploads/${req.file.filename}`;
    const [result] = await connection.execute(
      'INSERT INTO images (image_url, category_id) VALUES (?, ?)',
      [imageUrl, categoryId]
    );

    connection.release();

    res.status(201).json({
      id: result.insertId,
      image_url: imageUrl,
      category_id: parseInt(categoryId),
      uploaded_at: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error uploading image:', error);
    // Clean up uploaded file on error
    if (req.file) {
      fs.unlinkSync(path.join(__dirname, '../uploads/', req.file.filename));
    }
    res.status(500).json({ error: 'Failed to upload image' });
  }
};

// GET images by category
const getImagesByCategory = async (req, res) => {
  const { categoryId } = req.params;

  if (!categoryId || isNaN(categoryId)) {
    return res.status(400).json({ error: 'Invalid category ID' });
  }

  try {
    const connection = await pool.getConnection();
    const [images] = await connection.execute(
      'SELECT id, image_url, category_id, uploaded_at FROM images WHERE category_id = ? ORDER BY uploaded_at DESC',
      [categoryId]
    );
    connection.release();

    res.json(images);
  } catch (error) {
    console.error('Error fetching images:', error);
    res.status(500).json({ error: 'Failed to fetch images' });
  }
};

// DELETE image
const deleteImage = async (req, res) => {
  const { id } = req.params;

  if (!id || isNaN(id)) {
    return res.status(400).json({ error: 'Invalid image ID' });
  }

  try {
    const connection = await pool.getConnection();

    // Get image URL before deletion
    const [images] = await connection.execute(
      'SELECT image_url FROM images WHERE id = ?',
      [id]
    );

    if (images.length === 0) {
      connection.release();
      return res.status(404).json({ error: 'Image not found' });
    }

    // Delete image record
    const [result] = await connection.execute(
      'DELETE FROM images WHERE id = ?',
      [id]
    );

    connection.release();

    // Delete image file from disk
    const imagePath = path.join(__dirname, '../', images[0].image_url);
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }

    res.json({ message: 'Image deleted successfully', id: parseInt(id) });
  } catch (error) {
    console.error('Error deleting image:', error);
    res.status(500).json({ error: 'Failed to delete image' });
  }
};

module.exports = {
  uploadImage,
  getImagesByCategory,
  deleteImage,
};
