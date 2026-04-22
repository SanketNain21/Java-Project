# NaukriPoint Backend Setup & Troubleshooting Guide

## Prerequisites

- Java 21+ installed
- Maven 3.8+
- MySQL 8.0+ running
- Node.js 18+ (for frontend)

---

## Backend Setup Instructions

### 1. Environment Configuration

```bash
# Navigate to backend directory
cd f:\antigravity\naukri-point-backend

# Copy .env.example to .env
cp .env.example .env

# Edit .env with your actual values:
# - DB_PASSWORD: Your MySQL root password
# - JWT_SECRET: A strong secret key (optional, has fallback)
# - MAIL_USERNAME & MAIL_PASSWORD: Gmail credentials
```

### 2. Database Setup

**Option A: Manual Setup**
```sql
-- Connect to MySQL
mysql -u root -p

-- Create database
CREATE DATABASE naukripoint;

-- Create user (optional)
CREATE USER 'naukripoint'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON naukripoint.* TO 'naukripoint'@'localhost';
FLUSH PRIVILEGES;
```

**Option B: Automatic (via Spring Boot)**
- Spring Boot will automatically create the database if `createDatabaseIfNotExist=true` (already in properties)
- Hibernate will create tables based on entity definitions

### 3. Build the Project

```bash
# Clean and build
mvn clean install

# Or with skipping tests
mvn clean install -DskipTests
```

### 4. Run the Backend

**Option A: Direct Maven**
```bash
mvn spring-boot:run
```

**Option B: With Environment Variables**
```bash
# Windows (Command Prompt)
set DB_HOST=localhost
set DB_PORT=3306
set DB_NAME=naukripoint
set DB_USERNAME=root
set DB_PASSWORD=your_password
set JWT_SECRET=your_secret_key
set CORS_ALLOWED_ORIGINS=http://localhost:5173
mvn spring-boot:run

# Windows (PowerShell)
$env:DB_HOST="localhost"
$env:DB_PASSWORD="your_password"
mvn spring-boot:run

# Linux/Mac
export DB_PASSWORD="your_password"
mvn spring-boot:run
```

**Option C: Build JAR and Run**
```bash
mvn clean package -DskipTests
java -jar target/naukri-point-backend-1.0.0.jar
```

### 5. Verify Backend is Running

```bash
# Check health
curl http://localhost:8080/actuator/health

# Should return:
# {"status":"UP","components":{"db":{"status":"UP"},...}}
```

---

## Common Issues & Fixes

### Issue: "Network Error" on Frontend

**Root Causes:**
1. Backend not running on port 8080
2. CORS not properly configured
3. JWT authentication failing
4. Database connection failed

**Solutions:**
```bash
# 1. Check if backend is listening on 8080
netstat -ano | findstr :8080  # Windows
lsof -i :8080  # Mac/Linux

# 2. Check backend logs for errors
# Look for: "Application started", "Failed to", "Error"

# 3. Test connectivity
curl http://localhost:8080/api/jobs

# 4. Test CORS with OPTIONS request
curl -i -X OPTIONS http://localhost:8080/api/auth/login \
  -H "Origin: http://localhost:5173"
```

---

### Issue: "Cannot connect to database"

**Solutions:**
```bash
# 1. Verify MySQL is running
# Windows: Check Services (search "Services") for MySQL
# Mac: brew services list | grep mysql
# Linux: sudo systemctl status mysql

# 2. Test database connection
mysql -h localhost -u root -p

# 3. Check connection string
# Should be: jdbc:mysql://localhost:3306/naukripoint
# Check: src/main/resources/application.properties line 5

# 4. Verify credentials
echo User: %DB_USERNAME%
echo Password: %DB_PASSWORD%
echo Database: %DB_NAME%
```

---

### Issue: "JWT_SECRET is empty" or "Unauthorized"

