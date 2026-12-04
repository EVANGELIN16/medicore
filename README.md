# MediCore — Hospital Management System

MediCore is a full-stack hospital management application designed to demonstrate modern web development, REST API integration, database management, automated testing and DevOps practices.

## Live Demo

- Application: https://medicore-nu-five.vercel.app
- GitHub: https://github.com/EVANGELIN16/medicore

## Key Features

- Interactive dashboard with real-time database statistics
- Patient management
- Doctor management
- Department management
- Appointment booking and management
- Doctor appointment conflict validation
- Session-based authentication
- Role-based access control
- Persistent hospital settings
- Light and dark themes
- Responsive user interface
- Appointment email notifications
- Appointment reminder processing
- Relational database integrity

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| UI | Ant Design, Tailwind CSS |
| Backend | Node.js, Express |
| Database | PostgreSQL |
| Authentication | Express Session, bcrypt |
| Email | Resend |
| Component Development | Storybook |
| Testing | Playwright, ESLint |
| Containerisation | Docker, Docker Compose |
| Orchestration | Kubernetes |
| Reverse Proxy | Nginx |
| CI/CD | GitHub Actions |
| Deployment | Vercel, Render, Neon |

## Architecture

MediCore follows a monorepo architecture with separate frontend and backend applications managed through npm workspaces.

The React frontend communicates with the Express backend through REST APIs. PostgreSQL provides persistent relational data storage, including user sessions.

## Local Development

Prerequisites:

- Node.js
- npm
- PostgreSQL
- Git

Clone the repository:

```bash
git clone https://github.com/EVANGELIN16/medicore.git
cd medicore
npm install
```

Configure the backend environment variables and execute the SQL migrations in `apps/api/sql` in numerical order.

Start the backend:

```bash
cd apps/api
npm run dev
```

Start the frontend in a separate terminal:

```bash
cd apps/web
npm run dev
```

## Environment Variables

Backend configuration includes:

- PORT
- DATABASE_URL
- CLIENT_URL
- SESSION_SECRET
- EMAIL_ENABLED
- EMAIL_MODE
- RESEND_API_KEY
- EMAIL_FROM
- EMAIL_TEST_RECIPIENT

Sensitive credentials must be stored securely and must not be committed to GitHub.

## Testing and Quality Assurance

```bash
npm run lint
npm run typecheck
npm run build
npm run test:e2e
```

The project includes automated end-to-end tests covering authentication, dashboard functionality and hospital management workflows.

## Storybook

```bash
cd apps/web
npm run storybook
```

Reusable UI components are documented and developed independently using Storybook.

## Docker Deployment

```bash
docker compose --env-file .env.docker up -d --build
```

The application also includes Kubernetes deployment manifests for local container orchestration.

## CI/CD Pipeline

GitHub Actions automates dependency installation, linting, type checking, application builds, Storybook builds and end-to-end testing.

## Cloud Deployment

- Frontend: Vercel
- Backend: Render
- Database: Neon PostgreSQL

## Future Enhancements

- Verified-domain patient email delivery
- Reliable cloud-based reminder scheduling
- Patient archiving and restoration
- Expanded role-based permissions
- Read-only demonstration access
- Frontend bundle optimisation

## Disclaimer

MediCore is an educational and portfolio demonstration project. It is not intended for clinical use or storing real patient information. Email delivery is intended for testing unless a verified sender domain is configured.

## Developer

Evangelin

Software Developer | React | TypeScript | Full-Stack Development