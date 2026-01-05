# Docker Setup

## Quick Start

### 1. Create .env file
```bash
cp .env.example .env
```

Edit `.env` file with your configuration.

### 2. Start services
```bash
docker-compose up -d
```

This will start:
- PostgreSQL database
- NestJS application

## Commands

### Start services
```bash
docker-compose up -d
```

### Stop services
```bash
docker-compose down
```

### View logs
```bash
docker-compose logs -f app
docker-compose logs -f postgres
```

### Rebuild after changes
```bash
docker-compose up -d --build
```

### Remove volumes (clean database)
```bash
docker-compose down -v
```

## Access

- API: http://localhost:3000
- Swagger (User): http://localhost:3000/api
- Swagger (Admin): http://localhost:3000/api/admin
- PostgreSQL: localhost:5432

## Environment Variables

Copy `.env.example` to `.env` and update the values:

```bash
cp .env.example .env
```

Required environment variables are defined in `.env.example`.
