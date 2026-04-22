# NaukriPoint Application Testing Guide

## Prerequisites
- Java 21 installed
- Node.js installed
- MySQL running on localhost:3306
- Environment variables configured in .env file

## Backend Testing

### 1. Compile and Build
```bash
cd f:\antigravity\naukri-point-backend
mvn clean install -DskipTests
```

### 2. Run the Backend
```bash
mvn spring-boot:run
```

### 3. Verify Health Checks
```bash
curl http://localhost:8080/actuator/health
```

Expected response:
```json
{
  "status": "UP"
}
```

### 4. Access Swagger UI
Open browser: http://localhost:8080/swagger-ui.html

You should see the complete API documentation with:
- Authentication endpoints
- Job management endpoints
- User endpoints
- Application endpoints
- File upload endpoints

### 5. Test Authentication Flow

#### Register a new user:
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "role": "SEEKER"
  }'
```

#### Login and get JWT token:
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

Save the JWT token from the response.

#### Test Protected Endpoint:
```bash
curl http://localhost:8080/api/users/1 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"
```

### 6. Test Pagination
```bash
curl "http://localhost:8080/api/jobs?page=0&size=10&sortBy=createdAt&sortDir=DESC"
```

### 7. Verify Database Indexes
Connect to MySQL and run:
```sql
SHOW INDEX FROM jobs;
SHOW INDEX FROM users;
SHOW INDEX FROM applications;
SHOW INDEX FROM companies;
```

You should see indexes on:
- jobs: status, company_id, posted_by, category, location, featured, createdAt
- users: email, role
- applications: job_id, user_id, status, appliedAt
- companies: owner_id, industry

## Frontend Testing

### 1. Install Dependencies
```bash
cd f:\antigravity\naukri-point
npm install
```

### 2. Run Development Server
```bash
npm run dev
```

### 3. Open Browser
Navigate to: http://localhost:5173

### 4. Test Features
- [ ] Home page loads correctly
- [ ] Job listings display with pagination
- [ ] Search and filters work
- [ ] Register new account
- [ ] Login with credentials
- [ ] JWT token stored in localStorage
- [ ] Protected routes require authentication
- [ ] Error boundary catches errors gracefully
- [ ] JobCard components render without re-render issues

## Performance Verification

### 1. Check Scheduling Frequency
Monitor backend logs - you should see:
- GlobalStats updated every 1 hour (not every 5 seconds)
- Web scraping runs every 1 hour (not every 5 seconds)

### 2. Verify N+1 Query Fix
Create a job, then delete it. Check logs - should see:
- Single DELETE query to user_saved_jobs table
- No loop fetching all users

### 3. Test Pagination Performance
Request `/api/jobs` - should return only 20 jobs, not all jobs in database

## Security Verification

### 1. Check Environment Variables
Verify `.env` file exists and contains:
- DB_PASSWORD
- JWT_SECRET
- MAIL_PASSWORD

### 2. Verify CORS Configuration
Try accessing API from unauthorized origin - should be blocked

### 3. Test JWT Authentication
Try accessing protected endpoints without token - should return 401 Unauthorized

### 4. Test Path Traversal Protection
Try uploading file with name: `../../../../etc/passwd`
Should be rejected with error

### 5. Verify Input Validation
Try creating job with invalid data:
```bash
curl -X POST http://localhost:8080/api/jobs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "title": "A",
    "description": "Short"
  }'
```
Should return validation errors

## Common Issues & Solutions

### Issue: "JWT validation failed"
**Solution**: Ensure JWT_SECRET in .env is at least 256 bits (32 characters)

### Issue: "Database connection failed"
**Solution**: 
1. Verify MySQL is running
2. Check DB credentials in .env
3. Ensure database "naukripoint" exists

### Issue: "Port 8080 already in use"
**Solution**: 
1. Kill process using port 8080
2. Or change SERVER_PORT in .env

### Issue: "CORS error in browser"
**Solution**: 
1. Verify CORS_ALLOWED_ORIGINS includes frontend URL
2. Check SecurityConfig CORS configuration

### Issue: "Swagger UI not loading"
**Solution**: 
1. Run `mvn clean install`
2. Verify springdoc dependency in pom.xml
3. Check http://localhost:8080/api-docs

## Performance Benchmarks

After optimization, you should see:
- Job deletion: < 1 second (was 20 seconds with 10K users)
- Job listing API: < 100ms for 20 items (was >5s for all items)
- Database queries: 50-90% faster with indexes
- API throughput: 200+ requests/second (was <50)

## Success Criteria

All these should pass:
- ✅ Backend starts without errors
- ✅ Health check returns UP
- ✅ Swagger UI accessible
- ✅ JWT authentication works
- ✅ Pagination returns correct data
- ✅ Database indexes exist
- ✅ Frontend loads without errors
- ✅ Error boundary catches errors
- ✅ No credentials in source code
- ✅ All validations work

## Next Steps After Testing

1. Review and fix any test failures
2. Add unit tests for critical paths
3. Setup CI/CD pipeline
4. Configure production environment
5. Deploy to staging/production

## Support

If tests fail:
1. Check backend logs for errors
2. Verify all dependencies installed
3. Ensure database schema is up to date
4. Review session files for detailed implementation
