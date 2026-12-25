# TaskFlow API Specification

This document describes the current TaskFlow backend API.

## General information

- **Data format:** JSON, except for task image uploads and downloads. Send `Content-Type: application/json` with JSON request bodies.
- **Authentication:** Protected endpoints require an `Authorization: Bearer <token>` header.
- A token is returned by login and expires after one hour. Registration does not return a token.
- Resource IDs are UUIDs. Dates in responses are ISO 8601 date-time strings.
- Projects and tasks are scoped to the authenticated user. A resource belonging to another user is treated as not found.
- Request bodies and task-filter queries reject unrecognized fields.

### Response format

Successful responses have the following structure; the `message` and `data` vary by endpoint:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

Errors use this structure:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "name", "message": "Name is required" }
  ]
}
```

The `errors` array contains field-level details for validation failures and is otherwise typically empty. Common HTTP statuses:

| Status | Meaning |
|---|---|
| `200` | Request succeeded. |
| `201` | Resource created. |
| `400` | Invalid request body, query, ID, or JSON. |
| `401` | Invalid credentials, or missing, invalid, or expired token. |
| `404` | Route or requested resource not found. |
| `409` | Email is already registered, or the password changed during a request. |
| `413` | Request body is too large. |
| `415` | Unsupported request encoding. |
| `500` | Internal server error. |
| `503` | Email service is not configured. |

## Endpoint overview

Paths are relative to the base URL above.

| Method | Path | Purpose | Authentication |
|---|---|---|---|
| GET | `/health` | Check API availability | No |
| GET | `/health/db` | Check database connectivity | No |
| POST | `/auth/register` | Register a user | No |
| POST | `/auth/login` | Log in and obtain a JWT | No |
| POST | `/auth/forgot-password` | Request a password-reset email | No |
| POST | `/auth/reset-password` | Set a new password with a reset token | No |
| POST | `/auth/change-password` | Change the current user's password | Yes |
| GET | `/auth/me` | Get the current user | Yes |
| GET | `/dashboard` | Get dashboard counts | Yes |
| POST | `/projects` | Create a project | Yes |
| GET | `/projects` | List projects | Yes |
| GET | `/projects/:id` | Get one project | Yes |
| PUT | `/projects/:id` | Update a project | Yes |
| DELETE | `/projects/:id` | Delete a project and its tasks | Yes |
| POST | `/tasks` | Create a task | Yes |
| GET | `/tasks` | List and filter tasks | Yes |
| GET | `/tasks/:id` | Get one task | Yes |
| PUT | `/tasks/:id` | Update a task | Yes |
| DELETE | `/tasks/:id` | Delete a task | Yes |
| GET | `/tasks/:id/images` | List a task's images | Yes |
| POST | `/tasks/:id/images` | Upload a task image | Yes |
| GET | `/tasks/:id/images/:imageId` | Retrieve a task image | Yes |
| DELETE | `/tasks/:id/images/:imageId` | Delete a task image | Yes |
| GET | `/reports/task-summary` | Get task counts by status and priority | Yes |
| GET | `/reports/overdue-tasks` | Get overdue tasks | Yes |
| GET | `/reports/project-summary` | Get task counts per project | Yes |

## Health

### `GET /health`

Returns `200` when the API is available.

```json
{
  "success": true,
  "message": "TaskFlow API is healthy",
  "data": { "status": "ok" }
}
```

### `GET /health/db`

Checks the database connection. Returns `200` with the following response when the query succeeds, or `500` on an unhandled database error.

```json
{
  "success": true,
  "message": "Database connection is healthy",
  "data": { "status": "ok" }
}
```

## Authentication

### `POST /auth/register`

Creates a user.

| Field | Required | Rules |
|---|---|---|
| `name` | Yes | Non-blank after trimming; maximum 100 characters. |
| `email` | Yes | Valid email; maximum 255 characters. Trimmed and converted to lowercase. |
| `password` | Yes | Minimum 8 characters and maximum 72 UTF-8 bytes. |

Request:

```json
{
  "name": "Alex",
  "email": "alex@example.com",
  "password": "example-password"
}
```

Response: `201 Created`.

```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": {
      "id": "11111111-1111-4111-8111-111111111111",
      "name": "Alex",
      "email": "alex@example.com",
      "createdAt": "2026-12-17T09:00:00.000Z"
    }
  }
}
```

Returns `409` with message `Email is already registered` for an existing email.

### `POST /auth/login`

Accepts `email` and `password`, subject to the same email and password validation rules as registration.

```json
{
  "email": "alex@example.com",
  "password": "example-password"
}
```

Response: `200 OK`.

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "<jwt>",
    "user": {
      "id": "11111111-1111-4111-8111-111111111111",
      "name": "Alex",
      "email": "alex@example.com",
      "createdAt": "2026-12-17T09:00:00.000Z"
    }
  }
}
```

Returns `401` with message `Invalid email or password` when the credentials are incorrect. Invalid input returns `400`.

### `POST /auth/forgot-password`

