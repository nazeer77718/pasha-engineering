# 👨‍💻 Developer Guide - Extending Pasha Engineering Works Catalog

## 📚 Code Architecture Overview

### Backend Structure
```
backend/
├── config/db.js              # Database connection pool
├── controllers/              # Business logic
│   ├── categoryController.js
│   └── imageController.js
├── middleware/               # Request processors
│   ├── auth.js              # Authentication
│   └── upload.js            # File upload handling
├── routes/                   # API endpoints
│   ├── categoryRoutes.js
│   └── imageRoutes.js
└── server.js                # Express app setup
```

### Frontend Structure
```
frontend/src/
├── components/              # Reusable components
│   ├── CategoryGrid.js
│   ├── ImageGallery.js
│   └── LoginModal.js
├── pages/                   # Page components
├── api.js                   # API client
├── App.js                   # Main component
└── index.js                 # React entry point
```

---

## 🏗️ Code Patterns Used

### Backend Patterns

#### 1. **Database Queries with mysql2**
```javascript
const [result] = await connection.execute(
  'SELECT * FROM categories WHERE id = ?',
  [id]
);
```
- Always use prepared statements
- Use destructuring for results
- Release connections after use

#### 2. **Error Handling**
```javascript
try {
  // Business logic
} catch (error) {
  console.error('Context:', error);
  res.status(500).json({ error: 'User-friendly message' });
}
```

#### 3. **Middleware Pattern**
```javascript
const myMiddleware = (req, res, next) => {
  // Validation logic
  if (invalid) return res.status(400).json({ error: 'message' });
  next(); // Continue to next handler
};
```

### Frontend Patterns

#### 1. **API Client with Axios**
```javascript
// api.js - Centralized API calls
export const categoryAPI = {
  getAll: () => api.get('/categories'),
  create: (name) => api.post('/categories', { name })
};
```

#### 2. **Component State Management**
```javascript
const [data, setData] = useState([]);
const [loading, setLoading] = useState(false);
const [error, setError] = useState('');
```

#### 3. **useEffect for Data Fetching**
```javascript
useEffect(() => {
  fetchData();
}, [dependency]); // Re-fetch when dependency changes
```

---

## 🆕 Adding New Features

### Feature 1: Search Categories

#### Backend (Add to categoryController.js):
```javascript
const searchCategories = async (req, res) => {
  const { q } = req.query;
  
  if (!q || q.trim() === '') {
    return res.status(400).json({ error: 'Search query required' });
  }

  try {
    const connection = await pool.getConnection();
    const [categories] = await connection.execute(
      'SELECT * FROM categories WHERE name LIKE ? ORDER BY created_at DESC',
      [`%${q}%`]
    );
    connection.release();
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: 'Search failed' });
  }
};

module.exports = { ..., searchCategories };
```

#### Route (Add to categoryRoutes.js):
```javascript
router.get('/search', categoryController.searchCategories);
```

#### Frontend (Add to api.js):
```javascript
export const categoryAPI = {
  // ... existing methods
  search: (query) => api.get('/categories/search', { params: { q: query } })
};
```

#### Frontend Component:
```javascript
const [searchQuery, setSearchQuery] = useState('');

const handleSearch = async (e) => {
  e.preventDefault();
  const results = await categoryAPI.search(searchQuery);
  setCategories(results.data);
};
```

---

### Feature 2: Add Rating System

#### Database Schema Change:
```sql
-- Add ratings table
CREATE TABLE ratings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  image_id INT NOT NULL,
  rating INT CHECK (rating >= 1 AND rating <= 5),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (image_id) REFERENCES images(id) ON DELETE CASCADE
);

-- Add index
CREATE INDEX idx_image_rating ON ratings(image_id);
```

#### Backend Controller:
```javascript
const addRating = async (req, res) => {
  const { imageId, rating } = req.body;
  
  if (rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be 1-5' });
  }

  try {
    const connection = await pool.getConnection();
    await connection.execute(
      'INSERT INTO ratings (image_id, rating) VALUES (?, ?)',
      [imageId, rating]
    );
    connection.release();
    res.status(201).json({ message: 'Rating added' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add rating' });
  }
};
```

