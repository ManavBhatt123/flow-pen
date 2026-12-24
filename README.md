# Flow Pen

<p align="center">
  <strong>A browser-based canvas for drawing, sketching, and visual thinking.</strong>
  <br />
  Create diagrams, connect ideas, and turn rough thoughts into structured visuals.
</p>

<p align="center">
  <a href="https://flow-pen.vercel.app">Live Demo</a> ·
  <a href="https://github.com/ManavBhatt123/flow-pen">Source Code</a>
</p>

---

## Overview

**Flow Pen** is an interactive, browser-based drawing and diagramming application designed to make visual thinking simple and intuitive.

It provides a canvas where users can create diagrams, sketch ideas, arrange visual elements, and build connected workflows. The interface combines a flexible drawing workspace with editing tools, object properties, and cloud-based board persistence.

Flow Pen supports two visual modes:

- **Sketch Mode** — for a more informal, hand-drawn visual style.
- **Clean Mode** — for a structured and minimal diagramming experience.

The application is built as a full-stack web application with a React frontend, an Express backend, PostgreSQL persistence, and Clerk authentication.

## Live Application

**Production:** https://flow-pen-git-main-manav2005bhatts-projects.vercel.app/

**Repository:** https://github.com/ManavBhatt123/flow-pen

---

## Features

### Drawing and diagramming

- Interactive canvas for creating visual diagrams.
- Freehand drawing.
- Geometric shape creation.
- Text elements.
- Connections between diagram elements.
- Arrow directions for connections.
- Object selection and multi-selection.
- Editable object properties.
- Customizable drawing colours.

### Editing experience

- Undo and redo with bounded history.
- Copy and paste for canvas elements.
- Keyboard shortcuts for common editing operations.
- Selection and deletion of individual elements.
- Properties panel for editing selected objects.

### Workspace

- Sketch Mode and Clean Mode.
- Dark and light themes.
- Top toolbar for primary actions.
- Bottom toolbar for drawing tools.
- Dedicated properties panel.
- PNG canvas export.

### Cloud functionality

- User authentication through Clerk.
- Create and manage boards.
- Open existing boards.
- Persist canvas nodes and connections.
- Automatic cloud saving while editing.
- Save status feedback in the editor.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript / JSX |
| Styling | Tailwind CSS |
| Canvas and diagramming | React Flow (`@xyflow/react`), HTML5 Canvas |
| Sketch rendering | Rough.js |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Database hosting | Neon |
| Authentication | Clerk |
| API communication | REST APIs, Fetch API |
| Frontend deployment | Vercel |
| Backend deployment | Render |
| Version control | Git, GitHub |

---

# System Architecture

Flow Pen follows a client-server architecture. The frontend manages the drawing experience and communicates with the backend through authenticated REST API requests. The backend handles board operations and interacts with the PostgreSQL database.

## High-level architecture

```mermaid
flowchart TB
    U["User"]
    subgraph CLIENT["Frontend — Vercel"]
        UI["React Application"]
        AUTH["Clerk Authentication"]
        EDITOR["Canvas Editor"]
        STATE["Canvas State<br/>Nodes and Edges"]
        UI --> AUTH
        UI --> EDITOR
        EDITOR --> STATE
    end

    subgraph SERVER["Backend — Render"]
        API["Express REST API"]
        MIDDLEWARE["Authentication Middleware"]
        ROUTES["Board Routes"]
        LOGIC["Board Operations"]
        API --> MIDDLEWARE
        MIDDLEWARE --> ROUTES
        ROUTES --> LOGIC
    end

    subgraph DATA["Database — Neon"]
        DB[("PostgreSQL")]
    end

    U --> UI
    AUTH -->|"Authentication token"| API
    STATE -->|"HTTPS REST requests"| API
    LOGIC -->|"Database queries"| DB
    DB -->|"Board data"| LOGIC
    LOGIC --> API
    API -->|"JSON response"| STATE
```

## Architecture components

### 1. Presentation layer — React

The frontend is responsible for the user interface and interactive drawing experience.

Its responsibilities include:

- Rendering the application and dashboard.
- Managing canvas interactions.
- Maintaining the current canvas state.
- Handling selection and editing operations.
- Displaying toolbars and properties.
- Communicating with the backend.

React Flow provides the node-and-edge diagramming foundation. The application uses React state to manage canvas elements and their updates.

### 2. Canvas and interaction layer

The editor is the core of Flow Pen.

It manages:

- Canvas nodes and edges.
- Drawing and selection tools.
- Object properties.
- Connection creation and editing.
- Undo and redo history.
- Copy and paste operations.
- Export functionality.

