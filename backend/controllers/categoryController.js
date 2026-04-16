const pool = require('../config/db');
const fs = require('fs');
const path = require('path');

// GET all categories
const getCategories = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [categories] = await connection.query(
      'SELECT id, name, image_url, created_at FROM categories ORDER BY created_at DESC'
    );
    connection.release();
    res.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};

// CREATE new category
const createCategory = async (req, res) => {
  const { name } = req.body;
  const image = req.file;

  if (!name || name.trim() === '') {
    if (image) fs.unlinkSync(path.join(__dirname, '../uploads/', image.filename));
    return res.status(400).json({ error: 'Category name is required' });
  }

  if (!image) {
    return res.status(400).json({ error: 'Category image is required' });
  }

  const imageUrl = `/uploads/${image.filename}`;

  try {
    const connection = await pool.getConnection();
    const [result] = await connection.execute(
      'INSERT INTO categories (name, image_url) VALUES (?, ?)',
      [name.trim(), imageUrl]
    );
    connection.release();

    res.status(201).json({
      id: result.insertId,
      name: name.trim(),
      image_url: imageUrl,
      created_at: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error creating category:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Category already exists' });
    }
    res.status(500).json({ error: 'Failed to create category' });
  }
};

// UPDATE category
const updateCategory = async (req, res) => {
  const { id } = req.params;
  const { name } = req.body;
  const image = req.file;

  if (!id || isNaN(id)) {
    if (image) fs.unlinkSync(path.join(__dirname, '../uploads/', image.filename));
    return res.status(400).json({ error: 'Invalid category ID' });
  }

  if (!name && !image) {
    return res.status(400).json({ error: 'Category name or image is required' });
  }

  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.execute(
      'SELECT image_url, name FROM categories WHERE id = ?',
      [id]
    );

    if (rows.length === 0) {
      connection.release();
      if (image) fs.unlinkSync(path.join(__dirname, '../uploads/', image.filename));
      return res.status(404).json({ error: 'Category not found' });
    }

    const currentCategory = rows[0];
    const imageUrl = image ? `/uploads/${image.filename}` : currentCategory.image_url;
    const updatedName = name ? name.trim() : currentCategory.name;

    await connection.execute(
      'UPDATE categories SET name = ?, image_url = ? WHERE id = ?',
      [updatedName, imageUrl, id]
    );
    connection.release();

    if (image && currentCategory.image_url) {
      const existingPath = path.join(__dirname, '../', currentCategory.image_url);
      if (fs.existsSync(existingPath)) {
        fs.unlinkSync(existingPath);
      }
    }

    res.json({
      id: parseInt(id),
      name: updatedName,
      image_url: imageUrl,
    });
  } catch (error) {
    console.error('Error updating category:', error);
    if (image) fs.unlinkSync(path.join(__dirname, '../uploads/', image.filename));
    res.status(500).json({ error: 'Failed to update category' });
  }
};

// DELETE category
const deleteCategory = async (req, res) => {
  const { id } = req.params;

  if (!id || isNaN(id)) {
    return res.status(400).json({ error: 'Invalid category ID' });
  }

  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.execute(
      'SELECT image_url FROM categories WHERE id = ?',
      [id]
    );

    if (rows.length === 0) {
      connection.release();
      return res.status(404).json({ error: 'Category not found' });
    }

    const imageUrl = rows[0].image_url;
    const [result] = await connection.execute(
      'DELETE FROM categories WHERE id = ?',
      [id]
    );
    connection.release();

    if (imageUrl) {
      const imagePath = path.join(__dirname, '../', imageUrl);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }

    res.json({ message: 'Category deleted successfully', id: parseInt(id) });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({ error: 'Failed to delete category' });
  }
};

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