Requests a reset link for an email address. The email must follow the same validation rules as registration.

```json
{ "email": "alex@example.com" }
```

Returns `200` with `data: {}` and the same message whether or not the account exists. When configured, email is sent only for an existing account. The link expires after 15 minutes; requesting another link invalidates the previous one.

Email requires `SMTP_USER` and `SMTP_PASSWORD` in the backend environment. `RESET_PASSWORD_URL` determines the frontend reset page in the email and defaults to `http://localhost:4200/reset-password`. Use an accessible HTTPS URL for real password resets.

### `POST /auth/reset-password`

Sets a new password using an unexpired, unused reset token. The password follows the same rules as registration.

```json
{
  "token": "<64-character reset token>",
  "password": "new-example-password"
}
```

Returns `200` with message `Password reset successful` and `data: {}`. Invalid, expired, or previously used tokens return `400`. A successful reset clears the token. Existing login tokens remain valid until they expire.

### `POST /auth/change-password`

Requires a bearer token. Both passwords follow the same validation rules as registration.

```json
{
  "currentPassword": "current-example-password",
  "newPassword": "new-example-password"
}
```

Returns `200` with message `Password changed successfully` and `data: {}`. An incorrect current password returns `400`. A password changed by another request in the meantime returns `409`. A successful change invalidates any outstanding password-reset link. Existing login tokens remain valid until they expire.

### `GET /auth/me`

Returns `200` with `message: "User retrieved successfully"` and `data: { "user": ... }`. The user has the same `id`, `name`, `email`, and `createdAt` fields shown in the registration response.

## Projects

All project endpoints require authentication. A project has the following response shape:

```json
{
  "id": "22222222-2222-4222-8222-222222222222",
  "userId": "11111111-1111-4111-8111-111111111111",
  "name": "Website launch",
  "description": "Launch the new website",
  "createdAt": "2026-12-17T09:00:00.000Z",
  "updatedAt": "2026-12-17T09:00:00.000Z"
}
```

### Project request body

Used by both `POST /projects` and `PUT /projects/:id`:

```json
{
  "name": "Website launch",
  "description": "Launch the new website"
}
```

| Field | Required | Rules |
|---|---|---|
| `name` | Yes | Non-blank after trimming; maximum 150 characters. |
| `description` | No | String or `null`. |

On update, omitting `description` clears it to `null`.

### Project endpoints

Each response uses the common success envelope. The table shows its `data` contents.

| Method and path | Success | `message` | `data` |
|---|---|---|---|
| `POST /projects` | `201` | `Project created successfully` | `{ "project": <project> }` |
| `GET /projects` | `200` | `Projects retrieved successfully` | `{ "projects": [<project>, ...] }` |
| `GET /projects/:id` | `200` | `Project retrieved successfully` | `{ "project": <project> }` |
| `PUT /projects/:id` | `200` | `Project updated successfully` | `{ "project": <project> }` |
| `DELETE /projects/:id` | `200` | `Project deleted successfully` | `{}` |

Projects are listed newest first. An invalid ID returns `400`; a missing or inaccessible project returns `404` with message `Project not found`. Deleting a project also deletes its tasks.

## Tasks

All task endpoints require authentication. A task has the following response shape:

```json
{
  "id": "33333333-3333-4333-8333-333333333333",
  "projectId": "22222222-2222-4222-8222-222222222222",
  "title": "Design homepage",
  "description": "Create a first draft",
  "status": "TODO",
  "priority": "HIGH",
  "dueDate": "2026-12-31T12:00:00.000Z",
  "createdAt": "2026-12-17T09:00:00.000Z",
  "updatedAt": "2026-12-17T09:00:00.000Z"
}
```

### Task request body

`POST /tasks`:

```json
{
  "projectId": "22222222-2222-4222-8222-222222222222",
  "title": "Design homepage",
  "description": "Create a first draft",
  "status": "TODO",
  "priority": "HIGH",
  "dueDate": "2026-12-31T12:00:00.000Z"
}
```

`PUT /tasks/:id` uses the same body **without** `projectId`; a task cannot be moved to another project through this endpoint.

| Field | Required | Rules |
|---|---|---|
| `projectId` | On creation | UUID of a project owned by the authenticated user. Not accepted on update. |
| `title` | Yes | Non-blank after trimming; maximum 255 characters. |
| `description` | No | String or `null`. |
| `status` | Yes | `TODO`, `IN_PROGRESS`, or `DONE`. |
| `priority` | Yes | `LOW`, `MEDIUM`, or `HIGH`. |
| `dueDate` | No | ISO 8601 date-time with a timezone offset, or `null`. |

On update, omitted `description` and `dueDate` are cleared to `null`. `title`, `status`, and `priority` remain required.

### List filters

`GET /tasks` accepts these optional query parameters. Filters are combined:

