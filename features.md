# Project Features

---

# Project Overview

FlowIQ is a next-generation, real-time collaborative project management platform built for modern engineering and design teams. It provides a lightweight "zero-gravity" interface for managing complex workflows, tracking tasks across workspaces, and forecasting team velocity with AI-powered assistance. The platform follows a full-stack TypeScript architecture with a Next.js 16 frontend, Express.js backend, MongoDB database, and Socket.IO for real-time communication.

**Target Audience:** Software engineering teams, product/project managers, design agencies, and enterprise organizations.

---

# Technology Stack

## Frontend
| Category | Technology |
|----------|-----------|
| Framework | Next.js 16.2.6 (App Router) |
| UI Library | React 19.2.4 |
| Language | TypeScript 5.x |
| Styling | Tailwind CSS v4 |
| Animations | GSAP 3.15 + @gsap/react 2.1.2 |
| Server State | TanStack React Query 5.101.2 |
| Client State | Zustand 5.0.14 |
| HTTP Client | Axios 1.18.1 |
| Real-Time | Socket.IO Client 4.8.3 |
| Icons | Lucide React 1.23 |
| UI Primitives | Radix UI (Dialog, Label, Separator, Slot, Switch, Tabs) |
| Theme | next-themes 0.4.6 |
| Validation | Zod 4.4.3 |
| Dates | dayjs 1.11.21 |
| Class Utilities | clsx, tailwind-merge, class-variance-authority |

## Backend
| Category | Technology |
|----------|-----------|
| Runtime | Node.js |
| Framework | Express 4.19.2 |
| Language | TypeScript 5.5 |
| Database | MongoDB via Mongoose 8.5 |
| Real-Time | Socket.IO 4.7.5 |
| Authentication | jsonwebtoken 9.0.2 + bcryptjs 2.4.3 |
| Validation | Zod 3.23.8 + express-validator 7.2.0 |
| Security | Helmet 8.0 + CORS + express-rate-limit 7.4.1 |
| File Uploads | Multer 1.4.5-lts.1 + Cloudinary 2.5.1 |
| Email | Nodemailer 6.9.14 |
| Logging | Winston 3.13 |
| ID Generation | uuid 14.0.1 |
| AI Integration | Groq API (llama3-70b-8192) |

## Dev Tools
| Category | Technology |
|----------|-----------|
| Package Manager | npm |
| TypeScript Runner | tsx 4.16.2 |
| Build (Backend) | tsc (TypeScript compiler) |
| Build (Frontend) | Next.js (Turbopack) |
| CSS Processing | PostCSS + @tailwindcss/postcss |
| Linting | ESLint 8.57 + typescript-eslint 7.16 (backend), ESLint 9 + eslint-config-next (frontend) |
| Testing (configured) | Jest 29 + ts-jest 29 |

---

# GitHub-style Language Statistics

```
TypeScript ............. 92.16%
Markdown ...............  6.22%
CSS ....................  0.82%
JSON ...................  0.69%
Config (MJS) ...........  0.11%
```

*Based on 22,768 total source lines across 234 files (excluding node_modules, build artifacts, lock files, and dependencies).*

---

# Core Features

## Authentication & Authorization
- **Description:** Complete JWT-based authentication system with email verification, password reset, and role-based access control.
- **How it works:** Users register with email verification (6-digit code sent via SMTP). Login produces a short-lived access token (15 min) and long-lived refresh token (7 days, HTTP-only cookie). Token refresh is automatic via Axios interceptors. Password reset uses a similar code-based flow.
- **Main files:**
  - `backend/src/controllers/auth.controller.ts` (179 lines)
  - `backend/src/services/auth.service.ts` (272 lines)
  - `backend/src/middleware/auth.middleware.ts` (61 lines)
  - `backend/src/schemas/auth.schema.ts` (66 lines)
  - `backend/src/schemas/verification-code.schema.ts` (36 lines)
  - `backend/src/routes/auth.routes.ts` (31 lines)
  - `frontend/app/login/page.tsx` (362 lines)
  - `frontend/app/register/page.tsx` (543 lines)
  - `frontend/app/forgot-password/page.tsx` (256 lines)
  - `frontend/services/api-auth.ts` (93 lines)
  - `frontend/services/api-client.ts` (95 lines)
  - `frontend/axios.ts` (125 lines)
  - `frontend/store/auth-store.ts` (50 lines)
  - `frontend/providers/AuthProvider.tsx` (69 lines)
  - `frontend/contexts/AuthContext.tsx` (31 lines)
- **Technologies:** JWT (jsonwebtoken), bcryptjs, Zustand (persisted to localStorage), Axios interceptors

## Role-Based Access Control (RBAC)
- **Description:** Role-based authorization at workspace (admin/member) and application (admin/member/guest) levels, with restricted project access controls.
- **How it works:** JWT middleware attaches user role to requests. Workspace member roles control administrative actions. Projects can be marked as "restricted" (only the creator can modify). A `requireRole()` middleware factory enables route-level RBAC enforcement.
- **Main files:**
  - `backend/src/middleware/auth.middleware.ts` (61 lines)
  - `backend/src/schemas/user.schema.ts` (149 lines) — UserRole enum
  - `backend/src/schemas/workspace.schema.ts` (114 lines) — member roles
  - `backend/src/schemas/project.schema.ts` (71 lines) — restricted flag
  - `backend/src/utils/project-access.ts` (33 lines)
- **Technologies:** TypeScript enums, Mongoose schemas

## Email Verification
- **Description:** 6-digit email verification codes for registration and password resets with HTML email templates.
- **How it works:** Auth service generates a random 6-digit code with 5-minute expiry, stores it in the VerificationCode collection, and sends it via Nodemailer SMTP. Includes branded HTML email templates for verification, password reset, invitations, task assignments, and comments.
- **Main files:**
  - `backend/src/services/auth.service.ts` (272 lines)
  - `backend/src/services/email.service.ts` (356 lines)
  - `backend/src/utils/email-html.ts` (79 lines)
  - `backend/src/config/nodemailer.config.ts` (35 lines)
  - `backend/src/config/email.config.ts` (39 lines)
- **Technologies:** Nodemailer, SMTP, HTML template generation

## Password Reset
- **Description:** Multi-step password recovery flow with email code verification.
- **How it works:** User requests reset by entering email, receives a 6-digit code, verifies it, then sets a new password. Anti-enumeration measures return success regardless of whether the email exists.
- **Main files:**
  - `backend/src/services/auth.service.ts` (272 lines)
  - `backend/src/controllers/auth.controller.ts` (179 lines)
  - `frontend/app/forgot-password/page.tsx` (256 lines)
- **Technologies:** Nodemailer, Zod validation

## Workspace Management
- **Description:** Multi-workspace support with member management, invitation system, slug-based identification, and per-workspace settings.
- **How it works:** Users create workspaces (auto-generated unique slugs), invite members via email/username, and manage roles (admin/member). Workspaces have configurable settings (theme, time tracking). Member operations include add, remove, and blocking.
- **Main files:**
  - `backend/src/controllers/workspace.controller.ts` (457 lines)
  - `backend/src/schemas/workspace.schema.ts` (114 lines)
  - `backend/src/routes/workspace.routes.ts` (164 lines)
  - `backend/src/repositories/workspace.repo.ts` (48 lines)
  - `frontend/app/workspaces/page.tsx` (76 lines)
  - `frontend/app/workspaces/new/page.tsx` (76 lines)
  - `frontend/app/workspaces/[id]/page.tsx` (489 lines)
  - `frontend/services/api-workspaces.ts` (51 lines)
- **Technologies:** Mongoose, Socket.IO (real-time member updates)

