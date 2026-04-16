# 📚 API Reference - Pasha Engineering Works Catalog

## Base URL
```
http://localhost:5000/api
```

Production:
```
https://your-domain.com/api
```

---

## 🔐 Authentication

All admin endpoints require **Basic Authentication**.

### How to authenticate:
1. Combine username and password: `admin:password123`
2. Encode in Base64: `YWRtaW46cGFzc3dvcmQxMjM=`
3. Send in header: `Authorization: Bearer YWRtaW46cGFzc3dvcmQxMjM=`

### Example with cURL:
```bash
curl -H "Authorization: Bearer $(echo -n 'admin:password123' | base64)" \
  https://api.example.com/api/categories
```

---

## 🏥 Health Check

### GET /health

Check if API is running.

**Request:**
```bash
curl http://localhost:5000/api/health
```

**Response:** (200 OK)
```json
{
  "status": "OK",
  "message": "Pasha Engineering API is running"
}
```

---

## 📂 Categories

### GET /categories

Get all categories. **Public endpoint**.

**Request:**
```bash
curl http://localhost:5000/api/categories
```

**Response:** (200 OK)
```json
[
  {
    "id": 1,
    "name": "Iron Gates",
    "created_at": "2024-01-15T10:30:00.000Z"
  },
  {
    "id": 2,
    "name": "Bathroom Doors",
    "created_at": "2024-01-15T11:00:00.000Z"
  }
]
```

---

### POST /categories

Create a new category. **Admin only**.

**Request:**
```bash
curl -X POST http://localhost:5000/api/categories \
  -H "Authorization: Bearer YWRtaW46cGFzc3dvcmQxMjM=" \
  -H "Content-Type: application/json" \
  -d '{"name":"Auto Body Works"}'
```

**Request Body:**
```json
{
  "name": "Auto Body Works"
}
```

**Success Response:** (201 Created)
```json
{
  "id": 3,
  "name": "Auto Body Works",
  "created_at": "2024-01-15T12:00:00.000Z"
}
```

**Error Responses:**

400 Bad Request - Missing name:
```json
{
  "error": "Category name is required"
}
```

400 Bad Request - Duplicate name:
```json
{
  "error": "Category already exists"
}
```

401 Unauthorized - Missing auth:
```json
{
  "error": "Authorization header missing"
}
```

403 Forbidden - Invalid credentials:
```json
{
  "error": "Invalid credentials"
}
```

---

### DELETE /categories/:id

Delete a category and all its images. **Admin only**.

**Request:**
```bash
curl -X DELETE http://localhost:5000/api/categories/3 \
  -H "Authorization: Bearer YWRtaW46cGFzc3dvcmQxMjM="
```

**Success Response:** (200 OK)
```json
{
  "message": "Category deleted successfully",
  "id": 3
}
```

**Error Responses:**

400 Bad Request - Invalid ID:
```json
{
  "error": "Invalid category ID"
}
```

404 Not Found:
```json
{
  "error": "Category not found"
}
```

---

## 🖼️ Images

### POST /images/upload

Upload an image to a category. **Admin only**.

**Request:**
```bash
curl -X POST http://localhost:5000/api/images/upload \
  -H "Authorization: Bearer YWRtaW46cGFzc3dvcmQxMjM=" \
  -F "categoryId=1" \
  -F "image=@./design.jpg"
```

**Request:**
- `categoryId` (number): ID of the category
- `image` (file): Image file (JPEG, PNG, GIF, WebP)
- Max size: 5MB

**Success Response:** (201 Created)
```json
{
  "id": 1,
  "image_url": "/uploads/1705318200000-123456789.jpg",
  "category_id": 1,
  "uploaded_at": "2024-01-15T12:30:00.000Z"
}
```

**Error Responses:**

400 Bad Request - Missing fields:
```json
{
  "error": "Valid category ID is required"
}
```

400 Bad Request - No file:
```json
{
  "error": "Image file is required"
}
```

400 Bad Request - Invalid file type:
```json
{
  "error": "Only image files are allowed"
}
```

400 Bad Request - File too large:
```json
{
  "error": "File size exceeds 5MB limit"
}
```

404 Not Found - Invalid category:
```json
{
  "error": "Category not found"
}
```

---

### GET /images/:categoryId

Get all images in a category. **Public endpoint**.

**Request:**
```bash
curl http://localhost:5000/api/images/1
```

**Response:** (200 OK)
```json
[
  {
    "id": 1,
    "image_url": "/uploads/1705318200000-123456789.jpg",
    "category_id": 1,
    "uploaded_at": "2024-01-15T12:30:00.000Z"
  },
  {
    "id": 2,
    "image_url": "/uploads/1705318300000-987654321.jpg",
    "category_id": 1,
    "uploaded_at": "2024-01-15T12:31:00.000Z"
  }
]
```

**Response (empty):** (200 OK)
```json
[]
```

**Error Response:**

400 Bad Request - Invalid ID:
```json
{
  "error": "Invalid category ID"
}
```

---

### DELETE /images/:id

Delete an image. **Admin only**.