The canvas state is represented using two main collections:

- **Nodes:** visual elements such as shapes and text.
- **Edges:** connections between nodes.

This representation makes it possible to edit individual elements and persist the complete diagram as structured data.

### 3. Authentication layer — Clerk

Clerk provides user authentication.

The frontend obtains an authentication token and sends it to protected backend endpoints using the HTTP `Authorization` header:

`Authorization: Bearer <token>`

The backend uses Clerk's Express integration to process authentication and identify the authenticated user.

Protected board operations should enforce ownership checks so that users can access only their own boards.

### 4. Backend layer — Node.js and Express

The backend exposes REST endpoints for board management.

Its responsibilities include:

- Handling incoming API requests.
- Processing authentication middleware.
- Creating and retrieving boards.
- Updating board content.
- Renaming and deleting boards.
- Communicating with PostgreSQL.
- Returning structured JSON responses.

### 5. Database layer — PostgreSQL

Neon hosts the PostgreSQL database used for persistent board storage.

Board data includes the information required to identify a board and restore its canvas state.

At a conceptual level, a board contains:

| Field | Purpose |
|---|---|
| `id` | Unique board identifier |
| `title` | Board name |
| `nodes` | Canvas elements |
| `edges` | Connections between elements |
| `user_id` | Associated user |
| `created_at` | Creation timestamp |
| `updated_at` | Last update timestamp |

*This table describes the conceptual data model. Refer to the actual database schema for exact column types, constraints, and naming.*

---

# Data Flow

## 1. Authentication flow

```mermaid
sequenceDiagram
    actor User
    participant Frontend
    participant Clerk
    participant Backend

    User->>Frontend: Open Flow Pen
    Frontend->>Clerk: Check authentication
    Clerk-->>Frontend: Authentication state
    User->>Frontend: Sign in
    Frontend->>Clerk: Authenticate user
    Clerk-->>Frontend: Authentication token
    Frontend->>Backend: Request with Bearer token
    Backend->>Backend: Verify authentication
    Backend-->>Frontend: Authorized response
```

## 2. Board loading flow

1. The user opens the boards dashboard.
2. The frontend obtains an authentication token.
3. The frontend sends a request to the board API.
4. The backend authenticates the request.
5. The backend retrieves the user's boards from PostgreSQL.
6. The API returns the board data.
7. React renders the boards in the dashboard.

## 3. Canvas editing and auto-save flow

```mermaid
sequenceDiagram
    actor User
    participant Editor
    participant State as Canvas State
    participant API as Express API
    participant DB as PostgreSQL

    User->>Editor: Draw or edit an element
    Editor->>State: Update nodes and edges
    State->>Editor: Detect canvas changes
    Editor->>Editor: Debounce save operation
    Editor->>API: PUT board data with token
    API->>API: Authenticate and authorize
    API->>DB: Update board
    DB-->>API: Updated record
    API-->>Editor: Success response
    Editor-->>User: Display Saved status
```

The editor uses a debounced save mechanism to avoid sending a database update for every small interaction. The canvas state is serialized and sent to the backend after a short period without further changes.

---

# API Overview

The backend API is hosted on Render.

**Base URL:** `https://flow-pen.onrender.com/api`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Check backend health |
| GET | `/boards` | Retrieve boards |
| POST | `/boards` | Create a board |
| GET | `/boards/:id` | Retrieve a specific board |
| PUT | `/boards/:id` | Update board information and canvas data |
| DELETE | `/boards/:id` | Delete a board |

The board endpoints require authentication.

### Example: Retrieve boards

```http
GET /api/boards
Authorization: Bearer <CLERK_TOKEN>
```

### Example: Create a board

```http
POST /api/boards
Content-Type: application/json
Authorization: Bearer <CLERK_TOKEN>
```

```json
{
  "title": "My First Board",
  "nodes": [],
  "edges": []
}
```

### Example: Update a board

```http
PUT /api/boards/:id
Content-Type: application/json
Authorization: Bearer <CLERK_TOKEN>
```

```json
{
  "title": "System Architecture",
  "nodes": [],
  "edges": []
}
```

The `nodes` and `edges` arrays represent the serialized canvas state.

---

# Project Structure

The project is organized into separate frontend and backend applications.

```text
flow-pen/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── canvas/
│   │   │   ├── panels/
│   │   │   └── toolbar/
│   │   │
│   │   ├── pages/
│   │   │   └── Editor.jsx
│   │   │
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── routes/
│   │   ├── board.routes.js
│   │   └── test.routes.js
│   │
│   ├── controllers/
│   ├── services/
│   ├── config/
│   ├── middleware/
│   ├── app.js
│   └── package.json
│
└── README.md
```

