# 🚀 Deployment Guide - Pasha Engineering Works Catalog

## 📋 Pre-Deployment Checklist

- [ ] All features tested locally
- [ ] Database backed up
- [ ] Admin credentials changed
- [ ] Environment variables configured
- [ ] SSL certificate ready (for HTTPS)
- [ ] Domain name registered
- [ ] Server infrastructure set up

---

## 🌍 Deployment Options

### Option 1: Traditional VPS (Recommended for small business)

#### Requirements:
- Ubuntu 20.04+ or CentOS
- Node.js 16+
- MySQL 8.0+
- Nginx/Apache

#### Step-by-step:

1. **Connect to server**
```bash
ssh user@your-server-ip
```

2. **Install Node.js**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

3. **Install MySQL**
```bash
sudo apt-get install -y mysql-server
```

4. **Clone and setup backend**
```bash
cd /var/www
git clone your-repo-url pasha-engineering
cd pasha-engineering/backend

# Create .env file
nano .env
# Add:
DB_HOST=localhost
DB_USER=pasha_admin
DB_PASSWORD=secure_password_here
DB_NAME=pasha_engineering
PORT=5000
NODE_ENV=production
ADMIN_USERNAME=admin
ADMIN_PASSWORD=change_this_password

npm install
```

5. **Setup database**
```bash
mysql -u root -p < ../database.sql
```

6. **Setup backend with PM2**
```bash
npm install -g pm2
pm2 start server.js --name "pasha-backend"
pm2 startup
pm2 save
```

7. **Build and setup frontend**
```bash
cd ../frontend
npm install
npm run build

# This creates a 'build' folder
```

8. **Configure Nginx**
```bash
sudo nano /etc/nginx/sites-available/pasha-engineering
```

Add:
```nginx
upstream backend {
    server localhost:5000;
}

server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    # Frontend
    location / {
        root /var/www/pasha-engineering/frontend/build;
        try_files $uri $uri/ /index.html;
        expires 1h;
        add_header Cache-Control "public, immutable";
    }

    # API proxy
    location /api {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Serve uploaded images
    location /uploads {
        alias /var/www/pasha-engineering/backend/uploads;
        expires 30d;
    }
}
```

Enable the site:
```bash
sudo ln -s /etc/nginx/sites-available/pasha-engineering /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

9. **Enable HTTPS with Let's Encrypt**
```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

---

### Option 2: Docker + Docker Compose

#### Setup:
```bash
# Install Docker and Docker Compose
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Start services
docker-compose up -d

# Check status
docker-compose ps
```

#### Monitor:
```bash
# View logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Access services
# Frontend: http://localhost:3000
# Backend: http://localhost:5000
```

---

### Option 3: Cloud Platforms

#### Heroku (Simple, beginner-friendly):

1. **Install Heroku CLI**
```bash
npm install -g heroku
heroku login
```

2. **Create apps**
```bash
heroku create pasha-engineering-backend
heroku create pasha-engineering-frontend
```

3. **Add MySQL (JawsDB addon)**
```bash
heroku addons:create jawsdb:kitefin --app pasha-engineering-backend
```

4. **Deploy backend**
```bash
cd backend
git init
git add .
git commit -m "Initial commit"
git push heroku main
```

5. **Deploy frontend**
```bash
cd ../frontend
# Add buildpack
heroku buildpacks:add --app pasha-engineering-frontend heroku/static
git push heroku main
```

#### AWS (Enterprise option):

1. Use **RDS** for MySQL
2. Use **Elastic Beanstalk** for backend
3. Use **CloudFront + S3** for frontend
4. Use **Route 53** for DNS

---

## 🔐 Security Configuration

### 1. Update Admin Credentials
```env
ADMIN_USERNAME=yakub_pasha  # Change from 'admin'
ADMIN_PASSWORD=SuperSecure_Password_123!
```

### 2. Database Security
```sql
-- Create dedicated user
CREATE USER 'pasha_admin'@'localhost' IDENTIFIED BY 'strong_password_here';
GRANT ALL PRIVILEGES ON pasha_engineering.* TO 'pasha_admin'@'localhost';
FLUSH PRIVILEGES;

-- Never use root for application
```

### 3. Environment Variables
Never commit `.env` to git:
```bash
echo ".env" >> .gitignore
```

### 4. Enable HTTPS
Always use SSL/TLS in production:
```bash
# Let's Encrypt (free)
sudo certbot certonly --standalone -d your-domain.com
```

