# DevPulse – Incident Monitoring and Service Management Platform

DevPulse is a MERN-stack web application designed to monitor registered services, manage incidents, assign incidents to developers, and track incident resolution through an activity timeline.

It provides role-based access for administrators and developers, helping teams organize service health and incident response from one dashboard.

## Features

### 1. Authentication and Authorization
- User registration and login.
- JWT-based authentication.
- Protected API routes.
- Admin and Developer roles.
- Role-based access control.

### 2. Service Management
- Create, view, update, and delete services (Admin).
- Monitor service health.
- Track Operational, Degraded, and Down statuses.
- Search and filter services.

### 3. Incident Management
- Create and view incidents.
- Set incident severity: Critical, High, Medium, and Low.
- Track incident statuses: Open, Investigating, Resolved, and Closed.
- Assign incidents to developers (Admin).
- Update incident status.
- Add notes and maintain an activity timeline.

### 4. Dashboard
- Total incident count.
- Open incident count.
- Critical incident count.
- Operational service count.
- Recent incidents.
- Service health overview.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Token (JWT), bcryptjs |
| API Testing | Postman |
| Development | VS Code, npm |

## Project Architecture

```text
DevPulse/
│
├── client/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── pages/
│       ├── services/
│       │   └── api.js
│       ├── App.jsx
│       ├── App.css
│       ├── index.css
│       └── main.jsx
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js and npm.
- MongoDB Atlas account or a local MongoDB instance.
- Git.

### 1. Clone the repository

```bash
git clone https://github.com/Swathipodugu/DevPulse.git
cd DevPulse
```

### 2. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=your_token_expiry
```

Replace the example values with your own credentials. Never commit `.env` files.

### 3. Start the backend

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

Health endpoint:

```text
http://localhost:5000/api/health
```

### 4. Configure the frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## API Overview

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /auth/register | Register a user |
| POST | /auth/login | Authenticate a user |
| GET | /auth/me | Get current user |
| GET | /services | Get all services |
| GET | /services/:id | Get service details |
| POST | /services | Create a service |
| PUT | /services/:id | Update a service |
| PATCH | /services/:id/status | Update service status |
| DELETE | /services/:id | Delete a service |
| GET | /users/developers | Get developers |
| GET | /incidents | Get incidents |
| POST | /incidents | Create an incident |
| GET | /incidents/:id | Get incident details |
| PATCH | /incidents/:id/assign | Assign an incident |
| PATCH | /incidents/:id/status | Update incident status |
| GET | /incidents/:id/activities | Get incident activity |
| POST | /incidents/:id/activities | Add an activity note |
| DELETE | /incidents/:id | Delete an incident |

Protected endpoints require a JWT Bearer token. Administrative endpoints require the appropriate role.

## Testing and Validation

The following workflows have been tested during development:

- Admin and Developer login.
- JWT authentication and protected API access.
- Service creation, retrieval, updating, and deletion.
- Role-based service management restrictions in the frontend.
- Incident creation and status updates.
- Developer assignment to incidents.
- Activity note creation.
- Dashboard statistics and service health display.

API requests were tested using Postman, and MongoDB operations were verified through application responses.

## Screenshots and Demonstration

Screenshots of the following application areas can be added here:

- Login page.
- Admin dashboard.
- Developer dashboard.
- Service management page.
- Incident list.
- Incident details and activity timeline.

Store screenshots in a `docs/screenshots/` directory and add their Markdown image links here.

## AI Development Tool – Code0

The assessment required the use of the Code0 VS Code extension.

The following section should document actual Code0 interactions performed during development. For each activity, include:

1. Development task given to Code0.
2. How Code0 assisted.
3. What was independently checked.
4. Final result.

**Important:** Add only activities actually performed using Code0. Do not present work done using other tools as Code0 usage.

## Known Limitations

- Service creation, editing, and deletion are restricted to administrators.
- Developer assignment is restricted to administrators.
- The application currently requires a running backend and MongoDB connection.
- Production deployment and configuration must be completed separately.

## Author

**Swathi Podugu**

GitHub: https://github.com/Swathipodugu

## Project Repository

https://github.com/Swathipodugu/DevPulse
## Application Screenshots

### Admin Dashboard
![Admin Dashboard](docs/Screenshots/admin-dashboard.png.jpeg)

### Developer Dashboard
![Developer Dashboard](docs/Screenshots/developer-dashboard.png.jpeg)

### Services
![Services](docs/Screenshots/services.png.jpeg)

### Incidents
![Incidents](docs/Screenshots/incidents.png.jpeg)

### Incident Details
![Incident Details](docs/Screenshots/incident-details.png.jpeg)