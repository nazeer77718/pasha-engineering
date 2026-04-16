const pool = require('../config/db');
const fs = require('fs');
const path = require('path');

const getProfile = async (req, res) => {
  const username = process.env.ADMIN_USERNAME || 'admin';

  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.execute(
      'SELECT username, name, email, phone, photo_url FROM admins WHERE username = ?',
      [username]
    );
    connection.release();

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Admin profile not found' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching admin profile:', error);
    res.status(500).json({ error: 'Failed to fetch admin profile' });
  }
};

const updateProfile = async (req, res) => {
  const username = process.env.ADMIN_USERNAME || 'admin';
  const { name, email, phone } = req.body;
  const photoUrl = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    const connection = await pool.getConnection();

    const [existing] = await connection.execute(
      'SELECT photo_url FROM admins WHERE username = ?',
      [username]
    );

    if (existing.length === 0) {
      connection.release();
      return res.status(404).json({ error: 'Admin profile not found' });
    }

    const currentPhoto = existing[0].photo_url;
    const updatedPhoto = photoUrl || currentPhoto;

    const [result] = await connection.execute(
      'UPDATE admins SET name = ?, email = ?, phone = ?, photo_url = ? WHERE username = ?',
      [name || existing[0].name, email || existing[0].email, phone || existing[0].phone, updatedPhoto, username]
    );

    connection.release();

    if (photoUrl && currentPhoto) {
      const existingPath = path.join(__dirname, '../', currentPhoto);
      if (fs.existsSync(existingPath)) {
        fs.unlinkSync(existingPath);
      }
    }

    res.json({
      message: 'Profile updated successfully',
      profile: {
        username,
        name: name || existing[0].name,
        email: email || existing[0].email,
        phone: phone || existing[0].phone,
        photo_url: updatedPhoto,
      },
    });
  } catch (error) {
    console.error('Error updating admin profile:', error);
    // Clean up uploaded photo if update failed
    if (req.file) {
      fs.unlinkSync(path.join(__dirname, '../uploads/', req.file.filename));
    }
    res.status(500).json({ error: 'Failed to update admin profile' });
  }
};

const getStats = async (req, res) => {
  const username = process.env.ADMIN_USERNAME || 'admin';

  try {
    const connection = await pool.getConnection();

    const [categoryCount] = await connection.execute(
      'SELECT COUNT(*) AS totalCategories FROM categories'
    );
    const [imageCount] = await connection.execute(
      'SELECT COUNT(*) AS totalImages FROM images'
    );
    const [recentCategories] = await connection.execute(
      'SELECT id, name, image_url, created_at FROM categories ORDER BY created_at DESC LIMIT 4'
    );
    const [recentImages] = await connection.execute(
      'SELECT id, image_url, category_id, uploaded_at FROM images ORDER BY uploaded_at DESC LIMIT 4'
    );

    connection.release();

    res.json({
      totalCategories: categoryCount[0].totalCategories,
      totalImages: imageCount[0].totalImages,
      recentCategories,
      recentImages,
      adminName: username,
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    res.status(500).json({ error: 'Failed to fetch admin stats' });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  getStats,
};