## Project Management
- **Description:** Full project lifecycle with CRUD operations, archiving, duplication, workspace association, and member management.
- **How it works:** Projects belong to workspaces (or are personal). Support statuses (active/archived), visibility levels (private/public/team-only), board configuration, and restricted access. Projects can be duplicated with all associated tasks.
- **Main files:**
  - `backend/src/controllers/project.controller.ts` (569 lines)
  - `backend/src/schemas/project.schema.ts` (71 lines)
  - `backend/src/routes/project.routes.ts` (137 lines)
  - `backend/src/repositories/project.repo.ts` (57 lines)
  - `backend/src/services/project.service.ts` (52 lines)
  - `frontend/app/projects/page.tsx` (80 lines)
  - `frontend/app/projects/new/page.tsx` (137 lines)
  - `frontend/app/projects/[id]/page.tsx` (1054 lines)
  - `frontend/app/projects/[id]/tasks/page.tsx` (168 lines)
  - `frontend/services/api-projects.ts` (61 lines)
- **Technologies:** Mongoose, Socket.IO, Subscription middleware (plan limits)

## Task Management
- **Description:** Comprehensive task system with subtasks, dependencies, priorities, time tracking, labels, comments, file attachments, delay tracking, and Kanban board integration.
- **How it works:** Tasks support statuses (todo/in_progress/review/done), priorities (low/medium/high/urgent), custom labels, estimated/actual hours, start/due dates, and ordering within status columns. Subtasks are embedded documents. Dependencies reference other tasks with blocker/predecessor types. Delayed tasks are auto-detected or manually flagged.
- **Main files:**
  - `backend/src/controllers/task.controller.ts` (973 lines) — largest controller
  - `backend/src/schemas/task.schema.ts` (135 lines)
  - `backend/src/routes/task.routes.ts` (48 lines)
  - `backend/src/repositories/task.repo.ts` (112 lines)
  - `backend/src/services/task.service.ts` (52 lines)
  - `frontend/app/projects/[id]/page.tsx` (1054 lines) — Kanban board UI
  - `frontend/components/task-form.tsx` (75 lines)
  - `frontend/components/kanban/index.tsx` (72 lines)
  - `frontend/components/kanban/column.tsx` (67 lines)
  - `frontend/services/api-tasks.ts` (73 lines)
- **Technologies:** Mongoose (embedded subdocuments), Socket.IO, MongoDB compound indexes

## Kanban Board
- **Description:** Visual drag-and-drop Kanban board for task tracking with status columns, reordering controls, and real-time synchronization.
- **How it works:** Tasks are displayed in columns based on status. Supports robust drag-and-drop reordering, handling cross-column moves and drops onto empty columns. Includes up/down button controls and position input. Board state is persisted via order field. Real-time updates via Socket.IO keep all connected clients synchronized.
- **Main files:**
  - `frontend/app/projects/[id]/page.tsx` (1054 lines) — inline Kanban implementation
  - `frontend/components/kanban/index.tsx` (72 lines) — reusable KanbanBoard component
  - `frontend/components/kanban/column.tsx` (67 lines) — reusable KanbanColumn component
  - `frontend/components/kanban/` (2 files)
  - `backend/src/controllers/task.controller.ts` — reorderTask, moveTaskToBoard methods
- **Technologies:** HTML5 drag events, React state, Socket.IO

## Task Dependency Graph
- **Description:** Interactive SVG visualization of task dependency directed acyclic graphs (DAGs) using topological sort.
- **How it works:** Users select a project, and the system renders an SVG graph showing task nodes connected by dependency arrows. Uses topological sort to compute layered layout. Delayed tasks are highlighted in red with warning badges.
- **Main files:**
  - `frontend/app/dependency-graph/page.tsx` (268 lines)
- **Technologies:** SVG rendering, topological sort algorithm, React

## Task Duplication
- **Description:** Clone tasks with all subtasks, attachments, dependencies, and metadata.
- **How it works:** Deep-copies a task and its embedded subtasks, preserving labels, priorities, and dates. Dependencies are preserved as references.
- **Main files:**
  - `backend/src/controllers/task.controller.ts` — duplicateTask method
  - `frontend/services/api-tasks.ts` — duplicate method
- **Technologies:** Mongoose document cloning

## Task Archiving
- **Description:** Archive tasks instead of deleting for history preservation, with restore capability.
- **How it works:** Sets `archivedAt` timestamp to mark task as archived. Archived tasks are excluded from active queries but remain in the database for audit purposes.
- **Main files:**
  - `backend/src/controllers/task.controller.ts` — archiveTask method
  - `backend/src/schemas/task.schema.ts` — archivedAt field
  - `backend/src/repositories/task.repo.ts` — archive method
- **Technologies:** Mongoose soft-delete pattern

## Delay Tracking
- **Description:** Automatic and manual detection and tracking of overdue tasks with delay duration calculation.
- **How it works:** Tasks past their due date can be automatically flagged or manually marked as delayed via `delayedAt` timestamp. Clear delay removes the flag. Delay duration is calculated from the `delayedAt` timestamp.
- **Main files:**
  - `backend/src/controllers/task.controller.ts` — setDelay, clearDelay methods
  - `backend/src/schemas/task.schema.ts` — delayedAt field
  - `frontend/app/dependency-graph/page.tsx` — delay visualization
- **Technologies:** Date arithmetic, Mongoose

## Time Tracking
- **Description:** Estimate and log actual hours spent on tasks.
- **How it works:** Tasks store `estimatedHours` and `actualHours` fields. Users can set estimates during planning and log actual hours during execution.
- **Main files:**
  - `backend/src/schemas/task.schema.ts` — estimatedHours, actualHours fields
  - `backend/src/controllers/task.controller.ts` — updateTask method
- **Technologies:** Mongoose schema fields

---

# AI Features

## AI Task Generation
- **Description:** Generate full task breakdowns from a project description using Groq AI (LLaMA 3 70B).
- **How it works:** Users provide a project description and optional project ID. The AI service constructs a structured prompt requesting tasks with names, descriptions, priorities, statuses, start/due dates, and dependency relationships. Response is parsed as JSON and stored as tasks in the database. Consumes AI credits from the user's monthly allowance.
- **Main files:**
  - `backend/src/services/ai.service.ts` (107 lines)
  - `backend/src/controllers/task.controller.ts` — generateTasks method
  - `backend/src/routes/task.routes.ts` — POST `/tasks/generate` with AI credit check
  - `backend/src/config/groq.config.ts` (29 lines)
  - `frontend/app/projects/[id]/page.tsx` — AI generation dialog
  - `frontend/app/projects/new/page.tsx` — AI-assist toggle
  - `frontend/services/api-tasks.ts` — generate method
- **Technologies:** Groq API, llama3-70b-8192 model, structured JSON parsing

## AI Credit System
- **Description:** Monthly allowance of AI operations per subscription plan tier with automatic reset.
- **How it works:** Each AI operation deducts credits. Free tier: 25/mo, Professional: 200/mo, Enterprise: unlimited. Credits reset on the first of each month via the subscription service. Demo accounts bypass all credit limits.
- **Main files:**
  - `backend/src/services/subscription.service.ts` — deductAICredits, resetMonthly
  - `backend/src/config/subscription.config.ts` — AI_CREDIT_COST, plan limits
  - `backend/src/middleware/subscription.middleware.ts` — checkAICredits
  - `backend/src/schemas/subscription.schema.ts` — aiCreditsRemaining/Used/Limit
- **Technologies:** Mongoose, date-based reset logic

## Smart Date Assignment
- **Description:** AI generates start dates and due dates for generated subtasks based on project description.
- **How it works:** The Groq AI prompt instructs the model to assign realistic date ranges to each generated task, considering dependencies and logical sequencing.
- **Main files:**
  - `backend/src/services/ai.service.ts` (107 lines)
- **Technologies:** Groq API, prompt engineering

---

# Real-time Features

