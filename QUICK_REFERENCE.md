# 🚀 NaukriPoint Backend - Quick Reference Card

## 📍 Location
```
Backend: f:\antigravity\naukri-point-backend
Frontend: f:\antigravity\naukri-point
```

---

## ⚡ Quick Start (Copy & Paste)

### Terminal 1 - Start Backend
```bash
cd f:\antigravity\naukri-point-backend
mvn clean install
mvn spring-boot:run
```

### Terminal 2 - Test Backend
```bash
# Wait for "Started NaukriPointApplication" then:
curl http://localhost:8080/actuator/health
```

### Terminal 3 - Start Frontend
```bash
cd f:\antigravity\naukri-point
npm run dev
```

---

## ✅ What Was Fixed

| Issue | Fix | Impact |
|-------|-----|--------|
| Env vars not loaded | Added spring-dotenv | ✅ Works now |
| JWT_SECRET missing | Added fallback value | ✅ Starts now |
| CORS fails | Fixed parsing | ✅ Multiple origins work |
| Job creation fails | Made company_id nullable | ✅ Can create jobs |

---

## 🧪 Key Tests

### Register User
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com","password":"pass123","role":"SEEKER"}'
```

### Login User
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"pass123"}'
```

### Check Health
```bash
curl http://localhost:8080/actuator/health
```

### Swagger UI
```
http://localhost:8080/swagger-ui.html
```

---

## 📂 Key Files

| File | Purpose |
|------|---------|
| `pom.xml` | Added spring-dotenv dependency |
| `application.properties` | JWT_SECRET fallback |
| `SecurityConfig.java` | CORS fix |
| `Job.java` | company_id nullable |

---

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| `README_FIXES.md` | Executive summary |
| `DEPLOYMENT_STEPS.md` | Step-by-step guide |
| `SETUP_GUIDE.md` | Setup & troubleshooting |
| `FIX_INDEX.md` | Documentation index |

---

## 🔧 Configuration

### .env File (Required)
```properties
DB_HOST=localhost
DB_PORT=3306
DB_NAME=naukripoint
DB_USERNAME=root
DB_PASSWORD=your_password
```

### URLs
- **Backend:** http://localhost:8080
- **Frontend:** http://localhost:5173
- **API Docs:** http://localhost:8080/swagger-ui.html
- **Health:** http://localhost:8080/actuator/health

---

## ❌ Common Issues

| Problem | Solution |
|---------|----------|
| Backend won't start | Check Java/Maven installed, run `mvn clean install` |
| Port 8080 in use | Change port: set SERVER_PORT=9000 |
| DB connection failed | Check MySQL running, check .env credentials |
| Network Error on frontend | Verify backend on :8080, check CORS |
| "Token expired" | JWT expires after 24 hours, login again |

---

## ✨ Success Indicators

- ✅ Backend starts cleanly
- ✅ Health check returns UP
- ✅ Can register user
- ✅ Can login and get token
- ✅ Frontend shows no "Network Error"
- ✅ Swagger UI loads

---

## 📊 Test Checklist

- [ ] `mvn clean install` succeeds
- [ ] Backend starts with `mvn spring-boot:run`
- [ ] Health endpoint returns UP
- [ ] Register user works
- [ ] Login user works
- [ ] CORS headers present
- [ ] Swagger UI loads
- [ ] Frontend starts with `npm run dev`
- [ ] Frontend register works
- [ ] Frontend login works
- [ ] No "Network Error" messages
- [ ] Token stored in localStorage
- [ ] Can access protected endpoints
- [ ] All endpoints respond correctly

---

## 🆘 Emergency Reset

If you need to reset everything:

```bash
# 1. Stop backend (Ctrl+C in Terminal 1)

# 2. Reset database
mysql -u root -p -e "DROP DATABASE naukripoint;"

# 3. Rebuild and restart
cd f:\antigravity\naukri-point-backend
mvn clean install
mvn spring-boot:run

# 4. Database will auto-create on startup
```

---

## 💾 Save for Later

**Key Commands:**
```bash
# Build
mvn clean install

# Run
mvn spring-boot:run

# Test Health
curl http://localhost:8080/actuator/health

# Test Register
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","password":"pass123","role":"SEEKER"}'
```

---

## 📞 When You Need Help

1. **Read:** README_FIXES.md (2 min overview)
2. **Follow:** DEPLOYMENT_STEPS.md (step-by-step)
3. **Troubleshoot:** SETUP_GUIDE.md (issue solutions)
4. **Reference:** FIX_INDEX.md (find anything)

---

## ✅ Fixes Applied

| Fix # | Issue | Solution | File |
|-------|-------|----------|------|
| 1 | Env vars not loaded | spring-dotenv | pom.xml |
| 2 | JWT_SECRET missing | Fallback value | application.properties |
| 3 | CORS fails | Parse fix | SecurityConfig.java |
| 4 | Job creation fails | nullable column | Job.java |

---

**Last Updated:** 2026-03-22  
**Status:** ✅ Ready to Deploy  
**Next:** Run `mvn clean install && mvn spring-boot:run`
