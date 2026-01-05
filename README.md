# Quiz API

A RESTful API for managing quizzes, questions, answers, and hints built with NestJS, TypeORM, and PostgreSQL.

## Features

- 🔐 JWT Authentication
- 👥 User Role Management (Admin/User)
- 📝 Quiz Management (CRUD)
- 💡 Hint System with Resource Management
- ⏱️ Time and Attempt Limits
- 📚 Swagger Documentation (Separate for Admin and User)
- 🐳 Docker Support
- ✅ Input Validation
- 🛡️ Error Handling
- 📊 Standardized API Responses

## Prerequisites

- Node.js (v20 or higher)
- pnpm (or npm/yarn)
- PostgreSQL (v16 or higher)
- Docker & Docker Compose (optional)

## Installation

### Option 1: Local Development (Without Docker)

1. **Clone the repository**
```bash
git clone <repository-url>
cd quiz
```

2. **Install dependencies**
```bash
pnpm install
```

3. **Create environment file**
```bash
cp .env.example .env
```

4. **Configure environment variables**
Edit `.env` file with your configuration:
```env
# Application
PORT=3000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=quiz
DB_LOGGING=false

# JWT
JWT_SECRET=your-secret-key-here
```

5. **Start PostgreSQL database**
Make sure PostgreSQL is running on your machine.

6. **Run database migrations**
The application uses TypeORM synchronize in development mode, so tables will be created automatically.

7. **Start the application**
```bash
# Development mode (with hot reload)
pnpm run start:dev

# Production mode
pnpm run build
pnpm run start:prod
```

### Option 2: Docker (Recommended)

1. **Create environment file**
```bash
cp .env.example .env
```

2. **Edit `.env` file** with your configuration (see above)

3. **Start services**
```bash
docker-compose up -d
```

This will start:
- PostgreSQL database
- NestJS application

4. **View logs**
```bash
# Application logs
docker-compose logs -f app

# Database logs
docker-compose logs -f postgres
```

## Available Scripts

```bash
# Development
pnpm run start:dev    # Start in watch mode

# Production
pnpm run build        # Build the project
pnpm run start:prod   # Start in production mode

# Testing
pnpm run test         # Run unit tests
pnpm run test:e2e     # Run e2e tests
pnpm run test:cov     # Run tests with coverage

# Code Quality
pnpm run lint         # Run ESLint
pnpm run format       # Format code with Prettier
```

## Docker Commands

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# Rebuild after changes
docker-compose up -d --build

# Remove volumes (clean database)
docker-compose down -v