*The structure above is a representative overview. Adjust directory names to match the actual repository before publishing.*

---

# Getting Started

Follow these steps to run Flow Pen locally.

## Prerequisites

Install the following:

- Node.js
- npm
- Git
- A Clerk account
- A PostgreSQL database (Neon can be used)

## 1. Clone the repository

```bash
git clone https://github.com/ManavBhatt123/flow-pen.git

cd flow-pen
```

## 2. Configure the backend

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory.

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
CLERK_SECRET_KEY=your_clerk_secret_key
FRONTEND_URL=http://localhost:5173
```

Use the actual environment variable names expected by your backend configuration. Never commit secret keys or database credentials.

Start the backend:

```bash
npm run dev
```

## 3. Configure the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:5000/api
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
```

Start the frontend:

```bash
npm run dev
```

Open the local development URL displayed by Vite, normally:

`http://localhost:5173`

---

# Environment Variables

| Variable | Application | Description |
|---|---|---|
| `VITE_API_URL` | Frontend | Backend API base URL |
| `VITE_CLERK_PUBLISHABLE_KEY` | Frontend | Clerk publishable key |
| `CLERK_SECRET_KEY` | Backend | Clerk server-side secret |
| `DATABASE_URL` | Backend | PostgreSQL connection string |
| `FRONTEND_URL` | Backend | Allowed frontend origin |
| `PORT` | Backend | Backend listening port |

**Security notes**

- Keep secret keys exclusively on the server.
- Do not expose `CLERK_SECRET_KEY` in frontend code.
- Do not commit `.env` files.
- Configure production environment variables through the hosting providers.
- Use production Clerk keys for the live application.

---

# Deployment Architecture

Flow Pen is deployed using separate frontend and backend hosting services.

| Component | Platform | Responsibility |
|---|---|---|
| Frontend | Vercel | Hosts the React application |
| Backend | Render | Runs the Express API |
| Database | Neon | Managed PostgreSQL database |
| Authentication | Clerk | User authentication |

### Deployment flow

```mermaid
flowchart LR
    DEV["Developer"]
    GIT["GitHub Repository"]
    VERCEL["Vercel<br/>Frontend"]
    RENDER["Render<br/>Backend"]
    NEON["Neon<br/>PostgreSQL"]
    CLERK["Clerk<br/>Authentication"]

    DEV -->|"Git push"| GIT
    GIT -->|"Frontend deployment"| VERCEL
    GIT -->|"Backend deployment"| RENDER
    VERCEL -->|"REST API requests"| RENDER
    RENDER -->|"SQL queries"| NEON
    VERCEL <-->|"Authentication"| CLERK
    RENDER -->|"Token verification"| CLERK
```

### Production URLs

- Frontend: https://flow-pen.vercel.app
- Backend health check: https://flow-pen.onrender.com/api/health
- API base: https://flow-pen.onrender.com/api

---

# Engineering Considerations

### Canvas state management

Nodes and edges are maintained separately. This makes it possible to update individual elements without rebuilding the entire diagram.

### Undo and redo

The editor maintains a history of canvas snapshots. The history is bounded to 100 entries to prevent unbounded growth during an editing session.

### Auto-save

Canvas changes are saved using a debounced request. This reduces unnecessary API calls while preserving the latest board state.

### Authentication and authorization

Authentication is handled by Clerk. Protected backend requests carry a Bearer token. Backend authorization should also validate that the requested board belongs to the authenticated user.

### Separation of concerns

The frontend, backend, authentication provider, and database are separate system components. This keeps UI interactions, API logic, authentication, and persistent storage independently maintainable.

---

# Future Improvements

Potential areas for future development include:

- Real-time collaborative editing.
- Multi-user board sharing and permissions.
- Version history and board restoration.
- More diagram templates and reusable components.
- Additional export formats such as SVG and PDF.
- Improved keyboard shortcuts and accessibility.
- Performance improvements for large diagrams.
- Mobile and tablet editing experience.
- Cloud-based board sharing through public or private links.

These are potential enhancements, not claims about existing functionality.

---

# Contributing

Contributions, suggestions, and bug reports are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Test the changes locally.
5. Submit a pull request describing the improvements.

```bash
git checkout -b feature/your-feature-name
git add .
git commit -m "Add: describe your change"
git push origin feature/your-feature-name
```

---

# License

Add a license before distributing or accepting external contributions. Until a license is selected and included in the repository, all rights remain with the copyright holder.

---

<p align="center">
  <strong>Flow Pen</strong>
  <br />
  Built for ideas that deserve to be visualized.
</p>