## Socket.IO Real-Time Sync
- **Description:** Bidirectional WebSocket communication for instant UI updates across all connected clients.
- **How it works:** Server attaches Socket.IO to the HTTP server. Clients connect with JWT authentication via handshake. Events are scoped to rooms: `workspace:{id}`, `project:{id}`, `user:{id}`. Auto-join/leave rooms on workspace/project access.
- **Main files:**
  - `backend/src/services/socket.io.ts` (31 lines) — singleton registry
  - `backend/src/services/socket.socketHandler.ts` (57 lines) — connection handler
  - `backend/src/sockets/task.socket.ts` (112 lines) — task event definitions
  - `backend/src/main.ts` (50 lines) — Socket.IO initialization
  - `frontend/services/socket.ts` (201 lines) — client connection manager
- **Technologies:** Socket.IO 4.7/4.8, JWT-authenticated WebSocket

## Real-Time Task Events
- **Description:** Instant task creation, update, deletion, reordering, and status change notifications across clients.
- **How it works:** Controllers emit Socket.IO events after task mutations. Events: `task:created`, `task:updated`, `task:deleted`, `tasks:reordered`.
- **Main files:**
  - `backend/src/controllers/task.controller.ts` — emit events after mutations
  - `frontend/services/socket.ts` — onTaskCreated, onTaskUpdated, etc.
  - `frontend/app/projects/[id]/page.tsx` — real-time Kanban updates
- **Technologies:** Socket.IO rooms

## Real-Time Workspace Chat
- **Description:** Workspace-scoped real-time messaging channels with @mention parsing and notifications.
- **How it works:** Chat messages are stored in MongoDB, broadcast via Socket.IO to workspace room, and trigger notifications for @mentioned users. Messages display with sender name and timestamp.
- **Main files:**
  - `backend/src/controllers/chat.controller.ts` (168 lines)
  - `backend/src/schemas/chat-message.schema.ts` (40 lines)
  - `backend/src/routes/chat.routes.ts` (41 lines)
  - `frontend/app/workspaces/[id]/page.tsx` — chat UI
  - `frontend/services/api-chat.ts` (39 lines)
- **Technologies:** Socket.IO, MongoDB, @mention parsing

## Real-Time Notifications
- **Description:** In-app notification delivery via WebSocket with polling fallback.
- **How it works:** Server emits `notification:new` to user-specific rooms. Client polls `/notifications/unread-count` every 30 seconds as fallback. Notifications cover assignments, comments, mentions, priority changes, status changes, workspace invites, and invitation responses.
- **Main files:**
  - `backend/src/services/notification.service.ts` (101 lines)
  - `backend/src/schemas/notification.schema.ts` (62 lines)
  - `frontend/providers/NotificationProvider.tsx` (54 lines) — polling provider
  - `frontend/app/notifications/page.tsx` (233 lines)
  - `frontend/services/api-notifications.ts` (30 lines)
- **Technologies:** Socket.IO, setInterval polling, Zustand

## Real-Time File Updates
- **Description:** Instant file upload/delete notifications across workspace and project members.
- **How it works:** File operations emit `workspace:file-uploaded`, `workspace:file-deleted`, `project:file-uploaded`, `project:file-deleted` events to the appropriate room.
- **Main files:**
  - `backend/src/controllers/workspace-file.controller.ts` (201 lines)
  - `backend/src/controllers/project-file.controller.ts` (217 lines)
  - `frontend/services/socket.ts` — file event listeners
- **Technologies:** Socket.IO rooms

## Real-Time Project Events
- **Description:** Project creation and comment events broadcast to workspace members.
- **How it works:** New project creation emits `project:created` to the workspace room. New comments emit `project:comment-added` to the project room.
- **Main files:**
  - `backend/src/controllers/project.controller.ts` (569 lines)
  - `backend/src/controllers/project-comment.controller.ts` (99 lines)
- **Technologies:** Socket.IO

---

# API Features

## REST API
- **Description:** Full RESTful API with 109+ endpoints organized across 16 route modules under `/api/v1`.
- **How it works:** Express router defines HTTP method + path mappings. All protected routes require JWT Bearer token. Middleware chain: CORS -> Helmet -> Rate Limiter -> Auth -> Validation -> Subscription check -> Controller -> Service -> Repository.
- **Main files:**
  - `backend/src/routes/index.ts` (48 lines) — route aggregator
  - `backend/src/routes/auth.routes.ts` (31 lines) — 9 endpoints
  - `backend/src/routes/user.routes.ts` (159 lines) — 13 endpoints
  - `backend/src/routes/workspace.routes.ts` (164 lines) — 16 endpoints
  - `backend/src/routes/project.routes.ts` (137 lines) — 14 endpoints
  - `backend/src/routes/task.routes.ts` (48 lines) — 22 endpoints
  - `backend/src/routes/notification.routes.ts` (162 lines) — 12 endpoints
  - `backend/src/routes/subscription.routes.ts` (29 lines) — 6 endpoints
  - `backend/src/routes/chat.routes.ts` (41 lines) — 2 endpoints
  - `backend/src/routes/analytics.routes.ts` (25 lines) — 2 endpoints
  - `backend/src/routes/activity.routes.ts` (23 lines) — 1 endpoint
  - `backend/src/routes/search.routes.ts` (23 lines) — 1 endpoint
  - `backend/src/routes/invitation.routes.ts` (59 lines) — 4 endpoints
  - `backend/src/routes/project-file.routes.ts` (48 lines) — 4 endpoints
  - `backend/src/routes/project-comment.routes.ts` (30 lines) — 2 endpoints
  - `backend/src/routes/webhook.routes.ts` (27 lines) — 1 endpoint (stubbed)
- **Technologies:** Express.js, Express Router

## Request Validation
- **Description:** Dual validation system using Zod schemas (backend) and express-validator (legacy validators) on all API inputs.
- **How it works:** Zod schemas validate request body, params, and query parameters. Validation middleware extracts errors and returns structured 400 responses with field-level error details. Frontend also uses Zod for client-side form validation.
- **Main files:**
  - `backend/src/schemas/auth.schema.ts` (66 lines) — Zod schemas
  - `backend/src/middleware/validation.middleware.ts` (43 lines)
  - `backend/src/validators/login.validator.ts` (26 lines) — express-validator
  - `backend/src/validators/register.validator.ts` (29 lines)
  - `backend/src/validators/password.reset.validator.ts` (23 lines)
  - `backend/src/validators/profile.validator.ts` (26 lines)
  - `frontend/types/validation.ts` (71 lines) — client-side Zod schemas
- **Technologies:** Zod, express-validator

## Subscription Middleware
- **Description:** Pre-request enforcement of plan limits for workspaces, projects, storage, and AI credits.
- **How it works:** Middleware functions check the user's subscription usage against plan limits before allowing resource-creating operations. Returns 403 with descriptive error if limit exceeded. Demo accounts bypass all checks.
- **Main files:**
  - `backend/src/middleware/subscription.middleware.ts` (131 lines)
  - `backend/src/config/subscription.config.ts` (73 lines) — plan definitions
  - `backend/src/services/subscription.service.ts` (233 lines)
  - `backend/src/schemas/subscription.schema.ts` (80 lines)
- **Technologies:** Express middleware, Mongoose

## Rate Limiting
- **Description:** Three-tier rate limiting (global, auth, API) to prevent abuse.
- **How it works:** Global: 200 requests/15min. Auth: 10 requests/15min. API: 100 requests/1min. Uses express-rate-limit with IP-based tracking.
- **Main files:**
  - `backend/src/middleware/rateLimiter.middleware.ts` (49 lines)
- **Technologies:** express-rate-limit

## Webhook Receiver
- **Description:** External webhook endpoint (currently stubbed, returns success).
- **How it works:** POST `/:provider` endpoint accepts webhook payloads from external services.
- **Main files:**
  - `backend/src/routes/webhook.routes.ts` (27 lines)
  - `backend/src/controllers/webhook.controller.ts`
- **Technologies:** Express.js

---

# Database Features