#### Route:
```javascript
router.post('/rate', addRating); // Public endpoint
```

---

### Feature 3: Add Comments/Reviews

#### Database:
```sql
CREATE TABLE comments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  image_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  comment TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (image_id) REFERENCES images(id) ON DELETE CASCADE
);
```

#### Implementation: Similar to ratings above

---

### Feature 4: AWS S3 Integration for Images

#### Install dependency:
```bash
npm install aws-sdk
```

#### Create S3 service (backend/services/s3.js):
```javascript
const AWS = require('aws-sdk');

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
});

const uploadToS3 = async (file) => {
  const params = {
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: `uploads/${Date.now()}-${file.originalname}`,
    Body: file.buffer,
    ContentType: file.mimetype
  };

  return new Promise((resolve, reject) => {
    s3.upload(params, (err, data) => {
      if (err) reject(err);
      else resolve(data.Location);
    });
  });
};

module.exports = { uploadToS3 };
```

#### Update upload handler:
```javascript
const { uploadToS3 } = require('../services/s3');

const uploadImage = async (req, res) => {
  // ... validation
  
  try {
    const imageUrl = await uploadToS3(req.file);
    // Save imageUrl to database instead of local path
  } catch (error) {
    res.status(500).json({ error: 'S3 upload failed' });
  }
};
```

---

### Feature 5: Admin Dashboard with Statistics

#### Backend Route:
```javascript
const getDashboardStats = async (req, res) => {
  try {
    const conn = await pool.getConnection();
    
    const [categoryCount] = await conn.query(
      'SELECT COUNT(*) as count FROM categories'
    );
    
    const [imageCount] = await conn.query(
      'SELECT COUNT(*) as count FROM images'
    );
    
    conn.release();
    
    res.json({
      totalCategories: categoryCount[0].count,
      totalImages: imageCount[0].count,
      timestamp: new Date()
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get stats' });
  }
};
```

#### Frontend Component:
```javascript
import React, { useState, useEffect } from 'react';

const Dashboard = () => {
  const [stats, setStats] = useState({});

  useEffect(() => {
    fetch('http://localhost:5000/api/admin/stats', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(setStats);
  }, []);

  return (
    <div className="dashboard">
      <h2>Dashboard</h2>
      <div className="stat-card">
        <h3>{stats.totalCategories}</h3>
        <p>Categories</p>
      </div>
      <div className="stat-card">
        <h3>{stats.totalImages}</h3>
        <p>Images</p>
      </div>
    </div>
  );
};
```

---

## 🧪 Testing New Features

### Unit Test Example (Jest):
```javascript
// categoryController.test.js
const categoryController = require('../controllers/categoryController');

describe('Category Controller', () => {
  test('should get all categories', async () => {
    const mockConnection = {
      query: jest.fn().mockResolvedValue([[{ id: 1, name: 'Test' }]]),
      release: jest.fn()
    };
    
    // Test here
    expect(mockConnection.query).toHaveBeenCalled();
  });
});
```

### Integration Test Example (Supertest):
```javascript
const request = require('supertest');
const app = require('../server');

describe('Category API', () => {
  test('GET /api/categories should return array', async () => {
    const res = await request(app).get('/api/categories');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});
```

---

## 📦 Common Dependencies for Extensions

```json
{
  "multer-s3": "^2.10.43",
  "auth0": "^2.41.0",
  "redis": "^4.6.5",
  "bull": "^4.11.3",
  "joi": "^17.9.1",
  "helmet": "^7.0.0",
  "express-rate-limit": "^6.7.0"
}
```

---

## 🔄 Database Migration Example

When adding new fields:

