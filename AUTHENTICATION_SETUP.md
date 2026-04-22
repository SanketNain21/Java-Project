# Authentication Setup & Testing Guide

## ✅ Fixed Issues
1. **Disabled Spring Security default login page** - Now returns JSON instead of HTML
2. **Disabled form login and basic auth** - Pure JWT authentication
3. **Added proper exception handling** - Returns structured JSON errors

## 🚀 Complete Setup Process

### Step 1: Start Backend
```bash
cd f:\antigravity\naukri-point-backend
mvn spring-boot:run
```

### Step 2: Verify Backend Health
```bash
curl http://localhost:8080/actuator/health
# Expected: {"status":"UP"}
```

### Step 3: Start Frontend
```bash
cd f:\antigravity\naukri-point
npm install
npm run dev
```

### Step 4: Access Application
- **Frontend:** http://localhost:5173 (React app with login UI)
- **Backend API:** http://localhost:8080/swagger-ui.html (API docs)
- **Health Check:** http://localhost:8080/actuator/health

## 🔐 Authentication Flow

### Option A: Use Frontend (Recommended)
1. Open http://localhost:5173
2. Click "Register" or "Sign Up"
3. Create account with:
   - Name: Test User
   - Email: test@example.com
   - Password: password123
   - Role: Job Seeker/Employer/Admin
4. Login with created credentials
5. JWT token automatically managed by frontend

### Option B: Use Swagger UI (API Testing)
1. Open http://localhost:8080/swagger-ui.html
2. Use POST /api/auth/register to create user:
   ```json
   {
     "name": "Test User",
     "email": "test@example.com", 
     "password": "password123",
     "role": "SEEKER"
   }
   ```
3. Use POST /api/auth/login to get JWT token:
   ```json
   {
     "email": "test@example.com",
     "password": "password123"
   }
   ```
4. Copy JWT token and click "Authorize" button
5. Enter: `Bearer YOUR_JWT_TOKEN`
6. Test protected endpoints

## 🎯 Test Credentials to Create

### Job Seeker
```json
{
  "name": "John Seeker",
  "email": "seeker@test.com",
  "password": "seeker123",
  "role": "SEEKER"
}
```

### Employer  
```json
{
  "name": "Jane Employer",
  "email": "employer@test.com",
  "password": "employer123", 
  "role": "EMPLOYER"
}
```

### Admin
```json
{
  "name": "Admin User",
  "email": "admin@test.com",
  "password": "admin123",
  "role": "ADMIN"
}
```

## ✅ Expected Results

After setup:
- ✅ No more Spring Security login page
- ✅ JWT authentication working
- ✅ Frontend has proper login/register UI
- ✅ Swagger UI accessible for API testing
- ✅ All endpoints return proper JSON responses
- ✅ Health checks responding

## 🐛 Troubleshooting

### Issue: "Bad credentials" in frontend
**Solution:** Register new user first, no pre-existing accounts

### Issue: Backend login page appears
**Solution:** Use frontend at localhost:5173, not localhost:8080

### Issue: CORS errors
**Solution:** Verify frontend runs on localhost:5173 (configured in CORS)

### Issue: JWT token expired
**Solution:** Login again (tokens expire after 24 hours)

## 📝 Next Steps
1. Start both backend and frontend
2. Register test accounts
3. Test authentication flow
4. Verify all features working
5. Deploy to production (optional)