## MongoDB Database
- **Description:** Document-based data storage via MongoDB with Mongoose ODM for schema modeling and queries.
- **How it works:** Mongoose connects to MongoDB with connection pooling (max 10, min 5), timeout configs, and health check pings. Schemas define structure, validation, indexes, and relationships.
- **Main files:**
  - `backend/src/config/database.ts` (79 lines) — connection setup
- **Technologies:** MongoDB, Mongoose 8.5

## 15 Database Schemas
- **Description:** Comprehensive data models covering all domain entities.
- **Schemas:**
  1. `user.schema.ts` (149 lines) — Users with auth fields, roles, preferences, soft-delete
  2. `workspace.schema.ts` (114 lines) — Workspaces with embedded members, settings
  3. `project.schema.ts` (71 lines) — Projects with workspace/team association
  4. `task.schema.ts` (135 lines) — Tasks with subtasks, dependencies, comments (embedded)
  5. `notification.schema.ts` (62 lines) — User notifications with type/category
  6. `activity.schema.ts` (60 lines) — Audit log entries
  7. `subscription.schema.ts` (80 lines) — SaaS subscription records
  8. `billing-history.schema.ts` (53 lines) — Payment transaction history
  9. `chat-message.schema.ts` (40 lines) — Workspace chat messages
  10. `invitation.schema.ts` (43 lines) — Workspace invitations
  11. `blocked-user.schema.ts` (33 lines) — User blocking relationships
  12. `notification-prefs.schema.ts` — User notification preferences
  13. `project-comment.schema.ts` (36 lines) — Project discussion threads
  14. `project-file.schema.ts` (48 lines) — Project file metadata
  15. `workspace-file.schema.ts` (47 lines) — Workspace file metadata
  16. `verification-code.schema.ts` (36 lines) — Email/reset verification codes
  17. `common.schema.ts` (37 lines) — Shared schema fields/methods
- **Technologies:** Mongoose, MongoDB indexes

## Database Indexes
- **Description:** Optimized query performance through compound, text, and single-field indexes.
- **Indexes:**
  - Tasks: compound `{ project, status, order }` for Kanban ordering
  - Tasks: `{ project, status }` for project task queries
  - Projects: `{ workspace, status }` for workspace project lists
  - Notifications: `{ user, isRead, createdAt }` for notification feeds
  - Activities: `{ entityType, entityId }` for activity lookups
  - Workspaces: text index on `{ name, description }` for search
  - Verification codes: `{ email, code }` for lookup
  - Invitations: `{ invitee, status }` and `{ workspace, invitee }`
  - Chat messages: `{ workspace, createdAt }`
  - Blocked users: compound `{ blocker, blocked }` unique index
  - Users: unique on `{ email }` and `{ username }`
  - Subscriptions: unique on `{ user }`
- **Technologies:** Mongoose index definitions

## Repository Pattern
- **Description:** Abstracted data access layer using generic BaseRepository with domain-specific extensions.
- **How it works:** `BaseRepository<T>` provides findAll, findById, create, update, delete, count, exists. Domain repos extend with specific query methods (findByEmail, findByProjectId, etc.).
- **Main files:**
  - `backend/src/repositories/base.repo.ts` (87 lines)
  - `backend/src/repositories/user.repo.ts` (81 lines)
  - `backend/src/repositories/workspace.repo.ts` (48 lines)
  - `backend/src/repositories/project.repo.ts` (57 lines)
  - `backend/src/repositories/task.repo.ts` (112 lines)
  - `backend/src/repositories/notification.repo.ts` (76 lines)
- **Technologies:** TypeScript generics, Mongoose

## Mongoose Plugins
- **Description:** Reusable schema plugins for timestamps, soft-delete, and audit logging.
- **Main files:**
  - `backend/src/plugins/index.ts` (70 lines) — global schema options
  - `backend/src/plugins/soft-delete.ts` (35 lines) — deletedAt field + find hooks
  - `backend/src/plugins/audit-log.plugin.ts` (34 lines) — audit trail array
- **Technologies:** Mongoose plugin system

## Activity Audit Trail & Timeline View
- **Description:** Comprehensive logging of all entity changes with user, action, timestamp, and details, plus an interactive Recharts timeline.
- **How it works:** Fire-and-forget `logActivity()` function creates ActivityModel entries for CRUD operations on projects, tasks, workspace files, and project files. Supports actions: created, updated, deleted, uploaded, downloaded, dependency added/removed. The History page features a visual timeline graph tracking event frequency.
- **Main files:**
  - `backend/src/services/activity.service.ts` (46 lines)
  - `backend/src/schemas/activity.schema.ts` (60 lines)
  - `backend/src/controllers/activity.controller.ts` (138 lines)
  - `frontend/app/history/page.tsx` (130 lines)
- **Technologies:** Mongoose, fire-and-forget pattern

## Background Activity Cleanup
- **Description:** Periodic cron job that deletes activity entries exceeding configured user retention preferences.
- **How it works:** Runs every 60 seconds, scans users for their retention settings (24h/7d/30d/1yr/never), and deletes activities older than the threshold.
- **Main files:**
  - `backend/src/services/activity-cleanup.service.ts` (94 lines)
  - `backend/src/main.ts` — cleanup startup
- **Technologies:** setInterval-based cron, Mongoose bulk delete

---

# Subscription & Billing

## Tiered Subscription Plans
- **Description:** Three-tier SaaS pricing model with plan limits on workspaces, projects, storage, and AI credits.
- **Plan Details:**
  | Feature | Free | Professional ($15/mo) | Enterprise |
  |---------|------|----------------------|------------|
  | Workspaces | 3 | 20 | Unlimited |
  | Projects/Workspace | 10 | 100 | Unlimited |
  | Workspace Storage | 2 GB | 20 GB | Unlimited |
  | Personal Storage | 1 GB | 5 GB | Unlimited |
  | AI Credits | 25/mo | 200/mo | Unlimited |
- **Main files:**
  - `backend/src/config/subscription.config.ts` (73 lines)
  - `backend/src/schemas/subscription.schema.ts` (80 lines)
  - `backend/src/services/subscription.service.ts` (233 lines)
  - `backend/src/controllers/subscription.controller.ts` (142 lines)
  - `frontend/app/subscription/page.tsx` (280 lines)
  - `frontend/services/api-subscription.ts` (70 lines)
- **Technologies:** Mongoose, Stripe-style billing model (dummy payment)

## Storage Quota Tracking
- **Description:** Separate workspace and personal storage limits tracked in real-time via `$inc` operations.
- **How it works:** File uploads increment the appropriate storage counter on the Subscription document. Downloads and deletes adjust the counter. Middleware blocks uploads when quota is exceeded.
- **Main files:**
  - `backend/src/middleware/subscription.middleware.ts` — checkStorageLimit
  - `backend/src/services/subscription.service.ts` — addWorkspaceStorage, addPersonalStorage, removeWorkspaceStorage, removePersonalStorage
- **Technologies:** Mongoose `$inc` operations

## Payment Flow
- **Description:** Dummy payment dialog with credit card and PayPal support, card number validation, and billing history.
- **How it works:** Frontend renders a payment dialog with card number (Luhn-like validation), expiry (MM/YY), CVV, and cardholder name fields. Upgrade calls the subscription API which logs to billing history.
- **Main files:**
  - `frontend/app/subscription/page.tsx` (280 lines)
  - `backend/src/schemas/billing-history.schema.ts` (53 lines)
  - `backend/src/controllers/subscription.controller.ts` — upgrade, getHistory methods
- **Technologies:** Frontend form validation, Mongoose

## Demo Account Bypass
- **Description:** Special demo accounts bypass all subscription limits and AI credit restrictions.
- **How it works:** Accounts with `isDemoAccount` flag or matching `DEMO_ACCOUNT_EMAIL` env var bypass workspace/project/storage/AI credit checks.
- **Main files:**
  - `backend/src/utils/demo-account.ts` (46 lines)
  - `backend/src/middleware/subscription.middleware.ts` — bypass checks
