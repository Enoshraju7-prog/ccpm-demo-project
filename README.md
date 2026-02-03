# Todo List App

> **CCPM Demo Project** - This is a Proof of Concept (POC) demonstrating [Claude Code Project Management (CCPM)](https://github.com/automazeio/ccpm) workflow by [Automaze.io](https://automaze.io)

A full-stack todo list application built with React frontend and Node.js/Express backend, showcasing the complete CCPM development workflow from PRD to production.

## About This Demo

This project demonstrates how CCPM enables:
- 📝 **Spec-driven development** - From PRD to implementation
- 🤖 **AI-powered workflow** - Multiple agents working in parallel
- 📊 **GitHub-native tracking** - Issues as single source of truth
- ⚡ **Parallel execution** - Multiple work streams simultaneously
- 🔗 **Full traceability** - Every code change traces back to specs

**Learn more about CCPM:** [github.com/automazeio/ccpm](https://github.com/automazeio/ccpm)

## Project Structure

```
todo-list-app/
├── frontend/          # React frontend (Vite)
│   ├── src/          # Source code
│   ├── public/       # Static assets
│   ├── package.json  # Frontend dependencies
│   └── vite.config.js # Vite configuration
├── backend/          # Node.js/Express backend
│   ├── src/          # Source code
│   ├── database/     # SQLite database files
│   ├── package.json  # Backend dependencies
│   └── server.js     # Main server file
├── package.json      # Root package.json with dev scripts
├── .gitignore        # Git ignore patterns
└── README.md         # This file
```

## Technology Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool and dev server
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client for API calls

### Backend
- **Node.js** - Runtime environment
- **Express** - Web application framework
- **SQLite3** - Database
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variable management

## Getting Started

### Prerequisites
- Node.js 16+ installed on your system
- npm or yarn package manager

### Installation

1. Install all dependencies for both frontend and backend:
```bash
npm run install:all
```

2. Start the development servers:
```bash
npm run dev
```

This will start:
- Frontend server on http://localhost:3000
- Backend server on http://localhost:3001

### Development Scripts

From the root directory:

- `npm run dev` - Start both frontend and backend in development mode
- `npm run dev:frontend` - Start only the frontend development server
- `npm run dev:backend` - Start only the backend development server
- `npm run build` - Build the frontend for production
- `npm run test` - Run tests for both frontend and backend
- `npm run install:all` - Install dependencies for all packages

### API Endpoints

The backend API runs on port 3001 and provides:

- `GET /api/health` - Health check endpoint

## Development

### Frontend Development
- Navigate to `/frontend` directory
- Run `npm run dev` to start the Vite development server
- Frontend runs on port 3000 with hot reload
- API calls are proxied to backend on port 3001

### Backend Development
- Navigate to `/backend` directory  
- Run `npm run dev` to start with nodemon (auto-reload)
- Backend runs on port 3001
- Environment variables loaded from `.env` file

### Database
- SQLite database stored in `backend/database/`
- Database file: `todos.db`
- Database files are ignored by git

## Configuration

### Environment Variables
Backend uses environment variables defined in `backend/.env`:
- `PORT` - Server port (default: 3001)
- `NODE_ENV` - Environment mode (development/production)
- `DATABASE_URL` - Path to SQLite database file

### CORS Configuration
Backend is configured to accept requests from the frontend development server.

## Project Status

This project serves as a **proof of concept** for the [Claude Code Project Management (CCPM)](https://github.com/automazeio/ccpm) system. It demonstrates the complete CCPM workflow:

1. **PRD Creation** → Comprehensive product requirements
2. **Epic Planning** → Technical implementation plan
3. **Task Decomposition** → Granular, actionable tasks
4. **GitHub Sync** → Issues with full traceability
5. **Parallel Execution** → Multiple AI agents working simultaneously

The entire todo list application was built using CCPM's structured approach, showcasing how spec-driven development with AI agents can accelerate delivery while maintaining quality.

**Want to build with CCPM?** Check out the [CCPM documentation](CCPM-README.md) included in this repository or visit [github.com/automazeio/ccpm](https://github.com/automazeio/ccpm)

## License

MIT