```javascript
// migration_add_description.js
const pool = require('../config/db');

async function migrate() {
  const connection = await pool.getConnection();
  
  try {
    await connection.execute(
      'ALTER TABLE categories ADD COLUMN description TEXT'
    );
    console.log('Migration completed');
  } catch (error) {
    if (error.code === 'ER_DUP_FIELDNAME') {
      console.log('Field already exists');
    } else {
      throw error;
    }
  } finally {
    connection.release();
  }
}

migrate();
```

Run migrations before starting server:
```javascript
// server.js
const migration = require('./migrations/migration_add_description');
await migration();
app.listen(PORT);
```

---

## 🚀 Performance Optimization Tips

### 1. **Database Indexing**
```sql
-- Slow query? Add index
CREATE INDEX idx_name ON categories(name);
```

### 2. **Query Optimization**
```javascript
// ❌ Bad: N+1 query
for (let cat of categories) {
  const images = await getImagesByCategory(cat.id);
}

// ✅ Good: Single query
const allImages = await getAllImagesWithCategories();
```

### 3. **Caching with Redis**
```javascript
const redis = require('redis');
const client = redis.createClient();

const getCategoriesWithCache = async () => {
  const cached = await client.get('categories');
  if (cached) return JSON.parse(cached);
  
  const categories = await db.getCategories();
  await client.setEx('categories', 3600, JSON.stringify(categories));
  return categories;
};
```

### 4. **Image Optimization**
```javascript
// Install: npm install sharp
const sharp = require('sharp');

const optimizeImage = async (file) => {
  return sharp(file.buffer)
    .resize(1920, 1080, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 80 })
    .toBuffer();
};
```

---

## 📝 Code Standards

### Naming Conventions
```javascript
// Controllers
categoryController.js        // camelCase

// Functions
getCategories()              // verb + noun
createCategory()
deleteCategory()

// Variables
const allCategories = [];    // descriptive names
const isLoading = false;     // boolean: is/has prefix

// Constants
const MAX_UPLOAD_SIZE = 5242880;  // UPPER_SNAKE_CASE
```

### Comment Style
```javascript
// Use comments for WHY, not WHAT
// ✅ Good
// Prepared statement prevents SQL injection
await connection.execute('SELECT * FROM users WHERE id = ?', [id]);

// ❌ Bad
// Get user by id
await connection.execute(...);
```

---

## 🔒 Security Considerations

### Always Validate:
```javascript
// Input validation
if (!name || name.trim() === '') return error;
if (typeof name !== 'string') return error;
if (name.length > 255) return error;

// SQL injection prevention
await connection.execute(query, [userInput]); // Always use placeholders
```

### Authentication:
```javascript
// Don't hardcode credentials
const username = process.env.ADMIN_USERNAME;
const password = process.env.ADMIN_PASSWORD;

// Use secure comparison
if (providedPassword === storedHashedPassword) { } // Use bcrypt
```

---

## 📚 Useful Resources

- MySQL Documentation: https://dev.mysql.com/doc/
- Express.js Guide: https://expressjs.com/
- React Documentation: https://react.dev/
- Axios Examples: https://axios-http.com/docs/example
- Node.js Best Practices: https://github.com/i0natan/nodebestpractices

---

## 🎯 Development Roadmap

**Phase 1 (Current)**
- ✅ Basic CRUD for categories and images
- ✅ Admin authentication
- ✅ Image upload

**Phase 2 (Future)**
- [ ] Search functionality
- [ ] Advanced filtering
- [ ] Image optimization
- [ ] Caching

**Phase 3**
- [ ] Mobile app (React Native)
- [ ] WhatsApp integration
- [ ] Video support
- [ ] Analytics

**Phase 4**
- [ ] AI-powered recommendations
- [ ] AR preview
- [ ] E-commerce integration
- [ ] Customer portal

---

## 💬 Contributing

1. Create feature branch: `git checkout -b feature/new-feature`
2. Make changes and test
3. Commit: `git commit -m "Add feature description"`
4. Push: `git push origin feature/new-feature`
5. Create Pull Request

---

**Happy Development! 🚀**
