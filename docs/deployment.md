# Deployment Guide

## Overview

This guide covers deploying ElectThemNOW! to production using Docker and various hosting platforms.

## Prerequisites

- Docker and Docker Compose
- PostgreSQL database
- Redis instance
- Domain name with SSL certificate
- API keys for external services

## Environment Variables

Create a `.env` file with the following variables:

```bash
# Application
ENVIRONMENT=production
SECRET_KEY=your-super-secure-secret-key-here

# Database
DATABASE_URL=postgresql://username:password@host:port/database

# Redis
REDIS_URL=redis://host:port/db

# API Keys
FIVETHIRTYEIGHT_API_KEY=your-key-here
MAPBOX_TOKEN=your-mapbox-token

# Auth (if using Auth0)
REACT_APP_AUTH_DOMAIN=your-auth0-domain
REACT_APP_AUTH_CLIENT_ID=your-auth0-client-id

# External URLs
REACT_APP_API_URL=https://api.yourdomain.com
```

## Docker Deployment

### 1. Build and Start Services

```bash
# Clone the repository
git clone https://github.com/your-username/ElectThemNOW.git
cd ElectThemNOW

# Create environment file
cp .env.example .env
# Edit .env with your production values

# Build and start all services
docker-compose -f docker-compose.prod.yml up -d
```

### 2. Initialize Database

```bash
# Run database migrations
docker-compose exec backend alembic upgrade head

# Seed initial data (optional)
docker-compose exec backend python scripts/seed_data.py
```

### 3. Verify Deployment

```bash
# Check service status
docker-compose ps

# View logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f scraper
```

## Cloud Platform Deployment

### Railway

[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new/template/your-template-id)

1. Click the "Deploy on Railway" button
2. Connect your GitHub repository
3. Configure environment variables
4. Deploy!

### Render

1. Connect your GitHub repository to Render
2. Create a new Web Service for the backend
3. Create a Static Site for the frontend
4. Configure environment variables
5. Deploy

### DigitalOcean App Platform

1. Create a new App from your GitHub repository
2. Configure the build settings:
   - **Backend**: Python, Auto-deploy on push
   - **Frontend**: Node.js, Auto-deploy on push
3. Add a managed database (PostgreSQL)
4. Add a managed Redis instance
5. Configure environment variables
6. Deploy

### AWS (ECS + RDS)

1. **Database Setup**:
   ```bash
   # Create RDS PostgreSQL instance
   aws rds create-db-instance \
     --db-instance-identifier electthemnow-prod \
     --db-instance-class db.t3.micro \
     --engine postgres \
     --master-username admin \
     --master-user-password your-password \
     --allocated-storage 20
   ```

2. **Container Setup**:
   ```bash
   # Build and push images to ECR
   aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin 123456789012.dkr.ecr.us-east-1.amazonaws.com
   
   docker build -t electthemnow-backend ./backend
   docker tag electthemnow-backend:latest 123456789012.dkr.ecr.us-east-1.amazonaws.com/electthemnow-backend:latest
   docker push 123456789012.dkr.ecr.us-east-1.amazonaws.com/electthemnow-backend:latest
   ```

3. **ECS Service**:
   ```json
   {
     "family": "electthemnow-backend",
     "networkMode": "awsvpc",
     "requiresCompatibilities": ["FARGATE"],
     "cpu": "256",
     "memory": "512",
     "containerDefinitions": [
       {
         "name": "backend",
         "image": "123456789012.dkr.ecr.us-east-1.amazonaws.com/electthemnow-backend:latest",
         "portMappings": [
           {
             "containerPort": 8000,
             "protocol": "tcp"
           }
         ],
         "environment": [
           {
             "name": "DATABASE_URL",
             "value": "postgresql://admin:password@your-rds-endpoint:5432/electthemnow"
           }
         ]
       }
     ]
   }
   ```

## SSL/TLS Configuration

### Using Nginx Reverse Proxy