- **Technologies:** Environment-based detection

---

# User Management

## User Profile Management
- **Description:** Profile CRUD with name, email, avatar upload, and read-only username.
- **How it works:** Users update first/last name via profile page. Avatar uploads are sent to Cloudinary via backend endpoints with automatic image compression (`quality: auto`, dimensions crop). The UI supports file upload, URL upload, avatar removal, and an interactive zoom overlay. Username and email are read-only after registration.
- **Main files:**
  - `backend/src/controllers/user.controller.ts` (408 lines)
  - `backend/src/services/user.service.ts` (53 lines)
  - `frontend/app/profile/page.tsx` (97 lines)
  - `frontend/app/settings/components/account-section.tsx` (152 lines)
  - `frontend/services/api-users.ts` (76 lines)
- **Technologies:** Cloudinary, Mongoose

## Account Deletion
- **Description:** Full account removal with confirmation dialog requiring typed phrase confirmation.
- **How it works:** User must type "delete my account" in a confirmation dialog before the deletion proceeds. Backend performs data cleanup.
- **Main files:**
  - `frontend/app/settings/components/danger-zone-section.tsx` (111 lines)
  - `backend/src/controllers/user.controller.ts` — deleteAccount method
- **Technologies:** React state management, confirmation dialogs

## User Blocking
- **Description:** Block/unblock users to prevent workspace invitations and interactions.
- **How it works:** Users can block other users by ID. Blocked users cannot be invited to workspaces. Block relationships stored in BlockedUser collection with compound unique index.
- **Main files:**
  - `backend/src/controllers/user.controller.ts` — blockUser, unblockUser, getBlockedUsers
  - `backend/src/schemas/blocked-user.schema.ts` (33 lines)
  - `frontend/app/blocked/page.tsx` (77 lines)
- **Technologies:** Mongoose unique compound index

## History Retention Settings
- **Description:** Configurable activity history auto-clear interval per user (Never / 24 hours / 7 days / 1 month / 1 year).
- **How it works:** Users set their preferred retention period. Background cleanup service runs every 60 seconds, checking user preferences and deleting expired activities.
- **Main files:**
  - `frontend/app/settings/components/history-section.tsx` (90 lines)
  - `backend/src/services/activity-cleanup.service.ts` (94 lines)
  - `backend/src/controllers/user.controller.ts` — getHistoryRetention, setHistoryRetention
- **Technologies:** Background cron job, Mongoose bulk delete

## Notification Preferences
- **Description:** Per-user configuration of notification types across email, push, and in-app channels.
- **How it works:** 8 boolean toggles: email (task assigned, comments, mentions, weekly digest), push (task assigned, comments, mentions), in-app (all). Persisted to localStorage and synced with server.
- **Main files:**
  - `frontend/app/settings/components/notifications-section.tsx` (68 lines)
  - `frontend/store/notification-prefs-store.ts` (68 lines)
  - `backend/src/controllers/user.controller.ts` — getNotificationPrefs, updateNotificationPrefs
- **Technologies:** Zustand (localStorage persistence), API sync

---

# UI/UX Features

## Landing Page
- **Description:** Marketing page for unauthenticated visitors with GSAP animations, feature highlights, testimonials, and pricing.
- **How it works:** Split sections: hero with animated text, feature grid (Lightning Fast, Enterprise Secure, Spatial Design), testimonials, transparent pricing (Starter/Pro/Enterprise), CTA, footer.
- **Main files:**
  - `frontend/app/page.tsx` (684 lines)
- **Technologies:** GSAP animations, Tailwind CSS, Radix UI

## Dashboard
- **Description:** Post-login landing view with analytics stat cards (Total Projects, Active Tasks, Completed Tasks, Team Size).
- **How it works:** Fetches analytics summary from `/analytics/dashboard` endpoint. Shows skeleton loading state. Each stat card links to the relevant section.
- **Main files:**
  - `frontend/app/dashboard/page.tsx` (117 lines)
  - `frontend/app/dashboard/skeleton.tsx` (73 lines)
  - `frontend/services/api-analytics.ts` (35 lines)
- **Technologies:** TanStack Query, Skeleton loading

## Dark Mode / Theme Switching
- **Description:** Dark/light mode with system preference detection and manual toggle.
- **How it works:** `ThemeProvider` listens to `prefers-color-scheme` media query and toggles `dark` class on `document.documentElement`. Manual override via Settings > Appearance. Supports Light/Dark/System options.
- **Main files:**
  - `frontend/providers/ThemeProvider.tsx` (40 lines)
  - `frontend/store/ui-store.ts` (50 lines)
  - `frontend/app/settings/components/appearance-section.tsx` (110 lines)
  - `frontend/app/globals.css` (187 lines) — light/dark CSS custom properties
  - `frontend/lib/themes.ts` (48 lines)
- **Technologies:** CSS custom properties, next-themes, Zustand

## Glassmorphism Design System
- **Description:** Frosted-glass UI components with backdrop blur, semi-transparent backgrounds, and hover shadow effects.
- **How it works:** CSS utility classes `.glass-panel` and `.glass-panel-heavy` with backdrop-filter blur. Components use these for consistent glassmorphism aesthetic.
- **Main files:**
  - `frontend/app/globals.css` (187 lines) — glass utility classes
  - `frontend/components/ui/glass-card.tsx` (75 lines) — GSAP tilt effect
  - `frontend/components/ui/button.tsx` (42 lines)
  - `frontend/components/ui/card.tsx` (42 lines)
  - `frontend/components/ui/dialog.tsx` (55 lines)
  - `frontend/components/ui/badge.tsx` (28 lines)
  - `frontend/components/ui/input.tsx` (17 lines)
  - `frontend/components/ui/textarea.tsx` (16 lines)
- **Technologies:** CSS backdrop-filter, Tailwind CSS

## GSAP Animations
- **Description:** Hardware-accelerated page and component animations using GSAP.
- **How it works:** `AnimatedText` component splits text into words and animates each with y-translate, opacity, and 3D rotation on scroll via ScrollTrigger. `GlassCard` supports mouse-tracked 3D tilt effect. Landing page uses GSAP for hero and section animations.
- **Main files:**
  - `frontend/components/ui/animated-text.tsx` (61 lines) — ScrollTrigger text animation
  - `frontend/components/ui/glass-card.tsx` (75 lines) — 3D tilt
  - `frontend/app/page.tsx` (684 lines) — landing page animations
- **Technologies:** GSAP 3.15, @gsap/react, ScrollTrigger

## Responsive Design
- **Description:** Fully responsive layout with mobile hamburger menu, overlay sidebar, and adaptive grid layouts.
- **How it works:** `AppLayout` includes a mobile menu overlay with slide-out drawer. Sidebar collapses to hamburger icon on mobile. Components use Tailwind responsive prefixes for adaptive layouts.
- **Main files:**
  - `frontend/components/layout/AppLayout.tsx` (93 lines)
  - `frontend/components/layout/Sidebar.tsx` (129 lines)
  - `frontend/components/layout/Header.tsx` (149 lines)
  - `frontend/components/responsive-nav.tsx` (65 lines)
  - `frontend/components/responsive-table.tsx` (90 lines)
  - `frontend/components/responsive-kanban.tsx` (60 lines)
  - `frontend/components/responsive-form.tsx` (55 lines)
  - `frontend/components/responsive-dialog.tsx` (60 lines)
- **Technologies:** Tailwind CSS, CSS media queries

## Global Search
- **Description:** Full-text search across projects and tasks with debounced input.
- **How it works:** Search input in header navigates to `/search?q=...`. Backend uses regex-based search with injection protection, scoped to user's accessible workspaces/projects. Returns up to 20 results per type.
- **Main files:**
  - `frontend/app/search/page.tsx` (164 lines)
  - `backend/src/controllers/search.controller.ts` (108 lines)
  - `backend/src/routes/search.routes.ts` (23 lines)
  - `frontend/hooks/use-debounce.ts` (24 lines)
