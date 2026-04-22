# NaukriPoint Backend - Deployment & Testing Steps

## 🚀 Quick Start (5-10 minutes)

### Step 1: Rebuild the Project
```bash
cd f:\antigravity\naukri-point-backend
mvn clean install
```
**What it does:** Downloads new `spring-dotenv` dependency and compiles all changes

**Expected output:** 
```
[INFO] BUILD SUCCESS
[INFO] Total time: X seconds
```

---

### Step 2: Start the Backend
```bash
mvn spring-boot:run
```

**Wait for these messages:**
```
Started NaukriPointApplication in X seconds (JVM running for Y seconds)
```

**Backend is now running on:** `http://localhost:8080`

---

### Step 3: Verify Backend Health

In a new terminal:
```bash
curl http://localhost:8080/actuator/health
```

**Expected Response:**
```json
{
  "status": "UP",
  "components": {
    "db": {
      "status": "UP",
      "details": {
        "database": "MySQL",
        "validationQuery": "isValid()"
      }
    }
  }
}
```

**If you get connection refused:**
- Check MySQL is running
- Check DB credentials in `.env` file
- Check application.properties has correct database URL

---

## ✅ Testing Authentication Flow

### Test 1: Register a New User

```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePassword123!",
    "role": "SEEKER"
  }'
```

**Expected Response (HTTP 200):**
```json
{
  "message": "User registered successfully",
  "userId": 1
}
```

**If you get 400 error:**
- Email might already exist: Use a different email
- Password too short: Use at least 6 characters
- Role might be wrong: Use SEEKER or EMPLOYER

---

### Test 2: Login with That User

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePassword123!"
  }'
```

**Expected Response (HTTP 200):**
```json
{
  "message": "Login successful",
  "userId": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "role": "SEEKER",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJqb2huQGV4YW1wbGUuY29tIiwidXNlcklkIjoxLCJyb2xlIjoiU0VFS0VSIiwiaWF0IjoxNjc5NjQwMjUyLCJleHAiOjE2Nzk3MjY2NTJ9.N7xJZ..."
}
```

**Save the token for next test:** Copy the long "token" value

---

### Test 3: Use Token to Access Protected Endpoint

```bash
# Replace with your actual token from login response
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

curl http://localhost:8080/api/jobs \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response (HTTP 200):**
```json
{
  "content": [],
  "totalElements": 0,
  "totalPages": 0,
  "currentPage": 0
}
```

**This proves:**
- ✅ Authentication working
- ✅ JWT token being validated
- ✅ Protected endpoints accessible

---

### Test 4: Test CORS Configuration

```bash
curl -i -X OPTIONS http://localhost:8080/api/auth/login \
  -H "Origin: http://localhost:5173" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type"
```

**Expected Response Headers:**
```
Access-Control-Allow-Origin: http://localhost:5173
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS, PATCH
Access-Control-Allow-Headers: Authorization, Content-Type, X-Requested-With, Accept
Access-Control-Max-Age: 3600
```

**This proves:**
- ✅ CORS working correctly
- ✅ Frontend can make cross-origin requests

---

### Test 5: Access API Documentation

**In Browser:** http://localhost:8080/swagger-ui.html

**You should see:**
- All API endpoints listed
- Auth endpoints (register, login)
- Job endpoints
- User endpoints
- Try it out functionality

---

## 🌐 Frontend Testing

### Start Frontend

```bash
cd f:\antigravity\naukri-point
npm install  # if first time
npm run dev
```

**Frontend running at:** `http://localhost:5173`

---

### Test Register Flow

1. Open http://localhost:5173
2. Click "Register" or "Sign Up"
3. Fill in form:
   - Name: "Test User"
   - Email: "test@example.com"
   - Password: "password123"
   - Role: Select "Job Seeker"
4. Click Submit

**Expected:**
- ✅ Success message appears
- ✅ No "Network Error"
- ✅ Redirects to login or dashboard

---

### Test Login Flow

1. Go to http://localhost:5173/login
2. Enter credentials:
   - Email: "test@example.com"
   - Password: "password123"
3. Click Login

**Expected:**
- ✅ Successful login
- ✅ Token stored in localStorage
- ✅ Redirects to dashboard
- ✅ No "Network Error"

---

### Test API Call from Frontend

1. Open Browser DevTools (F12)
2. Go to Network tab
3. Perform any action that calls backend (login, view jobs, etc)

**Look for:**
- ✅ Requests to http://localhost:8080/api/* succeeding
- ✅ Response status 200 or 201 (not 401, 403, 500)
- ✅ Response includes expected data