```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /path/to/your/certificate.crt;
    ssl_certificate_key /path/to/your/private.key;

    # Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Backend API
    location /api/ {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Using Cloudflare

1. Add your domain to Cloudflare
2. Update DNS records to point to your server
3. Enable SSL/TLS (Full or Full Strict)
4. Configure page rules for caching

## Monitoring and Logging

### Application Monitoring

```bash
# Add monitoring with Prometheus
docker-compose -f docker-compose.monitoring.yml up -d

# Access Grafana dashboard
open http://localhost:3001
```

### Log Aggregation

```bash
# Forward logs to external service
docker run -d \
  --name=log-forwarder \
  --volume=/var/lib/docker/containers:/var/lib/docker/containers:ro \
  --volume=/var/run/docker.sock:/var/run/docker.sock \
  logdna/logdna-agent:latest
```

### Health Checks

```bash
# API health check
curl https://api.yourdomain.com/api/v1/health

# Database health check
docker-compose exec backend python -c "
from app.database import engine
try:
    engine.execute('SELECT 1')
    print('Database: OK')
except Exception as e:
    print(f'Database: ERROR - {e}')
"
```

## Backup and Recovery

### Database Backups

```bash
# Daily backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="electthemnow_backup_$DATE.sql"

# Create backup
docker-compose exec -T postgres pg_dump -U postgres -d electthemnow > $BACKUP_FILE

# Upload to S3 (optional)
aws s3 cp $BACKUP_FILE s3://your-backup-bucket/database/

# Clean up old backups (keep last 7 days)
find . -name "electthemnow_backup_*.sql" -mtime +7 -delete
```

### Application Backups

```bash
# Backup application data
tar -czf app_backup_$(date +%Y%m%d).tar.gz \
  logs/ \
  scraper/data/ \
  .env
```

## Scaling

### Horizontal Scaling

```yaml
# docker-compose.scale.yml
version: '3.8'
services:
  backend:
    deploy:
      replicas: 3
  
  scraper:
    deploy:
      replicas: 2
      
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
    depends_on:
      - backend
```

### Load Balancing

```nginx
upstream backend_servers {
    server backend_1:8000;
    server backend_2:8000;
    server backend_3:8000;
}

server {
    location /api/ {
        proxy_pass http://backend_servers;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## Performance Optimization

### Caching

```python
# Redis caching configuration
CACHES = {
    'default': {
        'BACKEND': 'django_redis.cache.RedisCache',
        'LOCATION': 'redis://127.0.0.1:6379/1',
        'OPTIONS': {
            'CLIENT_CLASS': 'django_redis.client.DefaultClient',
        },
        'TIMEOUT': 300,  # 5 minutes
    }
}
```

### CDN Configuration

```bash
# CloudFront distribution
aws cloudfront create-distribution \
  --distribution-config file://cloudfront-config.json
```

## Security

### Environment Security

```bash
# Restrict file permissions
chmod 600 .env
chown root:root .env

# Use secrets management
docker secret create db_password /path/to/password/file
```

### Network Security

```yaml
# docker-compose.security.yml
networks:
  frontend:
    driver: bridge
  backend:
    driver: bridge
    internal: true  # No external access

services:
  backend:
    networks:
      - backend
      - frontend
  
  database:
    networks:
      - backend  # Only accessible from backend
```

## Troubleshooting

### Common Issues

1. **Database Connection Failed**
   ```bash
   # Check database connectivity
   docker-compose exec backend python -c "
   from app.database import engine
   engine.execute('SELECT 1')
   "
   ```

2. **High Memory Usage**
   ```bash
   # Monitor resource usage
   docker stats
   
   # Restart services if needed
   docker-compose restart backend
   ```

3. **Scraper Not Running**
   ```bash
   # Check scraper logs
   docker-compose logs scraper
   
   # Manual scraper run
   docker-compose exec scraper python main.py --mode daily
   ```

### Support

For deployment issues:
- Email: [support@electthemnow.com](mailto:support@electthemnow.com)
- GitHub Issues: [https://github.com/electthemnow/issues](https://github.com/electthemnow/issues)
- Discord: [https://discord.gg/electthemnow](https://discord.gg/electthemnow)