- **Technologies:** MongoDB text/regex search, React Suspense for useSearchParams

## Infinite Scroll
- **Description:** IntersectionObserver-based infinite scroll component for paginated data.
- **How it works:** Renders a sentinel div, observes it with IntersectionObserver (threshold 0.1), triggers `onLoadMore` when visible. Shows skeleton loaders during loading.
- **Main files:**
  - `frontend/components/infinite-scroll.tsx` (60 lines)
- **Technologies:** IntersectionObserver API

## Toast Notifications
- **Description:** In-app toast notification system with auto-dismiss and type-based styling.
- **How it works:** `useToast` hook manages an array of toasts. Each toast has auto-generated ID, configurable duration (default 4000ms), and type (success/error/warning/info). `ToasterProvider` renders them in fixed-position stack.
- **Main files:**
  - `frontend/hooks/use-toast.ts` (45 lines)
  - `frontend/components/ui/toaster-provider.tsx` (26 lines)
- **Technologies:** React state, setTimeout

## Skeleton Loading
- **Description:** Loading placeholder components to prevent layout shift during data fetching.
- **How it works:** Multiple skeleton variants: page (title + grid cards), card (stacked card skeletons), list (avatar + text lines). Animated with Tailwind `animate-pulse`.
- **Main files:**
  - `frontend/components/loading-page.tsx` (76 lines)
  - `frontend/components/ui/skeleton.tsx` (14 lines)
  - `frontend/app/components/ui/skeleton.tsx` (5 lines)
  - `frontend/app/dashboard/skeleton.tsx` (73 lines)
- **Technologies:** Tailwind CSS animation

## Custom UI Component Library
- **Description:** Comprehensive design system with 14+ primitive components built on Radix UI.
- **Components:** Button (6 variants, 4 sizes), Card suite (5 subcomponents), Dialog (Radix-based modal), Badge (4 variants), Input, Textarea, Label, Switch, Separator, Skeleton, Tabs (4 subcomponents), Select (custom accessible dropdown), GlassCard (with GSAP tilt), AnimatedText (ScrollTrigger)
- **Main files:**
  - `frontend/components/ui/` (14 files)
  - `frontend/app/components/ui/` (12 files)
  - `frontend/components/select.tsx` (64 lines)
- **Technologies:** Radix UI primitives, class-variance-authority, Tailwind CSS

## Drawer / Off-Canvas Panel
- **Description:** Right-aligned slide-out panel with backdrop overlay and click-outside-to-close.
- **Main files:**
  - `frontend/components/drawer.tsx` (64 lines)
- **Technologies:** CSS transitions, React state

## Context Menu
- **Description:** Popup menu system for secondary actions with right-click support.
- **Main files:**
  - `frontend/components/context-menu.tsx` (62 lines)
- **Technologies:** React state, event handling

## Confirm Dialog
- **Description:** Reusable confirmation modal with default/destructive variants and imperative API.
- **How it works:** `useConfirm` hook returns a `confirm()` function that returns `Promise<boolean>`, enabling async confirmation flows.
- **Main files:**
  - `frontend/components/confirm-dialog.tsx` (45 lines)
  - `frontend/hooks/use-confirm.tsx` (64 lines)
- **Technologies:** React promises, Radix Dialog

## Empty State
- **Description:** Placeholder component for empty lists with icon, description, and CTA button.
- **Main files:**
  - `frontend/components/empty-state.tsx` (39 lines)
- **Technologies:** React

## Error Boundary
- **Description:** Fallback UI for rendering errors with navigation recovery options.
- **Main files:**
  - `frontend/components/error-boundary.tsx` (37 lines)
- **Technologies:** React error handling

## Pagination
- **Description:** Generic pagination hook with page clamping and change callbacks.
- **Main files:**
  - `frontend/hooks/use-pagination.ts` (42 lines)
  - `frontend/app/hooks/use-pagination.ts` (41 lines)
- **Technologies:** React hooks

## Sortable Data
- **Description:** Generic sort state hook with field/direction toggling.
- **Main files:**
  - `frontend/hooks/use-sort.ts` (36 lines)
- **Technologies:** React hooks

## Debounced Input
- **Description:** Value debouncing hook to prevent excessive API calls during search.
- **Main files:**
  - `frontend/hooks/use-debounce.ts` (24 lines)
- **Technologies:** setTimeout/clearTimeout

---

# Collaboration Features

## Team Chat
- **Description:** Workspace-scoped real-time messaging with @mention notifications.
- **How it works:** Messages are sent via API, stored in MongoDB, broadcast via Socket.IO to workspace room, and trigger notifications for @mentioned users.
- **Main files:**
  - `backend/src/controllers/chat.controller.ts` (168 lines)
  - `backend/src/schemas/chat-message.schema.ts` (40 lines)
  - `frontend/app/workspaces/[id]/page.tsx` — chat panel (489 lines)
  - `frontend/services/api-chat.ts` (39 lines)
- **Technologies:** Socket.IO, MongoDB, @mention parsing

## Workspace Invitations
- **Description:** Invite users to workspaces via email/username with accept/reject flow.
- **How it works:** Admins invite users by email or username. Invitation stored in database with pending status. Invitee can accept (joins workspace as member) or reject. Blocked users cannot be invited. Real-time notifications on invitation events.
- **Main files:**
  - `backend/src/controllers/invitation.controller.ts` (269 lines)
  - `backend/src/schemas/invitation.schema.ts` (43 lines)
  - `backend/src/routes/invitation.routes.ts` (59 lines)
  - `frontend/app/notifications/page.tsx` — shows pending invitations
  - `frontend/services/api-invitations.ts` (28 lines)
- **Technologies:** Socket.IO, Mongoose

## Project Comments
- **Description:** Threaded discussions on projects with real-time delivery.
- **How it works:** Users add text comments to projects. Comments are stored in the ProjectComment collection, indexed by project and createdAt. New comments emit `project:comment-added` via Socket.IO.
- **Main files:**
  - `backend/src/controllers/project-comment.controller.ts` (99 lines)
  - `backend/src/schemas/project-comment.schema.ts` (36 lines)
  - `frontend/services/api-project-comments.ts` (25 lines)
- **Technologies:** Socket.IO, Mongoose

## Task Comments with Mentions & Reactions
- **Description:** Comment threads on tasks with @mention support and emoji reactions.
- **How it works:** Comments are embedded subdocuments within tasks. Each comment has text, user reference, mentions array, and reactions map. Mentioned users receive notifications.
- **Main files:**
  - `backend/src/controllers/task.controller.ts` — addComment method
  - `backend/src/schemas/task.schema.ts` — embedded comments subdocument
- **Technologies:** Mongoose embedded documents

## File Management
- **Description:** Upload, download, list, and delete files at workspace and project levels with storage quota tracking.
- **How it works:** Multer processes multipart uploads to local disk (uploads/ directory). Files have UUID names to prevent collisions. Metadata stored in WorkspaceFile/ProjectFile collections. Quota checked against subscription plan. Files downloadable via authenticated endpoints. Real-time socket events on upload/delete.
- **Main files:**
  - `backend/src/controllers/workspace-file.controller.ts` (201 lines)
  - `backend/src/controllers/project-file.controller.ts` (217 lines)
  - `backend/src/middleware/upload.middleware.ts` (38 lines) — Multer config
  - `backend/src/schemas/workspace-file.schema.ts` (47 lines)
  - `backend/src/schemas/project-file.schema.ts` (48 lines)
  - `frontend/services/api-file-uploads.ts` (69 lines)
- **Technologies:** Multer, Cloudinary (avatars), local filesystem, Socket.IO