### 5. File Upload Security
```javascript
// Already configured in backend/middleware/upload.js
// - Max 5MB file size
// - Only image MIME types
// - Unique filename generation
```

---

## 📊 Production Monitoring

### Health Checks
```bash
# Monitor endpoint
curl https://your-domain.com/api/health

# Set up monitoring (e.g., Uptime Robot)
```

### Logging
```bash
# View application logs
pm2 logs pasha-backend

# External logging (e.g., LogRocket)
# Consider adding for production
```

### Backups
```bash
# Backup MySQL daily
sudo mysqldump -u pasha_admin -p pasha_engineering > backup_$(date +%Y%m%d).sql

# Backup uploaded images
tar -czf images_backup_$(date +%Y%m%d).tar.gz backend/uploads/

# Store backups in cloud (S3, Google Drive, etc.)
```

---

## 🆙 Updating in Production

### Safe Update Process:
```bash
# 1. Backup database
mysqldump -u pasha_admin -p pasha_engineering > backup_prod.sql

# 2. Pull new code
git pull origin main

# 3. Backend update
cd backend
npm install
pm2 restart pasha-backend

# 4. Frontend update
cd ../frontend
npm install
npm run build
# Nginx automatically serves new build

# 5. Verify
curl https://your-domain.com/api/health
```

---

## 🚨 Troubleshooting Production

### Backend not responding
```bash
# Check process
pm2 list
pm2 logs pasha-backend

# Restart
pm2 restart pasha-backend
```

### Database Connection Error
```bash
# Test connection
mysql -u pasha_admin -p -h localhost pasha_engineering

# Check credentials in .env
cat .env | grep DB_
```

### Image Upload Issues
```bash
# Check permissions
sudo chown -R www-data:www-data backend/uploads
sudo chmod -R 755 backend/uploads

# Check disk space
df -h
```

### Frontend not loading
```bash
# Check Nginx
sudo nginx -t
sudo systemctl status nginx

# Check build folder
ls frontend/build/
```

---

## 📈 Performance Optimization

### 1. Database Indexing
```sql
-- Already created in database.sql
CREATE INDEX idx_category_id ON images(category_id);

-- Optional: Add more indexes
CREATE INDEX idx_uploaded_at ON images(uploaded_at);
```

### 2. Image Optimization
```bash
# Compress images before upload
# Install ImageMagick
sudo apt-get install -y imagemagick

# Use in upload handler (optional enhancement)
```

### 3. Caching
```nginx
# In Nginx configuration
location ~ \.(jpg|jpeg|png|gif|ico|css|js)$ {
    expires 30d;
    add_header Cache-Control "public, immutable";
}
```

### 4. Content Delivery
Consider for large image loads:
- CloudFlare CDN (free tier available)
- AWS CloudFront
- Cloudinary (cloud storage + optimization)

---

## 📱 Mobile App Access

For WhatsApp Business integration:
```
Share catalog link: https://your-domain.com
Users can access directly without app
Responsive design works on mobile
```

---

## 🔄 Auto-Deployment (CI/CD)

### GitHub Actions Example:
```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy Backend
        run: |
          ssh user@server 'cd /var/www/pasha-engineering && git pull && cd backend && npm install && pm2 restart pasha-backend'
      - name: Deploy Frontend
        run: |
          ssh user@server 'cd /var/www/pasha-engineering && git pull && cd frontend && npm install && npm run build'
```

---

## 📞 Production Support Checklist

- [ ] Monitoring set up
- [ ] Backup strategy implemented
- [ ] Incident response plan ready
- [ ] Admin access documented
- [ ] Team trained
- [ ] Support contact available

---

## 💡 Future Enhancements

1. **Cloud Image Storage**: Migrate to Cloudinary
2. **Mobile App**: React Native version
3. **Analytics**: Track popular categories
4. **Email Notifications**: Alert on new uploads
5. **Multi-language**: Support multiple languages
6. **Social Sharing**: Easy image sharing
7. **Customer Reviews**: Feedback system
8. **Order Integration**: Direct order placement

---

## 📧 Deployment Support

For issues during deployment:
1. Check logs: `pm2 logs`
2. Test API: `curl http://localhost:5000/api/health`
3. Check database: Connect with MySQL client
4. Review error messages carefully
5. Consult this guide section by section

---

**Congratulations! Your Pasha Engineering Works Catalog is now live!** 🎉
