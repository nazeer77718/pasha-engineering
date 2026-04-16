# 🧪 Testing Guide - Pasha Engineering Works Catalog

## Prerequisites
- Both backend and frontend running
- MySQL database initialized
- Admin credentials ready

---

## 📡 API Testing with cURL

### 1. Health Check
```bash
curl http://localhost:5000/api/health
```
Expected response:
```json
{
  "status": "OK",
  "message": "Pasha Engineering API is running"
}
```

### 2. Get All Categories (Public)
```bash
curl http://localhost:5000/api/categories
```
Expected response:
```json
[]  # Empty array initially
```

### 3. Create Category (Admin)
```bash
# Credentials: admin:password123
curl -X POST http://localhost:5000/api/categories \
  -H "Authorization: Bearer YWRtaW46cGFzc3dvcmQxMjM=" \
  -H "Content-Type: application/json" \
  -d '{"name":"Iron Gates"}'
```

**Note:** The Bearer token is the Base64 encoded username:password

To generate token:
```bash
# On Linux/Mac
echo -n "admin:password123" | base64

# On Windows PowerShell
[Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes("admin:password123"))
```

Expected response:
```json
{
  "id": 1,
  "name": "Iron Gates",
  "created_at": "2024-01-15T10:30:00.000Z"
}
```

### 4. Upload Image (Admin)
```bash
curl -X POST http://localhost:5000/api/images/upload \
  -H "Authorization: Bearer YWRtaW46cGFzc3dvcmQxMjM=" \
  -F "categoryId=1" \
  -F "image=@/path/to/image.jpg"
```

Expected response:
```json
{
  "id": 1,
  "image_url": "/uploads/1234567890-123456789.jpg",
  "category_id": 1,
  "uploaded_at": "2024-01-15T10:30:00.000Z"
}
```

### 5. Get Images by Category (Public)
```bash
curl http://localhost:5000/api/images/1
```

Expected response:
```json
[
  {
    "id": 1,
    "image_url": "/uploads/1234567890-123456789.jpg",
    "category_id": 1,
    "uploaded_at": "2024-01-15T10:30:00.000Z"
  }
]
```

### 6. Delete Image (Admin)
```bash
curl -X DELETE http://localhost:5000/api/images/1 \
  -H "Authorization: Bearer YWRtaW46cGFzc3dvcmQxMjM="
```

Expected response:
```json
{
  "message": "Image deleted successfully",
  "id": 1
}
```

### 7. Delete Category (Admin)
```bash
curl -X DELETE http://localhost:5000/api/categories/1 \
  -H "Authorization: Bearer YWRtaW46cGFzc3dvcmQxMjM="
```

Expected response:
```json
{
  "message": "Category deleted successfully",
  "id": 1
}
```

---

## 🎨 Frontend Testing Checklist

### Public User Journey:
- [ ] Load homepage - categories visible
- [ ] Click category - opens image gallery
- [ ] Images display in grid
- [ ] Go back to categories
- [ ] Responsive design on mobile (use DevTools)
- [ ] Slow network test (DevTools > Network > Slow 3G)

### Admin Login Flow:
- [ ] Click "Admin Login" button
- [ ] Enter wrong credentials - error message
- [ ] Enter correct credentials - login successful
- [ ] "Admin" badge appears in navbar
- [ ] "Admin Login" changes to "Logout"

### Admin Features:
- [ ] Create category with special characters (test validation)
- [ ] Create duplicate category (should fail)
- [ ] Create blank category (should fail)
- [ ] Upload max size image (5MB boundary test)
- [ ] Upload oversized image (should fail)
- [ ] Upload non-image file (should fail)
- [ ] Delete image - confirm dialog appears
- [ ] Confirm delete - image removed
- [ ] Delete category - all images removed
- [ ] Logout - lose admin privileges

---

## ⚠️ Error Handling Tests

### 1. Database Connection Error
Close MySQL, try to load categories - error message should display

Request:
```bash
curl http://localhost:5000/api/categories
```

Response:
```json
{
  "error": "Failed to fetch categories"
}
```

### 2. Invalid Category ID
```bash
curl http://localhost:5000/api/images/9999
```

Response:
```json
[]  # Empty array (valid behavior)
```

### 3. Missing Required Fields
```bash
curl -X POST http://localhost:5000/api/categories \
  -H "Authorization: Bearer YWRtaW46cGFzc3dvcmQxMjM=" \
  -H "Content-Type: application/json" \
  -d '{"name":""}'
```

Response:
```json
{
  "error": "Category name is required"
}
```

### 4. Unauthorized Access
```bash
curl -X POST http://localhost:5000/api/categories \
  -H "Content-Type: application/json" \
  -d '{"name":"Test"}'
```

Response:
```json
{
  "error": "Authorization header missing"
}
```

---

## 🔄 Integration Test Scenarios

### Scenario 1: Complete Workflow
1. Login as admin
2. Create category: "Bathroom Doors"
3. Upload 3 images
4. Navigate to category as user
5. View all images
6. Logout
7. Verify can only view, not edit

### Scenario 2: Error Recovery
1. Try to upload oversized file - error
2. Select correct file - succeeds
3. Try to create duplicate category - error
4. Create with different name - succeeds

### Scenario 3: Multi-Category Management
1. Create 5 categories
2. Upload images to different categories
3. Verify images only appear in correct category
4. Delete a category
5. Verify all its images deleted

---

## 📊 Performance Testing

### Load Time
- Homepage load: < 1 second
- Category load: < 500ms
- Image gallery: < 2 seconds

### Stress Test
- Create 100+ categories
- Upload 50+ images per category
- Verify no performance degradation

---

## 🔒 Security Testing

- [ ] SQL Injection: Try `"; DROP TABLE categories; --`
- [ ] XSS: Try `<img src=x onerror="alert('xss')">`
- [ ] File Upload: Try to upload .exe file
- [ ] Path Traversal: Try `../../../etc/passwd`
- [ ] CORS: Try from different origin

All should be blocked or fail gracefully.

---

## ✅ Test Results Template

```
Test Date: ___________
Tester: ___________
Backend Version: ___________
Frontend Version: ___________

✓ All API endpoints working
✓ Authentication successful
✓ File uploads working
✓ Responsive design verified
✓ Error handling tested
✓ Performance acceptable
✓ Security checks passed

Notes:
_____________________________
_____________________________
```

---

## 🐛 Debugging Tips

### Check Backend Logs
```bash
# In backend terminal, you should see
✓ Pasha Engineering API Server Running
✓ Port: 5000
✓ MySQL Database Connected Successfully
```

### Check Frontend Console
Open DevTools (F12) > Console for errors

### Check Database
```bash
mysql -u root -p
USE pasha_engineering;
SELECT * FROM categories;
SELECT * FROM images;
```

### Network Debugging
DevTools > Network tab to inspect API calls

---

## 📝 Automated Testing (Future Enhancement)

```bash
# Jest for backend
npm test

# Cypress for frontend
npm run cypress:open
```

---

## 🎯 Sign-off Checklist

- [ ] All features working as expected
- [ ] No console errors
- [ ] Database operations verified
- [ ] Error messages clear and helpful
- [ ] Responsive on mobile/tablet/desktop
- [ ] Performance acceptable
- [ ] Security checked
- [ ] Ready for deployment
