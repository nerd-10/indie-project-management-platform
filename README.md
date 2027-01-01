
# Indie Project Management Platform (IPMP)

A lightweight project management platform designed to help indie game developers organize projects and tasks without the complexity of larger project management tools.

IPMP is a portfolio project built with Python and FastAPI, with a focus on backend engineering fundamentals, REST API design, database management, authentication, authorization, and automated testing.

## Live Demo

**Try IPMP:** https://indie-project-management-platform.pages.dev/

- **Backend API:** https://indie-project-management-platform.onrender.com
- **API Documentation:** https://indie-project-management-platform.onrender.com/docs
- **Health Check:** https://indie-project-management-platform.onrender.com/health

**Note:** The backend runs on Render's free tier. After a period of inactivity, the first request may take a little longer while the service starts.

## Project Status

**MVP implemented and deployed — production verification in progress.**

The core backend and frontend workflows are implemented and deployed. Automated backend tests are passing, the production database migration has been applied, and the main production workflows have been manually verified.

## Features

### Authentication and user management

- User registration and login.
- Password hashing using Argon2id.
- JWT-based authentication.
- Access token expiration.
- Current authenticated user endpoint.
- Logout and frontend session handling.
- Normalized email addresses and duplicate-email protection.

### Project management

- Create, view, update, and delete projects.
- Project ownership enforced through authentication.
- Project data isolated between users.
- Paginated project listing.

### Task management

- Create, view, and update tasks.
- Tasks belong to projects.
- Task status management:
  - `todo`
  - `in_progress`
  - `done`
- Task editing and status updates.
- Project-based task authorization.
- Paginated task listing.

### API and application infrastructure

- Versioned REST API under `/api/v1`.
- Pydantic request and response validation.
- Centralized exception handling.
- Consistent API error responses.
- Request ID generation and response headers.
- Database migrations using Alembic.
- Automated unit and integration tests.
- API documentation through FastAPI and Swagger UI.

### Frontend

- Minimal HTML, CSS, and vanilla JavaScript interface.
- Registration and login workflows.
- Project and task management interface.
- Task status and editing workflows.
- Client-side session handling.
- API communication through a shared request module.

## Technology Stack

| Area | Technology |
|---|---|
| Language | Python |
| Backend | FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Migrations | Alembic |
| Validation | Pydantic |
| Authentication | JWT |
| Password hashing | Argon2id |
| Testing | pytest |
| HTTP testing | HTTPX |
| Code quality | Ruff |
| Frontend | HTML, CSS, JavaScript |
| Version control | Git and GitHub |

## Architecture

The backend follows a layered structure that separates HTTP handling, business logic, data models, and validation.

```text
Client
  |
  v
FastAPI Application
  |
  +-- API Routes
  |     +-- Authentication
  |     +-- Projects
  |     +-- Tasks
  |
  +-- Dependencies
  |     +-- Authentication
  |     +-- Database Session
  |
  +-- Services
  |     +-- Authentication
  |     +-- Projects
  |     +-- Tasks
  |
  +-- SQLAlchemy Models
  |
  v
PostgreSQL
```

The frontend communicates with the backend through HTTP requests.

Business logic is kept in service modules rather than being placed entirely inside route handlers.

## Database Design

The MVP uses three primary application entities.

| Entity | Description |
|---|---|
| Users | Registered application accounts |
| Projects | Projects owned by users |
| Tasks | Tasks belonging to projects |

### Relationships

- One user can own multiple projects.
- Each project belongs to one user.
- One project can contain multiple tasks.
- Each task belongs to one project.
- Deleting a project cascades to its associated tasks.

Tasks inherit access restrictions from their parent project. Users cannot access another user's projects or their associated tasks.

Database schema changes are managed through Alembic migrations.

## Security

The application includes the following security measures:

- Argon2id password hashing.
- JWT bearer-token authentication.
- Configurable access-token expiration.
- Authentication dependencies for protected endpoints.
- Ownership checks for project and task operations.
- Validation of request payloads.
- Rejection of client-supplied ownership fields.
- Generic responses for unexpected server errors.
- Request IDs for correlating errors with server logs.
- Environment-based configuration for sensitive settings.

The frontend keeps the access token in JavaScript memory rather than persistent browser storage. Refreshing the page therefore requires authentication again.

**Current limitations:** The application uses a process-local rate limiter. This is suitable for the current single-process MVP but is not a distributed rate-limiting solution.

## Project Structure

```text
indie-project-management-platform/
|
+-- app/
|   +-- api/
|   |   +-- v1/
|   |   |   +-- auth.py
|   |   |   +-- projects.py
|   |   |   +-- tasks.py
|   |   +-- exception_handlers.py
|
|   +-- core/
|   |   +-- config.py
|   |   +-- exceptions.py
|   |   +-- rate_limiter.py
|   |   +-- security.py
|
|   +-- db/
|   |   +-- base.py
|   |   +-- session.py
|
|   +-- dependencies/
|   +-- middleware/
|   +-- models/
|   +-- schemas/
|   +-- services/
|   +-- main.py
|
+-- alembic/
|   +-- versions/
|
+-- frontend/
|   +-- index.html
|   +-- css/
|   +-- js/
|
+-- tests/
|   +-- integration/
|   +-- unit/
|
+-- scripts/
+-- .env.example
+-- alembic.ini
+-- pyproject.toml
+-- README.md
```

## Getting Started

