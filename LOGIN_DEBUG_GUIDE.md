# Login Debug & Fix Guide

## 🔍 **Diagnosing Network Error**

The "Network Error" indicates the frontend can't reach the backend. Let's debug step by step:

### **Step 1: Check if Backend is Running**

Open a new terminal and test:
```bash
curl http://localhost:8080/actuator/health
```
**Expected:** `{"status":"UP"}`
**If fails:** Backend isn't running - start it with `mvn spring-boot:run`

### **Step 2: Test Registration First**

The user `nainsanket14@gmail.com` probably doesn't exist. Register first:

```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Sanket Nain", 
    "email": "nainsanket14@gmail.com",
    "password": "2000",
    "role": "SEEKER"
  }'
```

### **Step 3: Test Login via API**

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "nainsanket14@gmail.com",
    "password": "2000"
  }'
```

### **Step 4: Check Browser Network Tab**

1. Open browser Developer Tools (F12)
2. Go to Network tab  
3. Try login again
4. Look for failed requests - check response

## 🔧 **Common Fixes**

### **Fix 1: CORS Issue**
If you see CORS error in browser console, verify backend CORS config allows frontend origin.

### **Fix 2: Backend Not Running** 
```bash
cd f:\antigravity\naukri-point-backend
mvn spring-boot:run
```

### **Fix 3: User Doesn't Exist**
Register the user first using Swagger UI or API call above.

### **Fix 4: Wrong Password**
Make sure password matches what was registered.

## 🚀 **Quick Solution Steps**

1. **Register via Swagger UI:**
   - Open: http://localhost:8080/swagger-ui.html
   - POST /api/auth/register
   - Use credentials: nainsanket14@gmail.com / 2000

2. **Then Login via Frontend:**
   - Use same credentials in frontend form
   - Should work after registration

## ⚡ **Immediate Action Required**

Run this command to register the user:
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Sanket Nain",
    "email": "nainsanket14@gmail.com", 
    "password": "2000",
    "role": "SEEKER"
  }'
```

Then try login in frontend again.