**Solutions:**
```bash
# 1. Check if JWT_SECRET is set
echo %JWT_SECRET%  # Windows
echo $JWT_SECRET   # Linux/Mac

# 2. Verify in .env file exists and has JWT_SECRET

# 3. Check application.properties has fallback value
# Line 20 should be: app.jwt.secret=${JWT_SECRET:DefaultFallbackKey}

# 4. Restart backend after environment changes
```

---

### Issue: CORS errors in browser console

**Error Example:** "Access to XMLHttpRequest has been blocked by CORS policy"

**Solutions:**
```bash
# 1. Check CORS configuration
# Verify CORS_ALLOWED_ORIGINS includes frontend origin
# Should include: http://localhost:5173,http://localhost:3000

# 2. Check frontend is making requests to correct URL
# Frontend should use: http://localhost:8080/api

# 3. Test CORS headers
curl -i -X OPTIONS http://localhost:8080/api/auth/login \
  -H "Origin: http://localhost:5173" \
  -H "Access-Control-Request-Method: POST"

# Should include:
# Access-Control-Allow-Origin: http://localhost:5173
# Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS, PATCH
```

---

## Testing the Authentication Flow

### 1. Register a User

```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "SEEKER"
  }'

# Expected Response:
# {"message":"User registered successfully","userId":1}
```

### 2. Login User

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'

# Expected Response:
# {
#   "message":"Login successful",
#   "userId":1,
#   "name":"John Doe",
#   "email":"john@example.com",
#   "role":"SEEKER",
#   "token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
# }
```

### 3. Use Token in Request

```bash
# Save the token from login response
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# Use token to access protected endpoints
curl http://localhost:8080/api/jobs \
  -H "Authorization: Bearer $TOKEN"
```

### 4. View API Documentation

```
http://localhost:8080/swagger-ui.html
```

---

## Database Schema

Tables automatically created by Spring Boot:

1. **users** - User accounts
2. **companies** - Company profiles
3. **jobs** - Job postings
4. **applications** - User job applications
5. **global_stats** - Platform statistics
6. **user_saved_jobs** - User's saved jobs (many-to-many junction table)

---

## Development Best Practices

### 1. Always Load .env File

The `spring-dotenv` dependency will automatically load your `.env` file when the application starts.

### 2. Database Migrations

- Spring Boot automatically runs migrations via Hibernate
- `spring.jpa.hibernate.ddl-auto=update` in application.properties
- Never use `create-drop` in production!

### 3. Logging

Check logs for issues:
```bash
# Enable debug logging
# Add to application.properties:
# logging.level.com.naukripoint=DEBUG
```

### 4. Security

- Never commit `.env` file
- Use strong JWT_SECRET in production
- Use HTTPS in production
- Set reasonable CORS origins
- Keep dependencies updated

### 5. Performance

- Connection pool is configured (20 max, 5 min idle)
- Batch processing enabled for bulk operations
- Pagination implemented for list endpoints

---

## FAQ

**Q: How do I change the port from 8080?**
A: Set `SERVER_PORT=9000` in .env or pass `-Dserver.port=9000` to Maven

**Q: How do I run tests?**
A: `mvn test` (requires test database configuration)

**Q: How do I create a JAR for deployment?**
A: `mvn clean package` creates `target/naukri-point-backend-1.0.0.jar`

**Q: How do I reset the database?**
A: Delete the naukripoint database and restart the application

**Q: How do I debug the application?**
A: Run with `mvn -e spring-boot:run` for more verbose output

---

## Support & Debugging

If you encounter issues:

1. **Check the logs** - Most errors are logged with full stack traces
2. **Verify environment** - Ensure all environment variables are set
3. **Test connectivity** - Use curl to test API endpoints
4. **Check dependencies** - Run `mvn dependency:tree` to verify
5. **Review configuration** - Check application.properties for typos
6. **Restart services** - Restart MySQL and backend if needed

For more help, check:
- Backend logs: Look for ERROR messages
- Application.properties: Verify configuration
- .env file: Ensure all required variables are set
- Browser console: Check for frontend errors
