# TaskFlow Folder Structure Design


```text
taskflow/
|-- backend/
|   |-- prisma/
|   |   |-- migrations/         # Database schema migrations
|   |   `-- schema.prisma       # Prisma models and database configuration
|   |-- src/
|   |   |-- config/             # Environment and Prisma client configuration
|   |   |-- controllers/        # Handle API requests and prepare responses
|   |   |-- dto/                # Data structures and validation for task filters
|   |   |-- middleware/         # Authentication, validation, and error handling
|   |   |-- repositories/      # Database queries through Prisma
|   |   |-- routes/             # Map API endpoints to handlers
|   |   |-- services/           # Application and business logic
|   |   |-- types/              # Shared TypeScript type declarations
|   |   |-- utils/              # Shared utilities, including HTTP errors
|   |   |-- validators/         # Validate request bodies and parameters
|   |   |-- app.ts              # Express app, middleware, and route setup
|   |   `-- server.ts           # Starts the HTTP server
|   |-- .env.example            # Example environment variable names
|   |-- package.json            # Backend dependencies and scripts
|   |-- package-lock.json       # Locked backend dependencies
|   |-- prisma.config.ts        # Prisma configuration
|   `-- tsconfig.json           # Backend TypeScript configuration
|
|-- frontend/
|   |-- public/                 # Static assets
|   |-- src/
|   |   |-- app/
|   |   |   |-- guards/         # Protect routes based on authentication state
|   |   |   |-- interceptors/   # Attach the stored token to HTTP requests
|   |   |   |-- pages/
|   |   |   |   |-- change-password/ # Change password page
|   |   |   |   |-- dashboard/  # Dashboard page
|   |   |   |   |-- forgot-password/ # Request a password reset
|   |   |   |   |-- login/      # Login page
|   |   |   |   |-- projects/   # Project management page
|   |   |   |   |-- register/   # Registration page
|   |   |   |   |-- reports/    # Reports page
|   |   |   |   |-- reset-password/ # Reset password page
|   |   |   |   |-- task-details/ # Task details page
|   |   |   |   `-- tasks/      # Task management page
|   |   |   |-- services/       # API communication and authentication
|   |   |   |-- app.config.ts   # Angular application providers
|   |   |   |-- app.routes.ts   # Frontend routes and route guards
|   |   |   |-- app.ts          # Root component
|   |   |   |-- app.html        # Root component template
|   |   |   `-- app.css         # Root component styles
|   |   |-- index.html          # Host HTML page
|   |   |-- main.ts             # Angular application entry point
|   |   `-- styles.css          # Global styles
|   |-- angular.json            # Angular workspace configuration
|   |-- package.json            # Frontend dependencies and scripts
|   |-- package-lock.json       # Locked frontend dependencies
|   |-- tsconfig.app.json       # Application TypeScript configuration
|   `-- tsconfig.json           # Base TypeScript configuration
|
|-- API-Specification.md
|-- ER Diagram.png
|-- High-level Architecture.png
|-- Screen Flow Diagram.png
|-- taskflow.postman_collection.json
`-- Folder-Structure-Design.md
```

The backend's local `.env` file contains environment-specific configuration and is not
committed. Prisma's generated client, dependency folders, and build artifacts are also
excluded from this design tree.
