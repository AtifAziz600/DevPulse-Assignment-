# DevPulse - Internal Tech Issue & Feature Tracker

A collaborative platform for software teams to report bugs, suggest features, and coordinate resolutions.

## Live URL
https://devpulse-api.vercel.app

## Features
- User registration and authentication with JWT
- Role-based access control (contributor, maintainer)
- Create, read, update, and delete issues
- Filter issues by type (bug, feature_request) and status (open, in_progress, resolved)
- Sort issues by newest or oldest
- Password hashing with bcrypt

## Tech Stack
- Node.js (LTS 24.x)
- TypeScript
- Express.js
- PostgreSQL (NeonDB)
- bcrypt (password hashing)
- jsonwebtoken (JWT authentication)

## Setup Steps

1. Clone the repository
```bash
git clone https://github.com/yourusername/devpulse.git
cd devpulse
```

2. Install dependencies
```bash
npm install
```

3. Create `.env` file
```
PORT=5000
DATABASE_URL=your_postgres_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```

4. Run the development server
```bash
npm run dev
```

## API Endpoints

### Authentication
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | /api/auth/signup | Public | Register a new user |
| POST | /api/auth/login | Public | Login and receive JWT token |

### Issues
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | /api/issues | Authenticated | Create a new issue |
| GET | /api/issues | Public | Get all issues (supports sorting/filtering) |
| GET | /api/issues/:id | Public | Get single issue |
| PATCH | /api/issues/:id | Authenticated | Update an issue |
| DELETE | /api/issues/:id | Maintainer | Delete an issue |

### Query Parameters (GET /api/issues)
- `sort`: newest (default) or oldest
- `type`: bug or feature_request
- `status`: open, in_progress, or resolved

## Database Schema

### users table
| Field | Type | Description |
|-------|------|-------------|
| id | SERIAL (PK) | Auto-incrementing user ID |
| name | VARCHAR | Full name of user |
| email | VARCHAR (UNIQUE) | User login email |
| password | VARCHAR | Hashed password |
| role | VARCHAR | contributor or maintainer (default: contributor) |
| created_at | TIMESTAMP | Account creation timestamp |
| updated_at | TIMESTAMP | Last update timestamp |

### issues table
| Field | Type | Description |
|-------|------|-------------|
| id | SERIAL (PK) | Auto-incrementing issue ID |
| title | VARCHAR(150) | Issue title |
| description | TEXT | Issue description (min 20 chars) |
| type | VARCHAR | bug or feature_request |
| status | VARCHAR | open, in_progress, or resolved (default: open) |
| reporter_id | INTEGER | References users.id |
| created_at | TIMESTAMP | Issue creation timestamp |
| updated_at | TIMESTAMP | Last update timestamp |

## User Roles & Permissions

### Contributor
- Register and log in
- Create new issues
- View all issues
- Update own issue (only if status is open)

### Maintainer
- All contributor permissions
- Update any issue field
- Delete any issue
- Change issue workflow status independently