**Request:**
```bash
curl -X DELETE http://localhost:5000/api/images/1 \
  -H "Authorization: Bearer YWRtaW46cGFzc3dvcmQxMjM="
```

**Success Response:** (200 OK)
```json
{
  "message": "Image deleted successfully",
  "id": 1
}
```

**Error Responses:**

400 Bad Request - Invalid ID:
```json
{
  "error": "Invalid image ID"
}
```

404 Not Found:
```json
{
  "error": "Image not found"
}
```

---

## 📊 Status Codes

| Code | Meaning | Usage |
|------|---------|-------|
| 200 | OK | Successful GET, PUT, DELETE |
| 201 | Created | Successful POST (resource created) |
| 400 | Bad Request | Invalid input or validation error |
| 401 | Unauthorized | Missing authentication |
| 403 | Forbidden | Invalid credentials |
| 404 | Not Found | Resource doesn't exist |
| 500 | Server Error | Internal server error |

---

## 🔄 Request/Response Examples

### Complete Workflow Example

1. **Create Category**
```bash
curl -X POST http://localhost:5000/api/categories \
  -H "Authorization: Bearer YWRtaW46cGFzc3dvcmQxMjM=" \
  -H "Content-Type: application/json" \
  -d '{"name":"Iron Gates"}'

# Response: {"id":1,"name":"Iron Gates","created_at":"..."}
```

2. **Upload Image**
```bash
curl -X POST http://localhost:5000/api/images/upload \
  -H "Authorization: Bearer YWRtaW46cGFzc3dvcmQxMjM=" \
  -F "categoryId=1" \
  -F "image=@./gate_design.jpg"

# Response: {"id":1,"image_url":"/uploads/...jpg","category_id":1,"uploaded_at":"..."}
```

3. **Get Images**
```bash
curl http://localhost:5000/api/images/1

# Response: [{"id":1,"image_url":"/uploads/...jpg",...}]
```

4. **Delete Image**
```bash
curl -X DELETE http://localhost:5000/api/images/1 \
  -H "Authorization: Bearer YWRtaW46cGFzc3dvcmQxMjM="

# Response: {"message":"Image deleted successfully","id":1}
```

5. **Delete Category**
```bash
curl -X DELETE http://localhost:5000/api/categories/1 \
  -H "Authorization: Bearer YWRtaW46cGFzc3dvcmQxMjM="

# Response: {"message":"Category deleted successfully","id":1}
```

---

## 🧪 Using with JavaScript/Fetch

```javascript
// Create authorization header
const username = 'admin';
const password = 'password123';
const credentials = `${username}:${password}`;
const token = btoa(credentials); // Base64 encode

// Get categories
fetch('http://localhost:5000/api/categories')
  .then(res => res.json())
  .then(data => console.log(data));

// Create category (Admin)
fetch('http://localhost:5000/api/categories', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ name: 'Iron Gates' })
})
  .then(res => res.json())
  .then(data => console.log(data));

// Upload image (Admin)
const formData = new FormData();
formData.append('categoryId', '1');
formData.append('image', fileInput.files[0]);

fetch('http://localhost:5000/api/images/upload', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`
  },
  body: formData
})
  .then(res => res.json())
  .then(data => console.log(data));
```

---

## 🧪 Using with Axios

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api'
});

const username = 'admin';
const password = 'password123';
const token = btoa(`${username}:${password}`);

// Add token to all requests
api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

// Get categories
api.get('/categories')
  .then(res => console.log(res.data));

// Create category
api.post('/categories', { name: 'Iron Gates' })
  .then(res => console.log(res.data));

// Upload image
const formData = new FormData();
formData.append('categoryId', '1');
formData.append('image', file);

api.post('/images/upload', formData)
  .then(res => console.log(res.data));

// Delete image
api.delete('/images/1')
  .then(res => console.log(res.data));
```

---

## 🎯 Rate Limiting (Optional Future)

Currently no rate limiting. Consider adding:
- 100 requests/minute for public endpoints
- 50 requests/minute for admin endpoints

---

## 🔐 CORS Policy

Frontend must be served from:
- `http://localhost:3000` (development)
- `https://your-domain.com` (production)

Modify `backend/server.js` to restrict domains:
```javascript
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000'
}));
```

---

## 📝 Notes for Developers

1. All timestamps are in UTC (ISO 8601 format)
2. Image URLs are relative and served from `/uploads/`
3. File names are auto-generated with timestamp + random number
4. All IDs are auto-incremented integers
5. Delete operations cascade (deleting category deletes images)

---

## 🚀 Production Considerations

1. **Use HTTPS** for all API calls
2. **Validate input** on client and server
3. **Handle errors** gracefully
4. **Implement retry logic** for failed requests
5. **Add request timeouts** (typically 30 seconds)
6. **Log all errors** for debugging
7. **Monitor API performance**
8. **Keep SDK/libraries updated**

---

## 📞 API Support

For issues or questions:
1. Check this documentation
2. Review error responses
3. Check backend logs
4. Test with cURL first
5. Verify credentials and format