### Prerequisites

Install the following:

- Python 3.13 or newer.
- PostgreSQL.
- Git.

The commands below use PowerShell on Windows.

### 1. Clone the repository

```powershell
git clone https://github.com/nerd-10/indie-project-management-platform.git

cd indie-project-management-platform
```

### 2. Create a virtual environment

```powershell
python -m venv .venv
```

Activate it:

```powershell
.\.venv\Scripts\Activate.ps1
```

### 3. Install dependencies

Install the application and development dependencies:

```powershell
python -m pip install -e ".[dev]"
```

### 4. Configure environment variables

Create your local environment file:

```powershell
Copy-Item .env.example .env
```

Update `.env` with your PostgreSQL credentials and a secure JWT secret.

Example configuration:

```dotenv
DATABASE_URL=postgresql+psycopg://indie_pm_app:your_database_password@localhost:5432/indie_pm_db
JWT_SECRET_KEY=replace_with_a_secure_random_secret
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=15
```

Generate a strong secret rather than using the example placeholder:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Keep `.env` private. Never commit real database credentials or JWT secrets to Git.

### 5. Configure PostgreSQL

Create an application role and database using a PostgreSQL administrator account.

Example SQL:

```sql
CREATE ROLE indie_pm_app WITH LOGIN PASSWORD 'your_database_password';

CREATE DATABASE indie_pm_db OWNER indie_pm_app;
```

Run these commands once using a PostgreSQL administrator account. If the role or database already exists, do not run the corresponding creation command again.

Use a secure password and keep it consistent with your `.env` configuration.

### 6. Apply database migrations

Run:

```powershell
python -m alembic upgrade head
```

This creates the database schema using the project's migration history.

### 7. Start the backend

From the project root:

```powershell
python -m uvicorn app.main:app --reload
```

The API will be available at:

```text
http://127.0.0.1:8000
```

Health endpoint:

```text
http://127.0.0.1:8000/health
```

Interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

### 8. Start the frontend

Open a second PowerShell terminal.

Navigate to the frontend directory:

```powershell
cd frontend
```

Start the development server:

```powershell
python -m http.server 5500
```

Open:

```text
http://127.0.0.1:5500
```

The backend CORS configuration currently allows the local frontend origin `http://127.0.0.1:5500`.

## API Overview

The API uses the `/api/v1` prefix.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/v1/auth/register` | Register a user |
| POST | `/api/v1/auth/login` | Authenticate a user |
| GET | `/api/v1/auth/me` | Retrieve the authenticated user |
| GET | `/health` | Application health check |

Project and task endpoints provide the corresponding supported operations and pagination.

For local development, use the interactive documentation at:

```text
http://127.0.0.1:8000/docs
```

For the deployed API, use:

https://indie-project-management-platform.onrender.com/docs

Protected endpoints require a valid JWT bearer token.

## Testing

The project uses pytest for unit and integration testing.

Run the complete test suite:

```powershell
python -m pytest
```

Run tests with verbose output:

```powershell
python -m pytest -v
```

Run a specific test module:

```powershell
python -m pytest tests/test_exception_handlers.py -v
```

### Test database

Integration tests use a separate PostgreSQL database named `indie_pm_test_db`.

Create it once using a PostgreSQL administrator account:

```sql
CREATE DATABASE indie_pm_test_db OWNER indie_pm_app;
```

The test suite uses this separate database and must never target the development or production database.

The test configuration derives this database name from the configured `indie_pm_db` URL and checks the target database before connecting.

Do not manually point test configuration at your development or production database.

### Additional quality checks

```powershell
python -m ruff check .
python -m pip check
python -m alembic check
git diff --check
```

## Database Backup and Restoration

PostgreSQL custom-format backups can be created using `pg_dump`.

Ensure the PostgreSQL `bin` directory is available in your system PATH so that `pg_dump` and `pg_restore` can be executed.

Example:

```powershell
pg_dump -h localhost -p 5432 -U indie_pm_app -d indie_pm_db -F c -f ipmp_backup.dump
```

Inspect the backup archive:

```powershell
pg_restore --list .\ipmp_backup.dump
```

Restore into an existing, empty database:

```powershell
pg_restore -h localhost -p 5432 -U indie_pm_app -d indie_pm_restore_test_db --no-owner .\ipmp_backup.dump
```

Verify restored records and migration state before treating a restoration as successful.

Database backup files may contain user information and password hashes. Store them securely and do not commit them to Git.

## Current Limitations

The current MVP intentionally focuses on the essential workflows for individual indie developers.

The following features are outside the current scope:

- Individual task deletion.
- Team collaboration and role management.
- Task assignment.
- Comments and discussions.
- File uploads.
- Notifications.
- Real-time collaboration.
- Activity history.
- Advanced analytics.
- Distributed rate limiting.

These features can be considered in future iterations when justified by actual user needs.

## Future Improvements

Potential improvements after MVP release include:

- Expanded browser and end-to-end testing.
- Improved frontend accessibility and responsive behavior.
- Further production hardening and operational monitoring.
- Team collaboration and basic roles.
- Task assignment and comments.

## Author and Repository

**Repository:** [github.com/nerd-10/indie-project-management-platform](https://github.com/nerd-10/indie-project-management-platform)

Built as a practical backend engineering and portfolio project, with an emphasis on maintainability, security, testing, and understanding the fundamentals behind a production-oriented web application.
