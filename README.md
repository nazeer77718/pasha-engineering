# 🏭 Pasha Engineering Works - Digital Catalog

A full-stack web application for managing and showcasing welding and fabrication designs for a small business.

## 📋 Features

### For Customers:
- 👁️ Browse product categories (Iron Gates, Doors, Auto Body Works, etc.)
- 🖼️ View high-quality images in a responsive grid layout
- 📱 Works seamlessly on mobile and desktop devices

### For Admin:
- 🔐 Secure login system
- ➕ Create new categories dynamically
- 📸 Upload images to categories (up to 5MB)
- 🗑️ Delete images and categories
- 📊 Manage entire product catalog

## 🔧 Tech Stack

- **Backend**: Node.js + Express.js
- **Database**: MySQL with mysql2 (promise-based)
- **Frontend**: React 18
- **Image Uploads**: Multer
- **API Communication**: Axios
- **Styling**: CSS3 with responsive design

## 📁 Project Structure

```
pasha-engineering/
├── backend/
│   ├── config/
│   │   └── db.js                 # MySQL connection pool
│   ├── controllers/
│   │   ├── categoryController.js
│   │   └── imageController.js
│   ├── middleware/
│   │   ├── auth.js               # Basic Auth
│   │   └── upload.js             # Multer config
│   ├── routes/
│   │   ├── categoryRoutes.js
│   │   └── imageRoutes.js
│   ├── uploads/                  # Uploaded images
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── CategoryGrid.js
│   │   │   ├── ImageGallery.js
│   │   │   └── LoginModal.js
│   │   ├── App.js
│   │   ├── App.css
│   │   ├── api.js                # API client
│   │   ├── index.js
│   │   └── index.css
│   ├── package.json
│   └── .gitignore
├── database.sql                  # Database setup
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v14+)
- MySQL Server running
- npm or yarn

### Step 1: Database Setup

```bash
# Open MySQL and run:
mysql -u root -p < database.sql

# This creates the database and tables
```

### Step 2: Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your database credentials
# Default:
# DB_HOST=localhost
# DB_USER=root
# DB_PASSWORD=
# DB_NAME=pasha_engineering
# PORT=5000
# ADMIN_USERNAME=admin
# ADMIN_PASSWORD=password123

# Start the server
npm start
# Or for development with auto-reload:
npm run dev
```

Server will run on: `http://localhost:5000`

### Step 3: Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm start
```

Frontend will open at: `http://localhost:3000`

## 📡 API Endpoints

### Categories (Public)
- **GET** `/api/categories` - Get all categories
- **POST** `/api/categories` - Create category (Admin)
- **DELETE** `/api/categories/:id` - Delete category (Admin)

### Images (Mixed)
- **GET** `/api/images/:categoryId` - Get images by category (Public)
- **POST** `/api/images/upload` - Upload image (Admin)
- **DELETE** `/api/images/:id` - Delete image (Admin)

### Health Check
- **GET** `/api/health` - Check API status

## 🔐 Admin Login

**Default Credentials:**
- Username: `admin`
- Password: `password123`

> ⚠️ Change these in `.env` file before production

## 📸 Image Upload

- Supported formats: JPEG, PNG, GIF, WebP
- Maximum size: 5MB
- Images stored in: `backend/uploads/`
- Served from: `http://localhost:5000/uploads/`

## 🎨 Database Schema

### categories
```sql
id           INT (PRIMARY KEY)
name         VARCHAR(255) UNIQUE
created_at   TIMESTAMP
```

### images
```sql
id           INT (PRIMARY KEY)
image_url    VARCHAR(500)
category_id  INT (FOREIGN KEY)
uploaded_at  TIMESTAMP
```

## 🛠️ Development

### Backend Development
```bash
cd backend
npm run dev
```

Uses Nodemon for auto-restart on file changes.

### Frontend Development
```bash
cd frontend
npm start
```

Hot module reloading enabled.

## 📝 Error Handling

- Comprehensive error messages
- Proper HTTP status codes
- Validation on both frontend and backend
- Client-side loading states
- Network error handling

## 🔒 Security Features

- Basic Authentication for admin routes
- CORS enabled
- File type validation
- File size limits
- SQL prepared statements (using mysql2)
- XSS prevention through React

## 📱 Responsive Design

- Mobile-first approach
- Tested on desktop, tablet, mobile
- Flexible grid layouts
- Touch-friendly buttons
- Adaptive images

## 🚨 Troubleshooting

### Database Connection Error
- Check MySQL is running
- Verify credentials in `.env`
- Ensure database exists: `pasha_engineering`

### Image Upload Failed
- Check file format (JPEG, PNG, GIF, WebP)
- Verify file size < 5MB
- Ensure `backend/uploads/` exists

### CORS Error
- Backend CORS is enabled by default
- Check proxy setting in frontend `package.json`

### Admin Login Not Working
- Verify credentials in `.env`
- Check API is accessible
- Clear browser sessionStorage

## 📦 Production Deployment

Before deploying:

1. **Change credentials** in `backend/.env`
2. **Set NODE_ENV=production**
3. **Build frontend**: `cd frontend && npm run build`
4. **Serve static files** from build folder
5. **Use environment variables** for sensitive data
6. **Enable HTTPS**
7. **Configure database backups**
8. **Use cloud storage** (Cloudinary) for images (optional)

## 📧 Support

For issues or questions, please refer to the code comments or contact the development team.

## 📄 License

This project is for Pasha Engineering Works. All rights reserved.
