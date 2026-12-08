# Jan Sunwai - Public Grievance Redressal Tracker

React (Vite) frontend + Spring Boot (Java 17) backend + H2 database seeded with 180 realistic Tamil Nadu grievances.

## Features
- **Public board**: live stats, charts (status, category, monthly trend), searchable/filterable table, overdue flags.
- **File a grievance**: live smart classifier suggests category, department, priority and SLA while you type.
- **Track**: look up any ticket for a progress stepper and full history.
- **Officer desk**: sign in with the admin key, update status with a note, overdue items sorted first.
- **Privacy**: public views hide email/phone and mask the citizen name.

## Run
Backend (needs JDK 17+ and Maven):
    cd backend && mvn spring-boot:run        # http://localhost:8080 (H2 console: /h2-console)
Frontend (needs Node 18+):
    cd frontend && npm install && npm run dev  # http://localhost:5173

Admin key (demo): `admin123` - change `app.admin-key` in `backend/src/main/resources/application.properties`.

## Dataset
`dataset/generate_dataset.py` regenerates `backend/src/main/resources/data/grievances.csv`. To reseed, delete `backend/data/` and restart.

## API
POST /api/grievances | GET /api/grievances | GET /api/grievances/track/{ticket} | POST /api/classify | GET /api/stats | GET /api/categories
GET /api/admin/grievances | PUT /api/admin/grievances/{id}/status (header `X-Admin-Key`)