## Analytics Dashboard
- **Description:** Visual dashboards for team performance and project health metrics.
- **How it works:** Backend aggregates task completion rates across projects in a workspace. Returns counts for total/active projects, completed/in-progress/overdue tasks, and team size.
- **Main files:**
  - `backend/src/controllers/analytics.controller.ts` (103 lines)
  - `backend/src/services/analytics.service.ts` (36 lines)
  - `backend/src/routes/analytics.routes.ts` (25 lines)
  - `frontend/app/dashboard/page.tsx` (117 lines)
  - `frontend/services/api-analytics.ts` (35 lines)
- **Technologies:** Mongoose aggregation, React

## Sprint Calendar
- **Description:** Calendar view for sprint planning (currently static/placeholder).
- **Main files:**
  - `frontend/app/calendar/page.tsx` (37 lines)
- **Technologies:** React

## Reports
- **Description:** Analytics reports page (currently placeholder with static content sections).
- **Main files:**
  - `frontend/app/reports/page.tsx` (44 lines)
- **Technologies:** React, GlassCard

---

# Authentication & Security

## Security Measures
- **Description:** Comprehensive security implementation across the stack.
- **Measures:**
  - **CORS:** Origin whitelist from `CORS_ORIGINS` env var, credentials allowed
  - **Helmet:** HTTP security headers (X-XSS-Protection, Strict-Transport-Security, X-Frame-Options, etc.)
  - **Rate Limiting:** 3 tiers (global 200/15min, auth 10/15min, API 100/1min)
  - **Password Hashing:** bcryptjs with salt rounds (12)
  - **JWT:** Short-lived access tokens (15 min), optional refresh rotation
  - **Input Validation:** Zod schemas prevent NoSQL injection and malformed payloads
  - **File Validation:** Multer with 100MB size limit
  - **Authorization:** Token middleware on all protected routes, ownership checks
  - **Error Handling:** Global error middleware, no stack traces in production
- **Main files:**
  - `backend/src/middleware/cors.middleware.ts` (35 lines)
  - `backend/src/middleware/helmet.middleware.ts` (20 lines)
  - `backend/src/middleware/rateLimiter.middleware.ts` (49 lines)
  - `backend/src/middleware/error.middleware.ts` (72 lines) — AppError class + global handler
  - `backend/src/middleware/auth.middleware.ts` (61 lines)
  - `backend/src/middleware/validation.middleware.ts` (43 lines)
- **Technologies:** Helmet, CORS, express-rate-limit, bcryptjs, jsonwebtoken, Zod

## Error Handling
- **Description:** Unified error handling across backend and frontend.
- **How it works:** Backend: global error middleware catches unhandled errors, logs with Winston (including IP/route in dev), returns standardized JSON `{ success, error, statusCode }`. Custom `AppError` class for operational errors. Frontend: Axios interceptors handle 401/403 with auto-refresh, React error boundaries, toast notifications.
- **Main files:**
  - `backend/src/middleware/error.middleware.ts` (72 lines)
  - `backend/src/utils/logger.ts` (46 lines) — Winston
  - `frontend/axios.ts` (125 lines) — refresh interceptor
  - `frontend/components/error-boundary.tsx` (37 lines)
  - `frontend/hooks/use-toast.ts` (45 lines)
- **Technologies:** Winston, Axios interceptors, React error boundaries

---

# DevOps & Deployment

## Structured Logging
- **Description:** Winston-based logging with console (colorized, dev only) and file transports.
- **How it works:** Logs to `logs/error.log` (errors only) and `logs/combined.log` (all levels). Console transport colorized for development. Log level configurable via `LOG_LEVEL` env var.
- **Main files:**
  - `backend/src/utils/logger.ts` (46 lines)
  - `backend/logs/` — log output directory
- **Technologies:** Winston 3.13

## Health Check Endpoint
- **Description:** GET `/health` endpoint returning server status and uptime.
- **Main files:**
  - `backend/src/index.ts` — mounted at root
- **Technologies:** Express.js

## Path Aliases
- **Description:** TypeScript path aliases (`@/*`) for clean import paths in both frontend and backend.
- **Main files:**
  - `backend/tsconfig.json` — `"@/*": ["src/*"]`
  - `frontend/tsconfig.json` — `"@/*": ["./*"]`
- **Technologies:** TypeScript, module resolution

## ESLint Configuration
- **Description:** Strict linting with TypeScript ESLint rules (backend) and Next.js core-web-vitals + TypeScript rules (frontend).
- **Main files:**
  - `frontend/eslint.config.mjs` (18 lines) — flat config with nextVitals + nextTs
- **Technologies:** ESLint, typescript-eslint, eslint-config-next

## Development Scripts
- **Description:** Hot-reload development, TypeScript compilation, and test execution scripts.
- **Backend Scripts:**
  - `dev`: `tsx watch src/main.ts` — hot-reload development server
  - `build`: `tsc --project tsconfig.json` — compile to dist/
  - `start`: `node dist/main.js` — production server
  - `lint`: `eslint "src/**/*.ts"`
  - `test`: `jest --runInBand`
- **Frontend Scripts:**
  - `dev`: `next dev` — development server
  - `build`: `next build` — production build
  - `start`: `next start` — production server
  - `lint`: `eslint`
- **Main files:**
  - `backend/package.json`
  - `frontend/package.json`
- **Technologies:** tsx, tsc, next, jest, eslint

---

# Project Architecture

## Layered Architecture

```
Frontend (Next.js 16)              Backend (Express.js)              Database
┌──────────────────────┐          ┌─────────────────────────┐       ┌──────────┐
│  App Router Pages    │ ──HTTP─→ │  Routes                 │ ────→ │ MongoDB  │
│  React Components    │          │    → Middleware Chain    │       │(Mongoose)│
│  Zustand Stores      │ ←─HTTP─ │      → Controllers      │ ←──── │          │
│  TanStack Query      │          │        → Services       │       └──────────┘
│  Socket.IO Client    │ ──WS──→ │          → Repositories  │
└──────────────────────┘          │            → Schemas     │
                                  └─────────────────────────┘
                                           ↕
                                   Socket.IO Server
                                  (Real-time events)
```

## Design Patterns
- **Repository Pattern:** Abstracts database operations behind interfaces
- **Service Layer:** Encapsulates business logic away from HTTP concerns
- **Controller Layer:** Thin handlers that extract request data and delegate
- **Middleware Chain:** Auth, validation, rate limiting, and subscription checks compose in sequence
- **Observer Pattern:** Socket.IO enables real-time push notifications
- **Singleton Pattern:** Socket.IO instance, API client, subscription service
- **Plugin Pattern:** Mongoose plugins for timestamps, soft-delete, audit logging
- **Factory Pattern:** Express app creation via `createApp()`

## Request Flow
```
Client → CORS → Helmet → Rate Limiter → Auth Middleware → Validation → Subscription Check → Controller → Service → Repository → MongoDB → Response
```

## Authentication Flow
```
Login → Validate credentials (bcryptjs) → Generate JWT (15min access + 7day refresh) → Set refresh as HTTP-only cookie → Store access token in Zustand (persisted to localStorage)
```

## Token Refresh Flow
```
API 401/403 → Axios interceptor → POST /auth/refresh → Validate refresh token → Issue new access token → Retry original request
```

---

# Dependencies

## Backend Production Dependencies
| Dependency | Version | Purpose |
|-----------|---------|---------|
| bcryptjs | ^2.4.3 | Password hashing |
| cloudinary | ^2.5.1 | Cloud file storage (avatars) |
| cors | ^2.8.5 | CORS configuration |
| dotenv | ^16.4.5 | Environment variable loading |
| express | ^4.19.2 | HTTP server framework |
| express-rate-limit | ^7.4.1 | Rate limiting |
| express-validator | ^7.2.0 | Request validation (legacy) |
| helmet | ^8.0.0 | HTTP security headers |
| jsonwebtoken | ^9.0.2 | JWT generation/verification |
| mongoose | ^8.5.1 | MongoDB ODM |
| multer | ^1.4.5-lts.1 | File upload handling |
| nodemailer | ^6.9.14 | Email delivery |
| socket.io | ^4.7.5 | Real-time communication |
| uuid | ^14.0.1 | Unique ID generation |
| winston | ^3.13.0 | Structured logging |
| zod | ^3.23.8 | Schema validation |

