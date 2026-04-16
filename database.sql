-- CREATE DATABASE --
CREATE DATABASE IF NOT EXISTS pasha_engineering;
USE pasha_engineering;

-- CATEGORIES TABLE --
CREATE TABLE IF NOT EXISTS categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL UNIQUE,
    image_url VARCHAR(500) DEFAULT '',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- IMAGES TABLE --
CREATE TABLE IF NOT EXISTS images (
    id INT PRIMARY KEY AUTO_INCREMENT,
    image_url VARCHAR(500) NOT NULL,
    category_id INT NOT NULL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);

-- ADMINS TABLE --
CREATE TABLE IF NOT EXISTS admins (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(100) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) DEFAULT 'admin@pashaengineering.com',
    phone VARCHAR(100) DEFAULT '',
    photo_url VARCHAR(500) DEFAULT '',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- DEFAULT ADMIN PROFILE --
INSERT INTO admins (username, name, email, phone, photo_url)
VALUES ('Nazeer', 'Nazeer', 'admin@pashaengineering.com', '+91 98765 43210', '')
ON DUPLICATE KEY UPDATE name = VALUES(name), email = VALUES(email), phone = VALUES(phone);

-- CREATE INDEX FOR FASTER QUERIES --
CREATE INDEX idx_category_id ON images(category_id);
