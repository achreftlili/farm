# Farm Manager - Android App with MySQL

Mobile farm management application built with React + Capacitor for Android, with FastAPI backend and MySQL database.

## 🏗️ Architecture

```
Android App (React + Capacitor)
        ↓ HTTP
FastAPI Backend (Python)
        ↓ SQL
MySQL Database
```

## 📁 Project Structure

```
/app/
├── frontend/          # React app → converts to Android APK
├── api/              # FastAPI backend with MySQL
│   ├── server.py     # Complete API (200 lines)
│   ├── requirements.txt
│   └── .env
└── README.md         # This file
```

## 🚀 Quick Setup

### 1. Install MySQL

```bash
# Ubuntu/Debian
sudo apt install mysql-server -y
sudo systemctl start mysql

# macOS
brew install mysql
brew services start mysql

# Windows - Download from:
# https://dev.mysql.com/downloads/mysql/
```

### 2. Create Database

```bash
mysql -u root -p
```

```sql
CREATE DATABASE farm_manager CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'farmuser'@'localhost' IDENTIFIED BY 'YourPassword123!';
GRANT ALL PRIVILEGES ON farm_manager.* TO 'farmuser'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 3. Setup FastAPI Backend

```bash
cd api

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Edit .env file
nano .env
```

Update `.env`:
```env
MYSQL_HOST=localhost
MYSQL_USER=farmuser
MYSQL_PASSWORD=YourPassword123!
MYSQL_DATABASE=farm_manager
JWT_SECRET=change-this-to-random-string
```

```bash
# Start the API
python server.py
```

API will run on: `http://localhost:8001`
Interactive docs: `http://localhost:8001/docs`

### 4. Setup Frontend

```bash
cd frontend

# Install dependencies
yarn install

# Update .env
nano .env
```

Make sure `.env` has:
```env
REACT_APP_BACKEND_URL=http://localhost:8001
```

```bash
# Test in browser
yarn start
```

Open `http://localhost:3000` to test

### 5. Build Android APK

#### Prerequisites
- Download Android Studio: https://developer.android.com/studio
- Install JDK 17+

#### Build Steps

```bash
cd frontend

# Build React app for production
yarn build

# Sync with Android project
npx cap sync android

# Open in Android Studio
npx cap open android
```

#### In Android Studio:

1. Wait for Gradle sync (2-5 minutes)
2. **Build > Build Bundle(s) / APK(s) > Build APK(s)**
3. Wait for build to complete
4. Click **locate** to find APK

**APK Location:**
```
frontend/android/app/build/outputs/apk/debug/app-debug.apk
```

### 6. Install APK

**On Phone:**
1. Transfer APK to phone
2. Enable "Install from Unknown Sources" in Settings
3. Tap APK file to install

**Using ADB:**
```bash
adb install app-debug.apk
```

## ⚙️ Configuration

### For Production Deployment

**1. Deploy Backend to Server**

```bash
# On your server
cd /var/www/farm-manager/api

# Install dependencies
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Edit .env with production settings
nano .env
```

**2. Setup Systemd Service**

Create `/etc/systemd/system/farm-api.service`:

```ini
[Unit]
Description=Farm Manager API
After=network.target mysql.service

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/farm-manager/api
Environment="PATH=/var/www/farm-manager/api/venv/bin"
ExecStart=/var/www/farm-manager/api/venv/bin/python server.py
Restart=always

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable farm-api
sudo systemctl start farm-api
```

**3. Setup Nginx**

```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:8001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

**4. Setup SSL**

```bash
sudo certbot --nginx -d api.yourdomain.com
```

**5. Update Frontend for Production**

Edit `frontend/.env.production`:
```env
REACT_APP_BACKEND_URL=https://api.yourdomain.com
```

Then rebuild APK:
```bash
cd frontend
yarn build
npx cap sync android
npx cap open android
# Build > Build APK
```

## 📱 Features

- ✅ User Authentication (Register/Login)
- ✅ Income Management (Add/View/Delete)
- ✅ Expense Management (Add/View/Delete)
- ✅ Farm Activities Logging
- ✅ Team Member Management (Invite with roles)
- ✅ Dashboard with Charts
- ✅ Full Arabic Interface with RTL
- ✅ Mobile-First Design
- ✅ Bottom Navigation Bar
- ✅ Role-Based Access Control

## 🗄️ Database Schema

### Tables Created Automatically:

**users**
```sql
- id (INT, PRIMARY KEY)
- email (VARCHAR, UNIQUE)
- password (VARCHAR, HASHED)
- name (VARCHAR)
- farm_name (VARCHAR)
- role (VARCHAR: owner/family/investor)
- created_at (TIMESTAMP)
```

**income**
```sql
- id (INT, PRIMARY KEY)
- user_id (INT, FOREIGN KEY)
- category (VARCHAR)
- amount (DECIMAL)
- description (TEXT)
- date (DATE)
- created_at (TIMESTAMP)
```

**expenses**
```sql
- id (INT, PRIMARY KEY)
- user_id (INT, FOREIGN KEY)
- category (VARCHAR)
- amount (DECIMAL)
- description (TEXT)
- date (DATE)
- created_at (TIMESTAMP)
```

**activities**
```sql
- id (INT, PRIMARY KEY)
- user_id (INT, FOREIGN KEY)
- title (VARCHAR)
- description (TEXT)
- date (DATE)
- created_at (TIMESTAMP)
```

## 🌐 API Endpoints

All endpoints at `http://localhost:8001/api/`

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user info

