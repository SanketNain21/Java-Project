# NaukriPoint Deployment Checklist

## Pre-Deployment Verification

### Backend
- [ ] All dependencies in pom.xml are correct
- [ ] .env file configured with production credentials
- [ ] JWT_SECRET is strong (minimum 256 bits)
- [ ] Database migrations ready (if using Flyway)
- [ ] Health checks respond correctly
- [ ] Swagger documentation accessible
- [ ] All tests pass (when written)
- [ ] Logging configured properly
- [ ] No hardcoded credentials in code

### Frontend
- [ ] Environment variables configured
- [ ] API endpoints point to correct backend
- [ ] Error boundary component working
- [ ] All dependencies up to date
- [ ] Build completes successfully
- [ ] No console errors in production build

### Database
- [ ] All indexes created
- [ ] Connection pool configured
- [ ] SSL enabled for production
- [ ] Backup strategy in place
- [ ] Schema migrations tested

### Security
- [ ] JWT authentication working
- [ ] CORS configured for production domain
- [ ] Input validation on all endpoints
- [ ] Path traversal protection enabled
- [ ] Rate limiting configured (when implemented)
- [ ] HTTPS enforced in production

### Performance
- [ ] Pagination implemented on all list endpoints
- [ ] Database queries optimized
- [ ] N+1 queries eliminated
- [ ] Caching configured (when implemented)
- [ ] Scheduled tasks running at correct intervals
- [ ] Connection pooling optimized

## Deployment Steps

### 1. Backend Deployment
```bash
# Build
mvn clean package -DskipTests

# Run with production profile
java -jar target/naukri-point-backend-1.0.0.jar --spring.profiles.active=prod
```

### 2. Frontend Deployment
```bash
# Build
npm run build

# Serve dist folder with nginx or similar
```

### 3. Database Setup
```sql
-- Create database
CREATE DATABASE IF NOT EXISTS naukripoint;

-- Run migrations (if using Flyway)
-- Otherwise, let Hibernate create schema
```

### 4. Environment Configuration
Ensure these environment variables are set:
- DB_HOST
- DB_PORT
- DB_NAME
- DB_USERNAME
- DB_PASSWORD
- JWT_SECRET
- JWT_EXPIRATION_MS
- MAIL_USERNAME
- MAIL_PASSWORD
- CORS_ALLOWED_ORIGINS
- SERVER_PORT

### 5. Health Check Verification
```bash
curl https://your-domain.com/actuator/health
```

### 6. Smoke Tests
- [ ] Can register new user
- [ ] Can login and receive JWT
- [ ] Can browse jobs
- [ ] Can create job (authenticated)
- [ ] Can apply to job
- [ ] File upload works
- [ ] Email notifications sent

## Post-Deployment

### Monitoring
- [ ] Setup application monitoring
- [ ] Configure log aggregation
- [ ] Setup alerting for errors
- [ ] Monitor performance metrics
- [ ] Track API usage

### Documentation
- [ ] Update API documentation
- [ ] Document deployment process
- [ ] Create runbooks for common issues
- [ ] Document environment setup

### Optimization
- [ ] Enable Redis caching
- [ ] Configure CDN for static assets
- [ ] Setup database read replicas
- [ ] Enable gzip compression
- [ ] Optimize images

## Rollback Plan

If deployment fails:
1. Revert to previous version
2. Check logs for errors
3. Verify database schema
4. Test in staging environment
5. Fix issues and redeploy

## Support Contacts

- Backend issues: Check backend logs
- Frontend issues: Check browser console
- Database issues: Check connection settings
- Authentication issues: Verify JWT configuration
