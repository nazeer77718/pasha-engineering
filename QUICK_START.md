# 🚀 Quick Start Guide - Pasha Engineering Works Catalog

## ⚡ 5-Minute Setup

### 1️⃣ Prerequisites Check
```bash
node --version        # Should be v14 or higher
npm --version         # Should be v6 or higher
mysql --version       # Should be installed and running
```

### 2️⃣ Database Setup (2 minutes)
```bash
# Open MySQL command line
mysql -u root -p

# Inside MySQL, run:
SOURCE database.sql
```

**Or on Windows Command Prompt:**
```cmd
mysql -u root -p < database.sql
```

### 3️⃣ Backend Setup (2 minutes)
```bash
cd backend

# Install dependencies
npm install

# Create environment file
copy .env.example .env
# Edit .env file with your details

# Start backend
npm start
```

✅ You should see: `✓ Pasha Engineering API Server Running`

### 4️⃣ Frontend Setup (1 minute)
```bash
# In another terminal
cd frontend

# Install dependencies
npm install

# Start frontend
npm start
```

✅ Browser will open automatically at `http://localhost:3000`

---

## 🔑 Default Admin Credentials

```
Username: admin
Password: password123
```

🔐 **Change these in `backend/.env` before going live!**

---

## 📝 First Time Setup Checklist

- [ ] MySQL is running locally
- [ ] Database created with `database.sql`
- [ ] Backend `.env` file created with DB credentials
- [ ] `npm install` run in both folders
- [ ] Backend running on port 5000
- [ ] Frontend running on port 3000
- [ ] Can access `http://localhost:3000` in browser
- [ ] Can login with admin credentials

---

## 🧪 Testing the Application

### Test Public Access:
1. Open `http://localhost:3000`
2. You should see categories grid (empty initially)

### Test Admin Features:
1. Click "Admin Login" button
2. Enter: `admin` / `password123`
3. Now you can:
   - Create categories
   - Upload images
   - Delete items

### Test Upload:
1. Create a category (e.g., "Iron Gates")
2. Click on it to enter gallery
3. Click "+ Upload Image"
4. Select an image from your computer
5. Image should appear in the gallery

---

## 🔧 Environment Variables

### Backend (`backend/.env`)
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=pasha_engineering
DB_PORT=3306
PORT=5000
NODE_ENV=development
ADMIN_USERNAME=admin
ADMIN_PASSWORD=password123
```

### Frontend (`frontend/.env`)
```env
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 📱 Access the Application

| Component | URL | Purpose |
|-----------|-----|---------|
| Frontend | `http://localhost:3000` | User interface |
| API Health | `http://localhost:5000/api/health` | Check if API is running |
| Uploads | `http://localhost:5000/uploads/` | View uploaded images |

---

## 🐛 Common Issues & Solutions

### Issue: "Cannot connect to database"
```
Solution: 
1. Make sure MySQL is running
2. Check credentials in .env
3. Run: mysql -u root -p (to verify MySQL works)
4. Restart the backend
```

### Issue: "CORS error" or "Cannot reach API"
```
Solution:
1. Ensure backend is running (port 5000)
2. Check proxy in frontend/package.json
3. Verify API_URL in frontend/.env
```

### Issue: "Image upload fails"
```
Solution:
1. Check file format (JPEG, PNG, GIF, or WebP)
2. File size must be < 5MB
3. Ensure uploads/ folder exists and is writable
```

### Issue: "Login not working"
```
Solution:
1. Clear browser cache/cookies
2. Check credentials in .env
3. Verify API is accessible: http://localhost:5000/api/health
4. Restart both backend and frontend
```

---

## 📊 Project Stats

| Metric | Value |
|--------|-------|
| Backend Routes | 6 |
| Frontend Components | 3 |
| Database Tables | 2 |
| Admin Features | 5 |
| Supported Image Formats | 4 |
| Max Upload Size | 5 MB |
| Setup Time | ~5 minutes |

---

## 🎯 Next Steps

1. **Customize Admin Credentials**: Edit `backend/.env`
2. **Add Your Categories**: Use the admin panel
3. **Upload Images**: Start building your catalog
4. **Deploy**: See README.md for production setup
5. **Share**: Get the URL and share with customers

---

## 📞 Support

All code is well-commented. Check:
- `backend/controllers/` for business logic
- `frontend/src/components/` for UI components
- `backend/middleware/` for auth and uploads
- `backend/routes/` for API endpoints

Happy cataloging! 🎉