### Income
- `POST /api/income` - Create income entry
- `GET /api/income` - Get all income
- `DELETE /api/income/{id}` - Delete income

### Expenses
- `POST /api/expenses` - Create expense entry
- `GET /api/expenses` - Get all expenses
- `DELETE /api/expenses/{id}` - Delete expense

### Activities
- `POST /api/activities` - Create activity
- `GET /api/activities` - Get all activities
- `DELETE /api/activities/{id}` - Delete activity

### Dashboard
- `GET /api/dashboard` - Get dashboard summary

### Users
- `GET /api/users` - Get farm users
- `POST /api/users/invite` - Invite new user

**Interactive API Docs:** `http://localhost:8001/docs`

## 🐛 Troubleshooting

### Backend won't start

**Error:** `Cannot connect to MySQL`

```bash
# Check MySQL status
sudo systemctl status mysql

# Test connection
mysql -u farmuser -p
```

**Error:** `Port 8001 already in use`

```bash
# Find process
lsof -ti:8001

# Kill process
kill -9 <PID>
```

### App can't connect to API

1. Check API is running: `curl http://localhost:8001/api/auth/me`
2. Verify `REACT_APP_BACKEND_URL` in frontend `.env`
3. Check firewall allows port 8001
4. Ensure phone/emulator has internet access

### APK Build Fails

```bash
# Clean everything
cd frontend
rm -rf node_modules build android
yarn install
yarn build

# Re-add Android
npx cap add android
npx cap sync android
```

## 🔒 Security

- ✅ Passwords hashed with bcrypt
- ✅ JWT token authentication
- ✅ Role-based access control
- ✅ SQL injection prevention (parameterized queries)
- ✅ CORS configured
- ✅ Environment variables for secrets

## 📊 App Flow

### User Registration
```
1. User opens app
2. Clicks "Sign Up"
3. Enters: name, farm name, email, password
4. App → POST /api/auth/register
5. Backend creates user in MySQL
6. Returns JWT token
7. App stores token
8. Redirects to Dashboard
```

### Adding Income
```
1. User clicks "+" on Income page
2. Fills form: category, amount, description, date
3. App → POST /api/income with JWT token
4. Backend validates token
5. Inserts into MySQL income table
6. Returns success
7. App refreshes list
```

## 📈 Development

### Run in Development Mode

**Terminal 1 - Backend:**
```bash
cd api
source venv/bin/activate
python server.py
```

**Terminal 2 - Frontend:**
```bash
cd frontend
yarn start
```

### Make Changes

1. Edit files in `frontend/src/` or `api/server.py`
2. Frontend auto-reloads in browser
3. Backend needs manual restart
4. Test changes
5. Rebuild APK when ready

### View Backend Logs

```bash
# Development
python server.py

# Production
sudo journalctl -u farm-api -f
```

## 🎯 Why FastAPI + MySQL?

**FastAPI Benefits:**
- ✅ Fast and modern Python framework
- ✅ Automatic API documentation
- ✅ Type validation with Pydantic
- ✅ Async support
- ✅ Easy to deploy

**MySQL Benefits:**
- ✅ Reliable and proven
- ✅ Great performance
- ✅ Easy to backup
- ✅ Widely supported
- ✅ Good for relational data

## 📦 What's Included

### Backend (api/)
- **server.py** (200 lines) - Complete FastAPI application
- **requirements.txt** - Python dependencies
- **.env** - Configuration file

### Frontend (frontend/)
- React 18 mobile-optimized app
- Capacitor for Android packaging
- TailwindCSS for styling
- Recharts for data visualization
- Arabic RTL interface
- Bottom navigation bar

## 🚀 Production Checklist

- [ ] MySQL database created and configured
- [ ] Strong passwords set for MySQL user
- [ ] JWT_SECRET changed to random string
- [ ] Backend deployed and running
- [ ] Nginx configured with SSL
- [ ] Frontend built with production URL
- [ ] APK tested on real device
- [ ] Firewall configured (ports 80, 443, 3306)
- [ ] Database backups scheduled

## 📞 Support

**Need Help?**
1. Check this README
2. Test API: `curl http://localhost:8001/api/auth/me`
3. View backend logs: `sudo journalctl -u farm-api`
4. Check frontend console (F12 in browser)

---

**Tech Stack:** React + Capacitor + FastAPI + MySQL

**Ready to build your Android app!** 🚀