# View logs
docker-compose logs -f app
docker-compose logs -f postgres
```

## Access Points

- **API Base URL**: http://localhost:3000
- **Swagger (User/Public)**: http://localhost:3000/api
- **Swagger (Admin)**: http://localhost:3000/api/admin
- **PostgreSQL**: localhost:5432

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Application port | `3000` |
| `NODE_ENV` | Environment (development/production) | `development` |
| `DB_HOST` | Database host | `localhost` |
| `DB_PORT` | Database port | `5432` |
| `DB_USERNAME` | Database username | `postgres` |
| `DB_PASSWORD` | Database password | `postgres` |
| `DB_NAME` | Database name | `quiz` |
| `DB_LOGGING` | Enable SQL logging | `false` |
| `JWT_SECRET` | JWT secret key | **Required** |

## API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `GET /auth/me` - Get current user (Protected)

### Quiz (User/Public)
- `GET /quiz` - Get all quizzes (Public)
- `GET /quiz/:id` - Get quiz by ID (Protected)
- `POST /quiz/:id/answer` - Answer quiz (Protected)
- `POST /quiz/:id/buy-hint/:hintId` - Buy hint (Protected)

### Quiz Admin
- `POST /admin/quiz` - Create quiz (Admin)
- `GET /admin/quiz` - Get all quizzes (Admin)
- `GET /admin/quiz/:id` - Get quiz by ID (Admin)
- `PUT /admin/quiz/:id` - Update quiz (Admin)
- `DELETE /admin/quiz/:id` - Delete quiz (Admin)
- `POST /admin/quiz/:id/hints` - Create hint (Admin)
- `GET /admin/quiz/:id/hints` - Get all hints (Admin)
- `GET /admin/quiz/:id/hints/:hintId` - Get hint by ID (Admin)
- `PUT /admin/quiz/:id/hints/:hintId` - Update hint (Admin)
- `DELETE /admin/quiz/:id/hints/:hintId` - Delete hint (Admin)

### Users Admin
- `POST /admin/users` - Create user (Admin)
- `GET /admin/users` - Get all users (Admin)
- `GET /admin/users/:id` - Get user by ID (Admin)
- `PUT /admin/users/:id` - Update user (Admin)
- `DELETE /admin/users/:id` - Delete user (Admin)

## Project Structure

```
src/
├── common/              # Shared utilities
│   ├── decorators/      # Custom decorators
│   ├── filters/         # Exception filters
│   ├── interceptors/    # Response interceptors
│   └── middleware/      # Custom middleware
├── config/              # Configuration files
│   ├── database.config.ts
│   └── swagger.config.ts
├── modules/
│   ├── app/             # App module
│   ├── auth/            # Authentication module
│   ├── quiz/            # Quiz module
│   └── users/           # Users module
└── main.ts              # Application entry point
```

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. After registering or logging in, you'll receive an access token that should be included in subsequent requests:

```
Authorization: Bearer <your-token>
```

## User Roles

- **USER**: Can view quizzes, answer questions, and buy hints
- **ADMIN**: Full access including quiz and user management

## Features Explained

### Quiz System
- Quizzes can have time limits and maximum attempt counts
- Users can purchase hints using resources (coins, gems, points)
- Answers are validated and user progress is tracked

### Hint System
- Hints can be purchased with different resource types
- Purchased hints are stored in user quiz records
- Unpurchased hints show metadata but hide the hint text

### Time Control
- When a user views a quiz, the start time is recorded
- Time limit is enforced when submitting answers
- Users cannot answer after the time limit expires

### Resource Management
- Users have resources (coins, gems, points)
- Hints cost specific amounts of specific resources
- Resources are deducted when purchasing hints

## Testing

### Using Swagger
1. Open http://localhost:3000/api (for user endpoints)
2. Open http://localhost:3000/api/admin (for admin endpoints)
3. Register/Login to get a JWT token
4. Click "Authorize" and enter your token
5. Test endpoints directly from Swagger UI

### Using Postman/curl
1. Register or login to get a token
2. Include token in headers: `Authorization: Bearer <token>`
3. Make requests to endpoints

## Error Handling

All errors follow a standardized format:
```json
{
  "statusCode": 400,
  "timestamp": "2024-01-01T12:00:00.000Z",
  "path": "/quiz/123",
  "method": "POST",
  "message": "Error message",
  "error": "Bad Request"
}
```

## Response Format

All successful responses follow a standardized format:
```json
{
  "statusCode": 200,
  "message": "Success",
  "data": {...},
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

## Database

The application uses PostgreSQL with TypeORM. In development mode, `synchronize` is enabled, which automatically creates/updates database schema. **Disable this in production** and use migrations instead.

## Security Notes

- Passwords are hashed using Argon2
- JWT tokens expire after 24 hours
- Input validation is enforced on all endpoints
- Role-based access control (RBAC) is implemented
- SQL injection protection via TypeORM

## Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running
- Check database credentials in `.env`
- Verify database exists

### Port Already in Use
- Change `PORT` in `.env`
- Or stop the process using port 3000

### Docker Issues
- Ensure Docker is running
- Check logs: `docker-compose logs -f app`
- Rebuild: `docker-compose up -d --build`

## License

UNLICENSED

## Support

For issues and questions, please open an issue in the repository.