| Parameter | Values | Meaning |
|---|---|---|
| `status` | `TODO`, `IN_PROGRESS`, `DONE` | Filter by status. |
| `priority` | `LOW`, `MEDIUM`, `HIGH` | Filter by priority. |
| `projectId` | UUID | Filter by project. |
| `overdue` | `true`, `false` | Filter by whether the task is overdue. |
| `createdFrom` | ISO 8601 timestamp with timezone | Include tasks created at or after this time. |
| `createdBefore` | ISO 8601 timestamp with timezone | Include tasks created before this time (exclusive). |

Example: `GET /tasks?status=TODO&priority=HIGH&overdue=true`

A task is overdue when its due date is before the current time and its status is not `DONE`. `overdue=false` includes completed tasks, tasks without a due date, and tasks whose due date is not in the past.
Either creation-time boundary may be omitted. When both are present, `createdBefore` must be later than `createdFrom`.

### Task endpoints

Each response uses the common success envelope. The table shows its `data` contents.

| Method and path | Success | `message` | `data` |
|---|---|---|---|
| `POST /tasks` | `201` | `Task created successfully` | `{ "task": <task> }` |
| `GET /tasks` | `200` | `Tasks retrieved successfully` | `{ "tasks": [<task>, ...] }` |
| `GET /tasks/:id` | `200` | `Task retrieved successfully` | `{ "task": <task> }` |
| `PUT /tasks/:id` | `200` | `Task updated successfully` | `{ "task": <task> }` |
| `DELETE /tasks/:id` | `200` | `Task deleted successfully` | `{}` |

Tasks are listed newest first. An invalid ID or filter returns `400`. A missing or inaccessible task returns `404` with message `Task not found`; creating a task in a missing or inaccessible project returns `404` with message `Project not found`.

### Task images

Images belong to a task and are accessible only to its owner.

- `GET /tasks/:id/images` returns `{ "images": [{ "id": "<image-id>" }] }` in the `data` field.
- `POST /tasks/:id/images` accepts one `multipart/form-data` file field named `image`. It returns `201` with `{ "image": { "id": "<image-id>" } }` in the `data` field. Images must be JPEG, PNG, or WebP, at most 10 MiB each, with no more than five images per task.
- `GET /tasks/:id/images/:imageId` returns the image bytes with the appropriate image content type.
- `DELETE /tasks/:id/images/:imageId` removes the image and returns `200` with `{}` in the `data` field. Invalid IDs return `400`; a missing or inaccessible task or image returns `404`.

Deleting an image, task, or project removes its image records and attempts to remove the image files. If file removal fails, the API reports an error even though the records have already been deleted. An interrupted cleanup can leave unused files on disk.

## Dashboard

### `GET /dashboard`

Returns counts for the authenticated user. `pendingTasks` counts tasks with status `TODO`.

Response: `200 OK`.

```json
{
  "success": true,
  "message": "Dashboard retrieved successfully",
  "data": {
    "totalProjects": 2,
    "totalTasks": 5,
    "pendingTasks": 2,
    "tasksInProgress": 1,
    "completedTasks": 2,
    "overdueTasks": 1
  }
}
```

## Reports

All report endpoints require authentication and return data for the current user.

### `GET /reports/task-summary`

Returns counts for every supported status and priority, including zero counts.

Response: `200 OK`.

```json
{
  "success": true,
  "message": "Task summary report retrieved successfully",
  "data": {
    "tasksByStatus": [
      { "status": "TODO", "count": 2 },
      { "status": "IN_PROGRESS", "count": 1 },
      { "status": "DONE", "count": 2 }
    ],
    "tasksByPriority": [
      { "priority": "LOW", "count": 1 },
      { "priority": "MEDIUM", "count": 2 },
      { "priority": "HIGH", "count": 2 }
    ]
  }
}
```

### `GET /reports/overdue-tasks`

Returns overdue tasks ordered by due date, earliest first. A task is overdue if its due date is before the current time and its status is not `DONE`.

Response: `200 OK`.

```json
{
  "success": true,
  "message": "Overdue tasks report retrieved successfully",
  "data": {
    "count": 1,
    "items": [
      {
        "id": "33333333-3333-4333-8333-333333333333",
        "title": "Design homepage",
        "projectId": "22222222-2222-4222-8222-222222222222",
        "status": "TODO",
        "priority": "HIGH",
        "dueDate": "2026-12-01T12:00:00.000Z",
        "projectName": "Website launch"
      }
    ]
  }
}
```

### `GET /reports/project-summary`

Returns one summary per project, including projects with no tasks, ordered by project creation date, newest first.

Response: `200 OK`.

```json
{
  "success": true,
  "message": "Project summary report retrieved successfully",
  "data": {
    "projects": [
      {
        "projectId": "22222222-2222-4222-8222-222222222222",
        "projectName": "Website launch",
        "totalTasks": 5,
        "pendingTasks": 2,
        "tasksInProgress": 1,
        "completedTasks": 2,
        "overdueTasks": 1
      }
    ]
  }
}
```

`pendingTasks` counts tasks with status `TODO`. Overdue tasks are also counted in their respective status totals.