## Backend Development Dependencies
| Dependency | Version | Purpose |
|-----------|---------|---------|
| typescript | ^5.5.3 | TypeScript compiler |
| tsx | ^4.16.2 | TypeScript execution for dev |
| ts-jest | ^29.2.2 | Jest TypeScript transformer |
| jest | ^29.7.0 | Test runner (configured, no tests written) |
| eslint | ^8.57.0 | Code linting |
| @typescript-eslint/* | ^7.16.0 | TypeScript ESLint rules |
| @types/* | Various | TypeScript type definitions |

## Frontend Production Dependencies
| Dependency | Version | Purpose |
|-----------|---------|---------|
| next | 16.2.6 | React framework (App Router) |
| react | 19.2.4 | UI library |
| react-dom | 19.2.4 | React DOM renderer |
| @tanstack/react-query | ^5.101.2 | Server state management |
| zustand | ^5.0.14 | Client state management |
| gsap | ^3.15.0 | Animations |
| @gsap/react | ^2.1.2 | GSAP React integration |
| axios | ^1.18.1 | HTTP client |
| socket.io-client | ^4.8.3 | WebSocket client |
| lucide-react | ^1.23.0 | Icon set |
| tailwindcss | ^4 | CSS framework |
| clsx | ^2.1.1 | Conditional class names |
| tailwind-merge | ^3.6.0 | Tailwind class merging |
| class-variance-authority | ^0.7.1 | Component variants |
| @radix-ui/react-dialog | ^1.1.18 | Modal dialog primitive |
| @radix-ui/react-label | ^2.1.11 | Label primitive |
| @radix-ui/react-separator | ^1.1.11 | Separator primitive |
| @radix-ui/react-slot | ^1.3.0 | Slot composition |
| @radix-ui/react-switch | ^1.3.2 | Toggle switch primitive |
| @radix-ui/react-tabs | ^1.1.16 | Tab primitive |
| next-themes | ^0.4.6 | Theme management |
| dayjs | ^1.11.21 | Date formatting |
| zod | ^4.4.3 | Client-side validation |

## Frontend Development Dependencies
| Dependency | Version | Purpose |
|-----------|---------|---------|
| typescript | ^5 | TypeScript compiler |
| @tailwindcss/postcss | ^4 | Tailwind CSS processing |
| @types/node | ^20 | Node.js types |
| @types/react | ^19 | React types |
| @types/react-dom | ^19 | React DOM types |
| eslint | ^9 | Linting |
| eslint-config-next | 16.2.6 | Next.js ESLint config |

---

# Folder Structure Overview

```
FlowIQ-Main/
├── .vscode/                              # VS Code settings
│   └── settings.json
├── skills.json                           # Agent skills config
├── README.md                             # Project documentation (1,374 lines)
│
├── backend/                              # Express.js API server (~6,789 lines)
│   ├── src/
│   │   ├── main.ts                       # Server entry point (50 lines)
│   │   ├── index.ts                      # Express app factory (50 lines)
│   │   ├── config/                       # 9 configuration files
│   │   ├── controllers/                  # 14 HTTP handlers
│   │   ├── middleware/                   # 8 middleware functions
│   │   ├── models/                       # 3 legacy Mongoose models
│   │   ├── plugins/                      # 3 Mongoose plugins
│   │   ├── repositories/                 # 6 data access classes
│   │   ├── routes/                       # 16 route files (109+ endpoints)
│   │   ├── schemas/                      # 17 Mongoose/Zod schemas
│   │   ├── services/                     # 14 business logic services
│   │   ├── sockets/                      # 1 socket event handler
│   │   ├── types/                        # 2 type definition files
│   │   ├── utils/                        # 5 utility functions
│   │   ├── validators/                   # 4 express-validator schemas
│   │   └── api/                          # 1 placeholder file
│   ├── tests/                            # (empty — no tests written)
│   ├── uploads/                          # Local file uploads (dev)
│   ├── logs/                             # Winston log output
│   ├── .env.example                      # Environment template
│   ├── package.json
│   ├── tsconfig.json
│   └── package-lock.json
│
└── frontend/                             # Next.js 16 client (~11,455 lines)
    ├── app/                              # 22 pages + layouts + global CSS
    │   ├── page.tsx                      # Landing page (684 lines)
    │   ├── layout.tsx                    # Root layout (63 lines)
    │   ├── globals.css                   # Global styles (187 lines)
    │   ├── blocked/                      # Blocked users page
    │   ├── calendar/                     # Sprint calendar (placeholder)
    │   ├── components/ui/                # 12 UI primitives (page-level)
    │   ├── dashboard/                    # Dashboard + skeleton
    │   ├── dependency-graph/             # Task dependency DAG viz
    │   ├── forgot-password/              # Password recovery flow
    │   ├── history/                      # Activity audit log
    │   ├── hooks/                        # 1 custom hook
    │   ├── login/                        # Login page
    │   ├── notifications/                # Notification center
    │   ├── profile/                      # Profile settings
    │   ├── projects/                     # Project list, detail, tasks, create
    │   ├── register/                     # Registration page
    │   ├── reports/                      # Reports (placeholder)
    │   ├── search/                       # Global search
    │   ├── settings/                     # Settings with 5 section components
    │   ├── subscription/                 # Subscription plans & payment
    │   └── workspaces/                   # Workspace list, detail, create
    ├── components/                       # 37 reusable components
    │   ├── ui/                           # 14 design system primitives
    │   ├── layout/                       # 4 app shell components
    │   ├── kanban/                       # 2 Kanban board components
    │   └── (root)                        # 17 shared components
    ├── config/                           # 1 API config file
    ├── contexts/                         # 1 React context
    ├── hooks/                            # 5 custom hooks
    ├── lib/                              # 3 utility modules
    ├── providers/                        # 3 context providers
    ├── services/                         # 17 API service files + Socket.IO
    ├── store/                            # 3 Zustand stores
    ├── types/                            # 2 type definition files
    ├── public/                           # 2 favicon files
    ├── .env.local.example                # Frontend env template
    ├── .gitignore
    ├── axios.ts                          # Core Axios client (125 lines)
    ├── AGENTS.md                         # Next.js agent rules
    ├── CLAUDE.md                         # Claude agent rules
    ├── package.json
    ├── tsconfig.json
    ├── next.config.ts
    ├── postcss.config.mjs
    ├── eslint.config.mjs
    └── next-env.d.ts
```

---

# Summary

| Metric | Count |
|--------|-------|
| **Total Features Detected** | 42 |
| **Total Technologies Used** | 38 |
| **Total Programming Languages** | 3 (TypeScript, CSS, JSON/Config) |
| **Total Frontend Libraries** | 23 |
| **Total Backend Libraries** | 16 |
| **Total Frameworks** | 3 (Next.js, Express.js, Mongoose) |
| **Total API Endpoints** | 109+ |
| **Total Pages/Routes** | 22 |
| **Total Components** | 49 |
| **Total Database Schemas** | 17 |
| **Total API Routes (files)** | 16 |
| **Total Services** | 14 (backend) + 17 (frontend) |
| **Total Hooks** | 6 |
| **Total Context Providers** | 3 |
| **Total Middleware** | 8 |
| **Total Utility Files** | 5 (backend) + 3 (frontend) |
| **Total Zustand Stores** | 3 |
| **Total Config Files** | 10 (backend) + 1 (frontend) |
| **Total Repository Classes** | 6 |
| **Total Source Files** | ~234 |
| **Total Source Lines** | ~22,768 |
| **Backend Lines** | ~6,789 |
| **Frontend Lines** | ~15,979 |
