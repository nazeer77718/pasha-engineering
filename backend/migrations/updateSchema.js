const pool = require('../config/db');

const ensureSchema = async () => {
  const connection = await pool.getConnection();

  try {
    await connection.query(`CREATE TABLE IF NOT EXISTS categories (
      id INT PRIMARY KEY AUTO_INCREMENT,
      name VARCHAR(255) NOT NULL UNIQUE,
      image_url VARCHAR(500) DEFAULT '',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`);

    await connection.query(`CREATE TABLE IF NOT EXISTS images (
      id INT PRIMARY KEY AUTO_INCREMENT,
      image_url VARCHAR(500) NOT NULL,
      category_id INT NOT NULL,
      uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
    )`);

    await connection.query(`CREATE TABLE IF NOT EXISTS admins (
      id INT PRIMARY KEY AUTO_INCREMENT,
      username VARCHAR(100) NOT NULL UNIQUE,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) DEFAULT 'admin@pashaengineering.com',
      phone VARCHAR(100) DEFAULT '',
      photo_url VARCHAR(500) DEFAULT '',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`);

    await connection.query(`INSERT INTO admins (username, name, email, phone, photo_url)
      VALUES ('Nazeer', 'Nazeer', 'admin@pashaengineering.com', '+91 98765 43210', '')
      ON DUPLICATE KEY UPDATE name = VALUES(name), email = VALUES(email), phone = VALUES(phone)`);

    const [columnRows] = await connection.query(
      "SELECT COUNT(*) AS count FROM information_schema.COLUMNS WHERE table_schema = DATABASE() AND table_name = 'categories' AND column_name = 'image_url'"
    );
    if (columnRows[0].count === 0) {
      await connection.query('ALTER TABLE categories ADD COLUMN image_url VARCHAR(500) DEFAULT ""');
    }
  } catch (error) {
    console.error('Schema update failed:', error);
    throw error;
  } finally {
    connection.release();
  }
};

module.exports = ensureSchema;