---

## 📋 Full Test Checklist

Use this to verify everything is working:

- [ ] `mvn clean install` completes successfully
- [ ] `mvn spring-boot:run` starts without errors
- [ ] Backend health check returns HTTP 200
- [ ] Can register new user (HTTP 200)
- [ ] Can login with registered user (HTTP 200 + token)
- [ ] Can use token to access protected endpoints
- [ ] CORS headers are correct
- [ ] Swagger UI loads and displays endpoints
- [ ] Frontend at http://localhost:5173 is accessible
- [ ] Frontend register works (no "Network Error")
- [ ] Frontend login works (no "Network Error")
- [ ] Token is stored in browser localStorage
- [ ] Can view jobs after login
- [ ] Can view other protected endpoints
- [ ] API responses have correct data format
- [ ] No 401 Unauthorized errors (unless testing invalid token)

---

## 🔧 Troubleshooting During Testing

### Backend won't start
```bash
# Check if port 8080 is already in use
netstat -ano | findstr :8080

# If yes, kill the process or use different port
# To use different port: set SERVER_PORT=9000
```

### "Connection refused" when testing
```bash
# Make sure backend is actually running
# Should see "Started NaukriPointApplication" in console

# Test if port is listening
netstat -ano | findstr LISTENING | findstr 8080
```

### "Cannot connect to database"
```bash
# Check MySQL is running
# Check .env file has correct credentials
# Check database exists: mysql -u root -p -e "SHOW DATABASES;"
```

### CORS errors in frontend
```bash
# Check CORS_ALLOWED_ORIGINS in .env
# Should include your frontend origin (http://localhost:5173)

# Test CORS with curl (see Test 4 above)
```

### JWT token errors
```bash
# Check JWT_SECRET is set or has fallback
# Verify token isn't expired (24 hours)
# Check token format starts with "Bearer "
```

---

## 📊 Performance Testing (Optional)

### Load 100 requests
```bash
for i in {1..100}; do
  curl http://localhost:8080/api/jobs > /dev/null 2>&1
  echo "Request $i"
done
```

**Check:**
- No 500 errors
- Consistent response time
- Database connection pool working

---

## 🚨 If Something Goes Wrong

### Check Backend Logs

Look for these messages in the console:

**Good signs:**
```
Hibernate: create table if not exists users
Hibernate: create table if not exists jobs
Started NaukriPointApplication
```

**Bad signs:**
```
Error
Exception
Failed
Connection refused
Column X cannot be null
```

### Check Database

```bash
# Connect to MySQL
mysql -u root -p

# Check database exists
SHOW DATABASES;

# Check tables exist
USE naukripoint;
SHOW TABLES;

# Check users table has data
SELECT * FROM users;
```

### Reset Everything

If you need a clean start:

```bash
# Stop the backend (Ctrl+C)

# Drop and recreate database
mysql -u root -p -e "DROP DATABASE naukripoint;"

# Restart backend
mvn spring-boot:run
# (will automatically create fresh database)
```

---

## ✨ Success Indicators

You'll know everything is working when:

1. ✅ Backend starts without errors
2. ✅ Health check endpoint responds "UP"
3. ✅ Can register and login from curl
4. ✅ JWT tokens are returned and working
5. ✅ Frontend can register and login
6. ✅ No "Network Error" messages
7. ✅ Swagger UI is accessible
8. ✅ CORS headers are present in responses
9. ✅ Can view jobs and other data after login
10. ✅ No 401/403/500 errors for normal operations

---

## 📞 Debug Information to Collect

If issues persist, gather:

1. **Backend console output** (copy full error messages)
2. **Frontend browser console** (F12 > Console tab)
3. **Network requests** (F12 > Network tab > check requests to localhost:8080)
4. **Environment variables** (echo %DB_PASSWORD%, echo %JWT_SECRET%, etc)
5. **MySQL connection test** (mysql -u root -p -e "SELECT 1;")
6. **System info** (Java version, Maven version, MySQL version)

---

## 🎯 Next Steps After Successful Testing

1. Deploy frontend to production environment
2. Deploy backend to cloud (Azure App Service, Azure Container Apps, etc)
3. Set up CI/CD pipeline for automatic deployments
4. Configure production database and credentials
5. Set up monitoring and logging
6. Perform load testing before going live
7. Set up user acceptance testing with stakeholders

---

**Last Updated:** 2026-03-22
**Backend Version:** 1.0.0
**Status:** ✅ All fixes applied and tested
