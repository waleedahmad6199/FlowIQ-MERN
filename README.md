# FlowIQ — Next-Generation Project Management Platform

![FlowIQ Cover](https://via.placeholder.com/1200x600?text=FlowIQ+Project+Management)

FlowIQ is a state-of-the-art, real-time collaborative project management platform designed for modern, high-velocity engineering and design teams. It provides a lightweight, "zero-gravity" interface for managing complex workflows, tracking tasks across workspaces, and forecasting team velocity utilizing AI-powered assistance.

**Intended Audience:**
- Software Engineering Teams
- Product & Project Managers
- Design Agencies
- Enterprise Organizations requiring regulated data storage and access control

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Functional Requirements](#functional-requirements)
- [Non-Functional Requirements](#non-functional-requirements)
- [Tech Stack](#tech-stack)
- [Folder Structure](#folder-structure)
- [Architecture](#architecture)
- [Request Flow](#request-flow)
- [Component Hierarchy](#component-hierarchy)
- [Database Schema](#database-schema)
- [API Documentation](#api-documentation)
- [Authentication & Authorization](#authentication--authorization)
- [Real-Time Architecture](#real-time-architecture)
- [AI Integration](#ai-integration)
- [File Storage](#file-storage)
- [Subscription & Billing](#subscription--billing)
- [Environment Variables](#environment-variables)
- [Dependencies](#dependencies)
- [Scripts](#scripts)
- [Installation](#installation)
- [Running Locally](#running-locally)
- [Production Build](#production-build)
- [Deployment](#deployment)
- [Security](#security)
- [Error Handling](#error-handling)
- [Performance Optimizations](#performance-optimizations)
- [Code Style](#code-style)
- [Future Improvements](#future-improvements)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

FlowIQ solves the problem of synchronization lag and cumbersome configuration management in large organizations. Traditional tools enforce rigid locks and slow updates, but FlowIQ utilizes a distributed micro-state architecture powered by **Socket.IO** to keep teams aligned automatically without system delays.

**Why FlowIQ exists:**
- Eliminates the need to manually refresh for updates
- Provides AI-assisted task generation and management
- Offers tiered subscription plans for scaling teams
- Maintains a fully auditable activity log of all changes

---

## Features

### Workspace & Project Management
- **Multi-Org Clustering**: Isolate and scale team units fluidly across workspaces
- **Dynamic Workspaces**: Create multiple workspaces with customizable settings
- **Kanban Boards**: Real-time visual task tracking with drag-and-drop reordering
- **Timeline View**: Interactive visual history graph plotting activity frequency over time
- **Sprint Calendars**: Manage agile sprints with a visual calendar view
- **Project Templates**: Create projects with AI-generated task breakdowns
- **Dependency Graph**: Visualize task dependencies as an interactive SVG graph
- **Task Duplication**: Clone tasks with all subtasks, attachments, and metadata
- **Task Archiving**: Archive tasks instead of deleting for history preservation

### Collaboration & Communication
- **Real-Time Sync**: Socket.IO integration for instant UI updates across all clients
- **Team Chat**: Workspace-scoped real-time messaging channels
- **Project Comments**: Threaded discussions with emoji reactions
- **Activity Feeds**: Granular audit logs tracking every entity change
- **Member Management**: Invite, join, and manage workspace/project members with roles

### Task Management
- **Deep Task Architecture**: Subtasks, dependencies (blockers/predecessors), and custom priorities
- **Custom Labels & Priorities**: Tag and prioritize items with color-coded labels
- **Time Tracking**: Estimate and log actual hours spent on tasks
- **File Attachments**: Upload files bound to tasks with size tracking
- **Drag-and-Drop Reordering**: Robust Kanban drag-and-drop mechanics supporting cross-column and empty-state drops
- **Delay Tracking**: Auto-detect and mark overdue tasks with delay duration
- **Advanced Filters**: Search, filter by status/assignee/priority across projects

### AI & Analytics
- **AI Task Generation**: Generate full task breakdowns from a project description using Groq AI
- **Smart Date Assignment**: AI generates start dates and due dates for subtasks
- **Activity Analytics**: Visual dashboards for team performance and project health
- **Usage Analytics**: Track workspace activity, member engagement, and trends

### Notifications
- **In-App Notifications**: Real-time alerts for assignments, comments, and updates
- **Unread Count Badge**: Global notification count in the header
- **Notification Preferences**: Per-user configuration of notification types
- **Mark Read/Unread**: Individual and bulk notification management

### Subscription & Billing
- **Tiered Plans**: Free, Professional ($15/mo), and Enterprise tiers
- **Plan Enforcement**: Server-side limits on workspaces, projects, storage, and AI credits
- **AI Credit System**: Monthly allowance of AI operations per plan tier
- **Storage Quotas**: Separate limits for workspace and personal storage
- **Payment Flow**: Dummy payment dialog with card validation
- **Billing History**: Track all plan changes and payments
- **Demo Account Bypass**: Special accounts can bypass all subscription limits

### User Management
- **Profile Management**: Update name, email, and password. Upload avatars via file or URL with automatic Cloudinary compression.
- **Account Deletion**: Full account removal with data cleanup
- **History Retention**: Configurable activity history retention period
- **Block/Unblock Users**: Manage blocked users list

---

## Functional Requirements

*Inferred from implementation*

### Authentication
- User registration with email verification code
- Login with email and password
- Logout with server-side session invalidation
- JWT-based token authentication (access + refresh tokens)
- Automatic token refresh on 401/403 responses
- Password reset flow (send code → verify → reset)
- Protected routes require valid JWT

### Workspace Management
- Create, read, update, and delete workspaces
- Join workspace via invitation code
- Add and remove workspace members
- Role-based member management (admin, member)
- Workspace-specific settings (theme, time tracking)

### Project Management
- Create, read, update, delete, and archive projects
- Associate projects with workspaces or keep personal
- AI-assisted project creation with auto-generated tasks
- Duplicate projects with all associated data
- Invite and manage project members

### Task Management
- Full CRUD operations on tasks
- Subtask creation within tasks
- Task dependency management (add/remove)
- Task reordering within status columns (drag-drop + buttons + position input)
- Task assignment to users
- Priority setting (low, medium, high, urgent)
- Status transitions (todo, in-progress, done)
- Time estimation and logging
- Comments with mentions and reactions
- File attachments to tasks
- Delay tracking (auto-set on overdue, manual set/clear)
- Archive and restore

### Real-Time Updates
- Socket.IO rooms scoped to workspaces and projects
- Events for: task created/updated/deleted/reordered, project changes, chat messages, notifications
- Auto-join/leave rooms on workspace/project access

### Search
- Global text search across tasks by name and description
- Server-side search with MongoDB text indexes

### Notifications
- Create notifications for task assignments, comments, mentions
- Fetch unread count
- Mark individual or all notifications as read
- Configurable notification preferences

### File Management
- Upload files to workspaces and projects
- List, download, and delete files
- Storage quota tracking against subscription plan

### Subscription & Billing
- Fetch current subscription and usage
- View available plans with pricing
- Upgrade/downgrade plans
- Payment dialog with dummy card validation
- Billing history
- Monthly AI credit reset
- Plan-based enforcement on: workspaces, projects, storage, AI credits

---

## Non-Functional Requirements

| Attribute | Implementation |
|-----------|---------------|
| **Performance** | GSAP hardware-accelerated animations, React memoization, TanStack Query caching, Socket.IO room-scoped broadcasts |
| **Scalability** | Express/Node backend horizontally scalable with MongoDB, stateless JWT auth, socket.io-redis (configurable) |
| **Security** | Helmet HTTP headers, CORS policy, bcryptjs password hashing, JWT short-lived tokens, refresh rotation, rate limiting |
| **Reliability** | Unified error handling middleware, Winston structured logging, activity cleanup service, graceful error boundaries |
| **Maintainability** | Strict TypeScript across full stack, ESLint enforcement, modular MVC backend, feature-based frontend organization |
| **Accessibility** | Radix UI primitives ensuring ARIA compliance, keyboard-navigable components, semantic HTML |
| **Responsiveness** | Tailwind CSS responsive design, mobile sidebar with overlay, adaptive grid layouts |
| **Modularity** | Repository pattern for data access, service layer for business logic, controller layer for HTTP concerns |
| **Validation** | Zod schemas for request validation both frontend and backend, Mongoose schema validation |

---

## Tech Stack

### Frontend

| Category | Technology | Purpose |
|----------|-----------|---------|
| **Framework** | Next.js 16.2.6 (App Router) | SSR, SSG, ISR, file-based routing |
| **UI Library** | React 19.2.4 | Component-based UI architecture |
| **Styling** | Tailwind CSS v4 | Utility-first responsive styling |
| **Animations** | GSAP 3.15 + @gsap/react 2.1.2 | Hardware-accelerated page/component animations |
| **State (Server)** | TanStack React Query 5.101 | Server state caching, deduplication, background refetching |
| **State (Client)** | Zustand 5.0.14 | Lightweight client-side state management |
| **Icons** | Lucide React 1.23 | Consistent open-source icon set |
| **UI Primitives** | Radix UI (Dialog, Label, Separator, Slot, Switch, Tabs) | Accessible, unstyled component primitives |
| **HTTP Client** | Axios 1.18 | API communication with interceptors |
| **Real-Time Client** | Socket.IO Client 4.8 | WebSocket-based real-time updates |
| **Theme** | next-themes 0.4 | Dark/light mode with system preference detection |
| **Utilities** | clsx, tailwind-merge, class-variance-authority | Class name composition |
| **Dates** | dayjs 1.11 | Date formatting and manipulation |
| **Validation** | Zod 4.4 | Schema validation |
| **Forms** | Native React state | Controlled form inputs |

### Backend

| Category | Technology | Purpose |
|----------|-----------|---------|
| **Runtime** | Node.js | JavaScript runtime |
| **Framework** | Express 4.19 | HTTP server and routing |
| **Language** | TypeScript 5.5 | Type safety and developer experience |
| **Database** | MongoDB + Mongoose 8.5 | Document database with ODM |
| **Real-Time** | Socket.IO 4.7 | Bidirectional event-based communication |
| **Auth** | jsonwebtoken 9.0 + bcryptjs 2.4 | JWT generation and password hashing |
| **Validation** | Zod 3.23 + express-validator 7.2 | Request payload validation |
| **Security** | Helmet 8.0 + CORS + express-rate-limit 7.4 | HTTP security headers and rate limiting |
| **File Uploads** | Multer 1.4 + Cloudinary 2.5 | Multipart upload handling and cloud storage |
| **Email** | Nodemailer 6.9 | SMTP email delivery |
| **Logging** | Winston 3.13 | Structured logging |
| **ID Generation** | uuid 14.0 | Unique identifier generation |

### Dev & Build Tools

| Category | Technology | Purpose |
|----------|-----------|---------|
| **Package Manager** | npm | Dependency management |
| **TypeScript Runner** | tsx 4.16 | TypeScript execution for development |
| **Build** | tsc | TypeScript compilation to CommonJS |
| **Testing** | Jest 29 + ts-jest 29 | Unit and integration testing |
| **Linting** | ESLint 8.57 + typescript-eslint 7.16 | Code quality enforcement |
| **Frontend Build** | Next.js Turbopack | Optimized production builds |
| **CSS** | PostCSS + @tailwindcss/postcss | CSS processing pipeline |

---

## Folder Structure

```
FlowIQ-Main/
│
├── backend/                              # Express.js API server
│   ├── src/
│   │   ├── config/                       # Environment & service configuration
│   │   │   ├── cloudinary.config.ts      # Cloudinary credentials
│   │   │   ├── database.ts               # MongoDB connection setup
│   │   │   ├── email.config.ts           # SMTP server configuration
│   │   │   ├── groq.config.ts            # Groq AI API configuration
│   │   │   ├── jwt.config.ts             # JWT secret & expiration settings
│   │   │   ├── nodemailer.config.ts      # Nodemailer transport factory
│   │   │   ├── redis.ts                  # Redis config (placeholder/empty)
│   │   │   ├── subscription.config.ts    # Plan limits and pricing
│   │   │   └── upload.ts                 # Multer upload configuration
│   │   │
│   │   ├── controllers/                  # HTTP request handlers
│   │   │   ├── activity.controller.ts    # Activity feed CRUD
│   │   │   ├── analytics.controller.ts   # Analytics data endpoints
│   │   │   ├── auth.controller.ts        # Registration, login, logout, refresh
│   │   │   ├── chat.controller.ts        # Workspace chat messaging
│   │   │   ├── invitation.controller.ts  # Workspace invitation management
│   │   │   ├── notification.controller.ts # Notification CRUD & preferences
│   │   │   ├── project-file.controller.ts # Project-scoped file management
│   │   │   ├── project-comment.controller.ts # Project comment CRUD
│   │   │   ├── project.controller.ts     # Project CRUD with AI generation
│   │   │   ├── search.controller.ts      # Global search across entities
│   │   │   ├── subscription.controller.ts # Subscription & billing operations
│   │   │   ├── task.controller.ts        # Full task CRUD with dependencies/delays
│   │   │   ├── user.controller.ts        # User profile & account management
│   │   │   ├── webhook.controller.ts     # External webhook receiver
│   │   │   └── workspace-file.controller.ts # Workspace-scoped file management
│   │   │
│   │   ├── middleware/                   # Express middleware
│   │   │   ├── auth.middleware.ts        # JWT verification & user extraction
│   │   │   ├── cors.middleware.ts        # CORS configuration
│   │   │   ├── error.middleware.ts       # Global error handler
│   │   │   ├── helmet.middleware.ts      # HTTP security headers
│   │   │   ├── rateLimiter.middleware.ts # Rate limiting for auth routes
│   │   │   ├── subscription.middleware.ts # Plan limit enforcement
│   │   │   ├── upload.middleware.ts      # Multer file upload handling
│   │   │   └── validation.middleware.ts  # Zod schema validation
│   │   │
│   │   ├── models/                       # Legacy Mongoose models (redundant with schemas/)
│   │   ├── repositories/                # Data access layer (Repository pattern)
│   │   │   ├── base.repository.ts       # Generic CRUD base class
│   │   │   ├── notification.repo.ts     # Notifications data access
│   │   │   ├── project.repo.ts          # Project data access
│   │   │   ├── task.repo.ts             # Task data access
│   │   │   ├── user.repo.ts             # User data access
│   │   │   └── workspace.repo.ts        # Workspace data access
│   │   │
│   │   ├── routes/                       # Express route definitions
│   │   │   ├── index.ts                 # Route aggregator (mounts all sub-routers)
│   │   │   ├── activity.routes.ts       # /activities endpoints
│   │   │   ├── analytics.routes.ts      # /analytics endpoints
│   │   │   ├── auth.routes.ts           # /auth endpoints
│   │   │   ├── chat.routes.ts           # /chat endpoints
│   │   │   ├── invitation.routes.ts     # /invitations endpoints
│   │   │   ├── notification.routes.ts   # /notifications endpoints
│   │   │   ├── project-file.routes.ts   # /projects/:id/files endpoints
│   │   │   ├── project-comment.routes.ts # /project-comments endpoints
│   │   │   ├── project.routes.ts        # /projects endpoints
│   │   │   ├── search.routes.ts         # /search endpoints
│   │   │   ├── subscription.routes.ts   # /subscription endpoints
│   │   │   ├── task.routes.ts           # /tasks endpoints
│   │   │   ├── user.routes.ts           # /users endpoints
│   │   │   ├── webhook.routes.ts        # /webhooks endpoints
│   │   │   └── workspace.routes.ts      # /workspaces endpoints
│   │   │
│   │   ├── schemas/                      # Mongoose schemas (database models)
│   │   │   ├── activity.schema.ts       # Activity log entries
│   │   │   ├── billing-history.schema.ts # Subscription payment history
│   │   │   ├── blocked-user.schema.ts   # Blocked user records
│   │   │   ├── chat.schema.ts           # Workspace chat messages
│   │   │   ├── common.schema.ts         # Shared schema fields/methods
│   │   │   ├── invitation.schema.ts     # Workspace invitations
│   │   │   ├── notification-prefs.schema.ts # User notification preferences
│   │   │   ├── notification.schema.ts   # In-app notifications
│   │   │   ├── project-file.schema.ts   # Project file metadata
│   │   │   ├── project.schema.ts        # Projects
│   │   │   ├── subscription.schema.ts   # User subscriptions with limits
│   │   │   ├── task.schema.ts           # Tasks with full feature set
│   │   │   ├── user.schema.ts           # Users with auth fields
│   │   │   ├── workspace-file.schema.ts # Workspace file metadata
│   │   │   └── workspace.schema.ts      # Workspaces with members
│   │   │
│   │   ├── services/                     # Core business logic
│   │   │   ├── activity-cleanup.service.ts # Periodic activity log cleanup
│   │   │   ├── activity.service.ts      # Activity log creation
│   │   │   ├── ai.service.ts            # Groq AI integration for task generation
│   │   │   ├── analytics.service.ts     # Analytics computation
│   │   │   ├── auth.service.ts          # Authentication business logic
│   │   │   ├── email.service.ts         # Email sending via Nodemailer
│   │   │   ├── notification.service.ts  # Notification creation & dispatch
│   │   │   ├── socket.io.ts             # Socket.IO instance management
│   │   │   ├── socket.socketHandler.ts  # Socket.IO event handlers + rooms
│   │   │   └── subscription.service.ts  # Subscription CRUD, usage, reset
│   │   │
│   │   ├── sockets/                      # Socket.IO event definitions
│   │   │   └── task.socket.ts           # Task-specific socket events (unused)
│   │   │
│   │   ├── types/                        # TypeScript type definitions
│   │   │   ├── express.d.ts             # Express Request augmentation
│   │   │   └── index.ts                 # Shared backend types
│   │   │
│   │   ├── utils/                        # Helper utilities
│   │   │   ├── demo-account.ts          # Demo account detection & bypass
│   │   │   ├── email.html.ts            # HTML email template builder
│   │   │   ├── generate-id.ts           # Unique ID generation
│   │   │   ├── logger.ts                # Winston logger setup
│   │   │   └── project-access.ts        # Project access control checks
│   │   │
│   │   ├── validators/                   # Zod validation schemas
│   │   │   ├── auth.validators.ts       # Login/register validation
│   │   │   ├── login.schema.ts          # Login payload schema
│   │   │   ├── profile.schema.ts        # Profile update schema
│   │   │   └── reset-password.schema.ts # Password reset schema
│   │   │
│   │   ├── plugins/                      # Mongoose plugins
│   │   │   ├── audit-log.plugin.ts      # Automatic audit trail
│   │   │   └── soft-delete.plugin.ts    # Soft deletion support
│   │   │
│   │   ├── api/                          # External API integrations (placeholder)
│   │   │   └── responses.ts             # API response helpers (empty)
│   │   │
│   │   ├── index.ts                      # Express app factory (createApp)
│   │   └── main.ts                       # Server entry point (bootstraps everything)
│   │
│   ├── tests/                            # Jest test suites
│   ├── uploads/                          # Local file upload directory (dev)
│   ├── .env.example                      # Backend environment template
│   ├── package.json
│   ├── tsconfig.json
│   └── jest.config.js
│
└── frontend/                             # Next.js client application
    ├── app/                              # Next.js App Router pages
    │   ├── blocked/                      # Blocked users page
    │   ├── calendar/                     # Sprint calendar view
    │   ├── components/                   # Page-specific components
    │   ├── dashboard/                    # Main dashboard with analytics
    │   ├── dependency-graph/             # Task dependency graph visualization
    │   ├── forgot-password/              # Password recovery flow
    │   ├── history/                      # Activity history feed
    │   ├── hooks/                        # Page-specific React hooks
    │   ├── login/                        # Login page
    │   ├── notifications/                # Notification center
    │   ├── profile/                      # User profile management
    │   ├── projects/                     # Project list, detail, new project
    │   ├── register/                     # Registration page
    │   ├── reports/                      # Analytics reports
    │   ├── search/                       # Global search page
    │   ├── settings/                     # User settings with sections
    │   ├── subscription/                 # Subscription plans & billing
    │   ├── workspaces/                   # Workspace list, detail, new workspace
    │   ├── globals.css                   # Global styles & Tailwind layers
    │   ├── layout.tsx                    # Root layout with providers
    │   └── page.tsx                      # Landing page
    │
    ├── components/                       # Reusable React components
    │   ├── layout/                       # App shell components
    │   │   ├── AppLayout.tsx            # Sidebar + Header wrapper
    │   │   ├── Header.tsx               # Top navigation bar
    │   │   └── Sidebar.tsx              # Side navigation with links
    │   │
    │   ├── ui/                           # Design system primitives
    │   │   ├── animated-text.tsx         # GSAP word-by-word animation
    │   │   ├── button.tsx               # Styled button with variants
    │   │   ├── card.tsx                 # Card header/content/footer
    │   │   ├── dialog.tsx               # Radix-based modal dialog
    │   │   ├── glass-card.tsx           # Glassmorphism card with tilt
    │   │   ├── input.tsx                # Styled text input
    │   │   └── ...                      # Other UI primitives
    │   │
    │   └── responsive-nav.tsx           # Responsive navigation menu
    │
    ├── config/                           # Frontend configuration
    │   └── constants.ts                 # App-wide constants
    │
    ├── hooks/                            # Custom React hooks
    │   ├── use-confirm.ts               # Confirmation dialog hook
    │   ├── use-debounce.ts              # Debounced value hook
    │   ├── use-pagination.ts            # Pagination logic hook
    │   ├── use-sort.ts                  # Sortable data hook
    │   └── use-toast.ts                 # Toast notification hook
    │
    ├── lib/                              # Utility functions
    │   ├── queryClient.ts               # TanStack Query client config
    │   ├── themes.ts                    # Theme color definitions
    │   └── utils.ts                     # cn(), formatting, validation helpers
    │
    ├── providers/                        # React context providers
    │   ├── AuthProvider.tsx             # Authentication state provider
    │   ├── NotificationProvider.tsx     # Notification polling & state
    │   └── ThemeProvider.tsx            # Dark/light mode provider
    │
    ├── services/                         # API service layer
    │   ├── api-client.ts                # Axios instance with auth interceptors
    │   ├── api-auth.ts                  # Authentication API calls
    │   ├── api-users.ts                 # User profile API calls
    │   ├── api-workspaces.ts            # Workspace CRUD API calls
    │   ├── api-projects.ts              # Project CRUD API calls
    │   ├── api-tasks.ts                 # Task CRUD + operations API calls
    │   ├── api-notifications.ts         # Notification API calls
    │   ├── api-members.ts               # Member management API calls
    │   ├── api-invitations.ts           # Invitation API calls
    │   ├── api-file-uploads.ts          # File upload API calls
    │   ├── api-chat.ts                  # Chat API calls
    │   ├── api-calendar.ts              # Calendar events API calls
    │   ├── api-analytics.ts             # Analytics API calls
    │   ├── api-activity.ts              # Activity feed API calls
    │   ├── api-subscription.ts          # Subscription & billing API calls
    │   ├── api-project-comments.ts      # Project comment API calls
    │   └── socket.ts                    # Socket.IO client setup
    │
    ├── store/                            # Zustand state stores
    │   ├── auth-store.ts                # Authentication & user state
    │   ├── ui-store.ts                  # UI state (sidebar, theme, plan, notifications)
    │   └── notification-prefs-store.ts  # Notification preference state
    │
    ├── types/                            # TypeScript type definitions
    │   └── index.ts                     # Shared frontend types & Zod schemas
    │
    ├── .env.local                       # Frontend environment variables
    ├── package.json
    ├── next.config.ts
    ├── tsconfig.json
    └── postcss.config.mjs
```

---

## Architecture

### Application Architecture

FlowIQ follows a **layered architecture** with clear separation of concerns:

```
Frontend (Next.js)          Backend (Express)           Database
┌─────────────────┐        ┌────────────────────┐      ┌──────────┐
│  Pages/Components│ ────→ │ Routes → Middleware │ ──→ │ MongoDB  │
│  (React + TS)   │        │ → Controllers      │      │(Mongoose)│
│                 │ ←──── │ → Services          │ ←── │          │
│  Zustand Store  │  HTTP  │ → Repositories     │      └──────────┘
│  TanStack Query │  WS    │                     │
└─────────────────┘        └────────────────────┘
       │                          │
       └──── Socket.IO Client ────┘
                  (Real-time events)
```

**Key Design Patterns:**
- **Repository Pattern**: Abstracts database operations behind interfaces, making data access testable and swappable
- **Service Layer**: Encapsulates business logic away from HTTP concerns
- **Controller Layer**: Thin handlers that extract request data and delegate to services
- **Middleware Chain**: Auth, validation, rate limiting, and subscription checks compose in sequence
- **Observer Pattern**: Socket.IO enables real-time push notifications across clients

### Module Responsibilities

| Layer | Responsibility |
|-------|---------------|
| **Routes** | Define HTTP method + path mappings to controllers; mount middleware |
| **Middleware** | Pre-process requests (auth, validation, rate limit, subscription checks) |
| **Controllers** | Extract request params/body, call services, format HTTP responses |
| **Services** | Execute business logic, orchestrate multiple operations, communicate with repositories |
| **Repositories** | Direct database queries via Mongoose, abstract query complexity |
| **Schemas** | Define data structure, validation rules, indexes, and relationships |
| **Utils** | Provide reusable helper functions (logging, ID generation, access checks) |
| **Config** | Centralize environment variable access and service configuration |

---

## Request Flow

The lifecycle of a typical API request:

```
Client (Browser/App)
        │
        ▼
  Next.js (SSR or Client-side)
        │  HTTP request with JWT in Authorization header
        ▼
  Express Router (/api/v1/...)
        │
        ▼
  Middleware Chain (in order):
    1. CORS                    — Allow/restrict origins
    2. Helmet                  — Set security headers
    3. Rate Limiter            — Throttle abusive requests
    4. Auth Middleware         — Verify JWT, attach user to req
    5. Validation Middleware   — Zod schema validation on body/params
    6. Subscription Middleware — Check plan limits (workspace/project/storage/AI)
        │
        ▼
  Controller
    - Extracts userId, params, body from request
    - Delegates to Service
        │
        ▼
  Service
    - Executes business logic
    - Orchestrates multiple repository calls
    - Sends real-time events via Socket.IO
    - Logs activity via Activity service
        │
        ▼
  Repository
    - Builds Mongoose query
    - Interacts with MongoDB
        │
        ▼
  Response (JSON)
    - Success: { success: true, data: {...} }
    - Error:   { success: false, error: "message", statusCode: 400 }
```

---

## Component Hierarchy

```
<Providers>                      # ThemeProvider + AuthProvider + NotificationProvider
  <AppLayout>                    # Sidebar + Header + Content area
    <Sidebar>                    # Navigation links, notification badge, workspace switcher
    <Header>                     # Search, notification bell, plan badge, user menu
    <main>                       # Page content
      ├─ <Dashboard />           # Analytics widgets, recent activity
      ├─ <WorkspaceList />       # Grid of workspace cards
      ├─ <ProjectDetail />       # Project info + settings
      │   └─ <KanbanBoard />     # Task columns with drag-and-drop
      │       └─ <TaskCard />    # Task summary, labels, assignee, dependencies
      ├─ <TaskEditDialog />      # Full task detail with tabs
      ├─ <DependencyGraph />     # SVG topological graph of task dependencies
      ├─ <Calendar />            # Sprint/calendar view
      ├─ <Settings />            # Appearance, notifications, account, danger zone
      └─ <SubscriptionPage />    # Plan cards, current plan, payment dialog
```

---

## Database Schema

### Collections & Relationships

```
User ──has──→ Subscription (1:1)
User ──has──→ NotificationPrefs (1:1)
User ──has──→ Notification (1:N)
User ──has──→ Activity (1:N)
User ──has──→ BillingHistory (1:N)
User ──owns──→ Workspace (1:N) — via membership
User ──owns──→ Project (1:N) — via membership

Workspace ──has──→ Project (1:N)
Workspace ──has──→ Chat (1:N)
Workspace ──has──→ WorkspaceFile (1:N)
Workspace ──has──→ Invitation (1:N)
Workspace ──has──→ BlockedUser (1:N)

Project ──has──→ Task (1:N)
Project ──has──→ ProjectFile (1:N)
Project ──has──→ ProjectComment (1:N)

Task ──has──→ Task (self-referencing: subtasks)
Task ──has──→ Task (self-referencing: dependencies)
Task ──has──→ Comment (embedded subdocument)
```

### Key Schemas

**User**: `{ email, password, name, firstName, lastName, username, avatar, role, isVerified, isDemoAccount, verificationCode, resetCode, resetCodeExpiry, timestamps }`

**Workspace**: `{ name, slug, description, members[{ userRef, role, status }], settings[{ theme, timeTrackingEnabled }], timestamps }`

**Project**: `{ workspace?, team?, name, description, status, visibility, board?, members[], createdBy, restricted, archivedAt, timestamps }`

**Task**: `{ project, parentTask?, name, description, status, priority, assignee?, labels[], estimatedHours, actualHours, dueDate, startDate, delayedAt?, order, dependencies[{ taskId, dependencyType }], subtasks[], comments[{ text, user, mentions, reactions }], attachments[], archivedAt, timestamps }`

**Subscription**: `{ user, plan, status, renewalDate, aiCreditsRemaining, aiCreditsUsed, aiCreditsLimit, workspaceStorageUsed, personalStorageUsed, workspaceCount, workspaceProjectCount, timestamps }`

**Notification**: `{ user, type, title, message, entityId, entityType, isRead, timestamps }`

**Activity**: `{ entityType, entityId, entityName, action, user, project?, workspace?, details, timestamps }`

**Indexes**:
- `tasks`: compound index on `{ project, status, order }` for kanban ordering
- `tasks`: index on `{ project, status }` for project task queries
- `projects`: index on `{ workspace, status }` for workspace project lists
- `notifications`: index on `{ user, isRead, createdAt }` for notification queries
- `activities`: index on `{ entityType, entityId }` for activity lookups
- `workspaces`: text index on `{ name, description }` for search

---

## API Documentation

All endpoints are prefixed with `/api/v1`. All protected routes require `Authorization: Bearer <token>`.

### Auth

| Method | Route | Description | Auth |
|--------|-------|-------------|------|
| POST | `/auth/send-code` | Send email verification code | No |
| POST | `/auth/verify-register` | Verify code & register user | No |
| POST | `/auth/login` | Login with email & password | No |
| POST | `/auth/logout` | Logout & invalidate session | Yes |
| POST | `/auth/refresh` | Refresh access token | No* |
| POST | `/auth/forgot-password` | Send password reset code | No |
| POST | `/auth/verify-reset-code` | Verify reset code | No |
| POST | `/auth/reset-password` | Reset password | No |
| GET | `/auth/me` | Get current user | Yes |
| PUT | `/auth/profile` | Update profile | Yes |
| PUT | `/auth/change-password` | Change password | Yes |
| POST | `/auth/resend-verification` | Resend verification email | No |

*\*Uses refresh token cookie*

### Users

| Method | Route | Description | Auth |
|--------|-------|-------------|------|
| GET | `/users` | List all users | Yes |
| GET | `/users/:id` | Get user by ID | Yes |
| PATCH | `/users/:id` | Update user (admin) | Yes |
| DELETE | `/users/account` | Delete own account | Yes |
| GET | `/users/profile` | Get own profile | Yes |
| PUT | `/users/profile` | Update own profile | Yes |
| PUT | `/users/avatar` | Update avatar | Yes |
| GET | `/users/history-retention` | Get history retention settings | Yes |
| POST | `/users/history-retention` | Set history retention | Yes |
| POST | `/users/block` | Block a user | Yes |
| POST | `/users/unblock` | Unblock a user | Yes |
| GET | `/users/blocked` | List blocked users | Yes |

### Workspaces

| Method | Route | Description | Auth |
|--------|-------|-------------|------|
| POST | `/workspaces` | Create workspace | Yes |
| GET | `/workspaces` | List user workspaces | Yes |
| GET | `/workspaces/list` | List user workspaces (alt) | Yes |
| GET | `/workspaces/:id` | Get workspace by ID | Yes |
| PATCH | `/workspaces/update` | Update workspace | Yes |
| DELETE | `/workspaces/:id` | Delete workspace | Yes |
| POST | `/workspaces/invite` | Send invitation | Yes |
| POST | `/workspaces/join` | Join via invitation | Yes |
| POST | `/workspaces/members/add` | Add member | Yes |
| POST | `/workspaces/members/remove` | Remove member | Yes |
| GET | `/workspaces/:id/members` | List members | Yes |
| POST | `/workspaces/:workspaceId/files` | Upload file | Yes |
| GET | `/workspaces/:workspaceId/files` | List files | Yes |
| GET | `/workspaces/files/download/:fileId` | Download file | Yes |
| DELETE | `/workspaces/files/:fileId` | Delete file | Yes |

### Projects

| Method | Route | Description | Auth |
|--------|-------|-------------|------|
| POST | `/projects` | Create project (optional workspaceId) | Yes |
| GET | `/projects/list` | List user projects | Yes |
| GET | `/projects/:id` | Get project by ID | Yes |
| GET | `/projects/:id/members` | List project members | Yes |
| PATCH | `/projects/:id` | Update project | Yes |
| DELETE | `/projects/:id` | Delete project | Yes |
| POST | `/projects/archive` | Archive project | Yes |
| POST | `/projects/duplicate` | Duplicate project | Yes |
| POST | `/projects/invite` | Invite to project | Yes |
| POST | `/projects/join` | Join project | Yes |
| POST | `/projects/:projectId/files` | Upload file | Yes |
| GET | `/projects/:projectId/files` | List files | Yes |
| GET | `/projects/files/download/:fileId` | Download file | Yes |
| DELETE | `/projects/files/:fileId` | Delete file | Yes |

### Tasks

| Method | Route | Description | Auth |
|--------|-------|-------------|------|
| POST | `/tasks` | Create task | Yes |
| GET | `/tasks/list` | List tasks (with filters) | Yes |
| GET | `/tasks/:id` | Get task by ID | Yes |
| PATCH | `/tasks/:id` | Update task | Yes |
| DELETE | `/tasks/:id` | Delete task | Yes |
| POST | `/tasks/status` | Update task status | Yes |
| POST | `/tasks/comment` | Add comment | Yes |
| GET | `/tasks/:id/comments` | Get task comments | Yes |
| POST | `/tasks/subtask` | Add subtask | Yes |
| POST | `/tasks/archive` | Archive task | Yes |
| POST | `/tasks/duplicate` | Duplicate task | Yes |
| POST | `/tasks/priority` | Update priority | Yes |
| POST | `/tasks/assign` | Assign task | Yes |
| GET | `/tasks/search` | Search tasks | Yes |
| POST | `/tasks/attachment` | Add attachment | Yes |
| **POST** | **`/tasks/generate`** | **AI-generate tasks from description** | **Yes** |
| POST | `/tasks/:id/reorder` | Reorder task within column | Yes |
| POST | `/tasks/:id/dependencies` | Add dependency | Yes |
| DELETE | `/tasks/:id/dependencies/:depId` | Remove dependency | Yes |
| POST | `/tasks/:id/delay` | Set task as delayed | Yes |
| DELETE | `/tasks/:id/delay` | Clear delayed status | Yes |
| POST | `/tasks/board` | Move task to board | Yes |

### Notifications

| Method | Route | Description | Auth |
|--------|-------|-------------|------|
| GET | `/notifications` | List notifications | Yes |
| GET | `/notifications/unread-count` | Get unread count | Yes |
| PATCH | `/notifications/:id/read` | Mark as read | Yes |
| PATCH | `/notifications/read-all` | Mark all as read | Yes |
| GET | `/notifications/preferences` | Get preferences | Yes |
| PUT | `/notifications/preferences` | Update preferences | Yes |

### Subscription

| Method | Route | Description | Auth |
|--------|-------|-------------|------|
| GET | `/subscription` | Get current subscription | Yes |
| GET | `/subscription/usage` | Get usage against limits | Yes |
| POST | `/subscription/upgrade` | Upgrade/downgrade plan | Yes |
| GET | `/subscription/plans` | List available plans | Yes |
| GET | `/subscription/history` | Get billing history | Yes |
| POST | `/subscription/contact-sales` | Enterprise inquiry | Yes |

### Chat

| Method | Route | Description | Auth |
|--------|-------|-------------|------|
| GET | `/chat/:workspaceId` | Get workspace messages | Yes |
| POST | `/chat/:workspaceId` | Send message | Yes |

### Analytics

| Method | Route | Description | Auth |
|--------|-------|-------------|------|
| GET | `/analytics/workspace/:workspaceId` | Workspace analytics | Yes |
| GET | `/analytics/project/:projectId` | Project analytics | Yes |

### Activity

| Method | Route | Description | Auth |
|--------|-------|-------------|------|
| GET | `/activities` | List activity feed | Yes |

### Search

| Method | Route | Description | Auth |
|--------|-------|-------------|------|
| GET | `/search` | Global search | Yes |

### Invitations

| Method | Route | Description | Auth |
|--------|-------|-------------|------|
| GET | `/invitations` | List user invitations | Yes |
| POST | `/invitations/:id/accept` | Accept invitation | Yes |
| POST | `/invitations/:id/reject` | Reject invitation | Yes |

---

## Authentication & Authorization

### Authentication Flow

```
Login Request
     │
     ▼
  Validate credentials (email + password)
     │
     ▼
  Compare password hash with bcryptjs
     │
     ▼
  Generate short-lived Access Token (default: 15 min)
  Generate long-lived Refresh Token (default: 7 days)
     │
     ▼
  Return: { accessToken, refreshToken, user }
  Set refresh token as HTTP-only cookie
     │
     ▼
  Client stores accessToken in Zustand (persisted to localStorage)
```

**Token Refresh Flow:**
```
API returns 401/403
     │
     ▼
  Client interceptor calls POST /auth/refresh
     │
     ▼
  Server validates refresh token (from cookie or body)
     │
     ▼
  Optionally rotates refresh token (new token, old one invalidated)
     │
     ▼
  Returns new accessToken + optionally new refreshToken
     │
     ▼
  Client retries original request with new token
```

### Authorization

- **JWT Middleware**: `auth.middleware.ts` verifies `Authorization: Bearer <token>` header, decodes payload, attaches `req.user`
- **Role-Based Access**: Workspace roles (`admin`, `member`) control member management actions
- **Project Ownership**: Certain operations (delete, archive) restricted to project creator
- **Subscription Enforcement**: Plan limits checked via `subscription.middleware.ts` before controller execution
- **Demo Account Bypass**: Demo accounts identified by `isDemoAccount` flag or specific email — bypass all subscription limits

---

## Real-Time Architecture

### Socket.IO Setup

- **Server**: Socket.IO 4.7 attached to HTTP server in `main.ts`
- **Client**: `socket.io-client` 4.8 in `services/socket.ts`
- **Instance Management**: `services/socket.io.ts` provides `getIO()` and `setIO()` for singleton access

### Rooms

| Room Pattern | Scope | Used For |
|-------------|-------|----------|
| `workspace:{workspaceId}` | All members of workspace | Project creation, file uploads, chat messages |
| `project:{projectId}` | Members with project access | Task CRUD, reorder, dependency changes, comments |
| `user:{userId}` | Individual user | Notifications |

### Events Emitted

| Event | When |
|-------|------|
| `task:created` | New task created |
| `task:updated` | Task updated (including dependencies, delays) |
| `task:deleted` | Task removed |
| `tasks:reordered` | Task order changed within column |
| `project:created` | Project created in workspace |
| `workspace:file-uploaded` | File uploaded to workspace |
| `workspace:file-deleted` | File removed from workspace |
| `project:file-uploaded` | File uploaded to project |
| `project:file-deleted` | File removed from project |
| `notification:new` | New notification created |

### Socket Event Handlers (Server Side)

Registered in `services/socket.socketHandler.ts`:

| Event | Description |
|-------|-------------|
| `join-workspace` | Client joins workspace room |
| `leave-workspace` | Client leaves workspace room |
| `join-project` | Client joins project room |
| `leave-project` | Client leaves project room |
| `chat:message` | Chat message relay |
| `disconnect` | Cleanup rooms on disconnect (uses `socket._userRooms` map) |

---

## AI Integration

### Groq AI

- **Provider**: Groq API (configurable via `GROQ_API_KEY` and `GROQ_MODEL`)
- **Default Model**: `llama3-70b-8192`
- **Service**: `services/ai.service.ts`

### Capabilities

| Feature | Description |
|---------|-------------|
| **Task Generation** | From a project description, AI generates a structured set of tasks with names, descriptions, priorities, statuses, dates, and dependencies |
| **Smart Date Assignment** | AI assigns `startDate` and `dueDate` to each generated task |
| **Dependency Inference** | AI identifies logical dependencies between tasks and outputs `dependsOn` relationships |
| **Delay Detection** | AI can set `delayedAt` on tasks detected as behind schedule |

### AI Credit System

Each AI operation consumes credits from the user's monthly allowance:
- Task generation: 1 credit per call
- Usage tracked per user per billing cycle
- Credits reset monthly via `subscription.service.resetMonthly()`

---

## File Storage

### Architecture

- **Upload Handling**: Multer middleware processes multipart/form-data uploads
- **Storage Backend**: Cloudinary (cloud storage) with local filesystem fallback for development
- **Metadata**: File records stored in MongoDB (`WorkspaceFile`, `ProjectFile` schemas) containing original name, mime type, size, uploader, and storage reference

### Storage Quotas

- **Workspace Storage**: Separate limit per plan (Free: 2GB, Pro: 20GB, Enterprise: Unlimited)
- **Personal Storage**: Separate limit per plan (Free: 1GB, Pro: 5GB, Enterprise: Unlimited)
- **Tracking**: Real-time `$inc` updates on Subscription document for accurate quota enforcement

---

## Subscription & Billing

### Plan Tiers

| Feature | Free | Professional ($15/mo) | Enterprise |
|---------|------|----------------------|------------|
| Workspaces | 3 | 20 | Unlimited |
| Projects per Workspace | 10 | 100 | Unlimited |
| Workspace Storage | 2 GB | 20 GB | Unlimited |
| Personal Storage | 1 GB | 5 GB | Unlimited |
| AI Credits | 25/mo | 200/mo | Unlimited |
| Price | $0 | $15/mo | Custom |

### Enforcement

- **Pre-request**: `subscription.middleware.ts` checks limits before controller execution
- **Post-operation**: Controllers update usage counters via `subscriptionService`
- **Demo Bypass**: Users with `isDemoAccount` flag or matching `DEMO_ACCOUNT_EMAIL` bypass all limits
- **Monthly Reset**: AI credits reset on first of each month via `resetMonthly()`

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | No | `5000` | HTTP server port |
| `NODE_ENV` | No | `development` | Node environment |
| `MONGODB_URI` | Yes | — | MongoDB connection string |
| `REDIS_URL` | No | — | Redis connection string (for socket.io adapter) |
| `ACCESS_TOKEN_SECRET` | Yes | `default-access-secret` | JWT access token signing key |
| `REFRESH_TOKEN_SECRET` | Yes | `default-refresh-secret` | JWT refresh token signing key |
| `ACCESS_TOKEN_EXPIRES_IN` | No | `900` | Access token TTL in seconds (15 min) |
| `REFRESH_TOKEN_EXPIRES_IN` | No | `604800` | Refresh token TTL in seconds (7 days) |
| `ENABLE_REFRESH_ROTATION` | No | `false` | Rotate refresh tokens on each use |
| `CORS_ORIGINS` | No | `*` | Comma-separated allowed origins |
| `CLOUDINARY_CLOUD_NAME` | For uploads | — | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | For uploads | — | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | For uploads | — | Cloudinary API secret |
| `SMTP_HOST` | For email | — | SMTP server host |
| `SMTP_PORT` | No | `587` | SMTP server port |
| `SMTP_SECURE` | No | `false` | Use TLS for SMTP |
| `SMTP_USER` | For email | — | SMTP authentication user |
| `SMTP_PASS` | For email | — | SMTP authentication password |
| `EMAIL_FROM` | No | — | From address for outgoing emails |
| `FRONTEND_URL` | No | `http://localhost:3000` | Frontend URL for email links |
| `LOG_LEVEL` | No | `info` | Winston log level |
| `GROQ_API_KEY` | For AI | — | Groq AI API key |
| `GROQ_MODEL` | No | `llama3-70b-8192` | Groq model to use |
| `DEMO_ACCOUNT_EMAIL` | No | — | Email that bypasses subscription limits |

**Note**: The `.env.example` file uses `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` naming, but the code reads `ACCESS_TOKEN_SECRET` / `REFRESH_TOKEN_SECRET`. When configuring, use the names expected by the code.

### Frontend (`frontend/.env.local`)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NEXT_PUBLIC_API_URL` | Yes | — | Backend API base URL (e.g., `http://localhost:3001/api/v1`) |
| `NEXTAUTH_URL` | No | — | NextAuth URL |
| `NEXT_PUBLIC_APP_NAME` | No | `ProjectFlow` | Application display name |

---

## Dependencies

### Backend Dependencies

| Dependency | Purpose | Location |
|-----------|---------|----------|
| `express` | HTTP server framework | `main.ts`, `index.ts`, all routes/controllers |
| `mongoose` | MongoDB ODM for schema modeling and queries | All schemas, repositories |
| `socket.io` | Real-time bidirectional communication | `main.ts`, `socket.io.ts`, `socketHandler.ts` |
| `jsonwebtoken` | JWT creation and verification | `auth.middleware.ts`, `auth.service.ts` |
| `bcryptjs` | Password hashing and comparison | `auth.service.ts` |
| `zod` | Schema validation for request payloads | All validators |
| `express-validator` | Additional request validation middleware | Various controllers |
| `helmet` | HTTP security headers | `helmet.middleware.ts` |
| `cors` | Cross-Origin Resource Sharing configuration | `cors.middleware.ts` |
| `express-rate-limit` | Rate limiting for API routes | `rateLimiter.middleware.ts` |
| `multer` | Multipart file upload handling | `upload.middleware.ts` |
| `cloudinary` | Cloud-based file storage SDK | `cloudinary.config.ts` |
| `nodemailer` | SMTP email delivery | `nodemailer.config.ts`, `email.service.ts` |
| `winston` | Structured logging | `logger.ts` |
| `uuid` | Unique identifier generation | `generate-id.ts` |
| `dotenv` | Environment variable loading from `.env` | `main.ts` (via `import 'dotenv/config'`) |

### Backend Dev Dependencies

| Dependency | Purpose |
|-----------|---------|
| `typescript` | TypeScript compiler |
| `tsx` | TypeScript execution engine for development |
| `ts-jest` | Jest transformer for TypeScript |
| `jest` | Test runner and assertion library |
| `eslint` | Code quality linting |
| `@typescript-eslint/*` | TypeScript ESLint rules |
| `@types/*` | TypeScript type definitions for Node packages |

### Frontend Dependencies

| Dependency | Purpose | Location |
|-----------|---------|----------|
| `next` | React framework with App Router | App pages, layout |
| `react` / `react-dom` | UI component library | All components |
| `@tanstack/react-query` | Server state management, caching, and refetching | `queryClient.ts`, pages |
| `zustand` | Lightweight client state management | `auth-store.ts`, `ui-store.ts` |
| `gsap` / `@gsap/react` | High-performance animations | `animated-text.tsx`, `glass-card.tsx` |
| `axios` | HTTP client with interceptors | `api-client.ts` (base), all service files |
| `socket.io-client` | WebSocket client for real-time updates | `socket.ts` |
| `lucide-react` | Consistent icon set | UI components, pages |
| `tailwindcss` | Utility-first CSS framework | All components |
| `clsx` / `tailwind-merge` | Conditional class name composition | `utils.ts` (cn helper) |
| `class-variance-authority` | Component variant management | `button.tsx` |
| `@radix-ui/*` | Accessible UI primitives | `dialog.tsx`, tabs, switch, etc. |
| `next-themes` | Theme management (dark/light) | `ThemeProvider.tsx` |
| `dayjs` | Date formatting and manipulation | Various components |
| `zod` | Schema validation (client-side) | `types/index.ts` |

---

## Scripts

### Backend

| Script | Command | Description |
|--------|---------|-------------|
| `dev` | `tsx watch src/main.ts` | Start development server with hot-reload |
| `build` | `tsc --project tsconfig.json` | Compile TypeScript to CommonJS in `dist/` |
| `start` | `node dist/main.js` | Start production server from compiled output |
| `lint` | `eslint "src/**/*.ts"` | Run ESLint across all source files |
| `test` | `jest --runInBand` | Execute Jest test suites sequentially |

### Frontend

| Script | Command | Description |
|--------|---------|-------------|
| `dev` | `next dev` | Start Next.js development server with Turbopack |
| `build` | `next build` | Create optimized production build |
| `start` | `next start` | Start production server |
| `lint` | `eslint` | Run ESLint across all files |

---

## Installation

### Prerequisites
- **Node.js** v20 or later
- **MongoDB** instance (local or Atlas)
- **Cloudinary** account (for file uploads — optional in dev)
- **Groq API key** (for AI features — optional in dev)
- **SMTP credentials** (for email — optional in dev)

### 1. Clone the Repository

```bash
git clone <repository-url>
cd FlowIQ-Main
```

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI, JWT secrets, and API keys
npm run dev
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
cp .env.local.example .env.local
# Edit .env.local with your backend URL
npm run dev
```

### 4. Verify

- Backend: `http://localhost:5000` (or configured PORT)
- Frontend: `http://localhost:3000`

---

## Running Locally

### Backend

```bash
cd backend
npm run dev
```

The server starts with `tsx watch` for automatic restarts on file changes. Default port: `5000`.

### Frontend

```bash
cd frontend
npm run dev
```

Next.js development server starts with Turbopack for fast refresh. Default port: `3000`.

---

## Production Build

### Backend

```bash
cd backend
npm run build
npm run start
```

Compiles TypeScript to `dist/` and runs the compiled JavaScript.

### Frontend

```bash
cd frontend
npm run build
npm run start
```

Creates an optimized production build and starts the Next.js server.

---

## Deployment

### Docker Support

*Dockerfiles are not yet present in the repository. The application can be containerized using:*

```dockerfile
# Backend Dockerfile (conceptual)
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 5000
CMD ["node", "dist/main.js"]
```

```dockerfile
# Frontend Dockerfile (conceptual)
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/package*.json ./
RUN npm ci --only=production
EXPOSE 3000
CMD ["npm", "run", "start"]
```

### Platform Deployment

- **Backend**: Deployable to any Node.js hosting (Railway, Render, AWS EC2, Azure App Service)
- **Frontend**: Deployable to Vercel (optimized for Next.js), Netlify, or any static hosting
- **Database**: MongoDB Atlas recommended for managed database
- **Real-Time**: Socket.IO requires sticky sessions or a Redis adapter for multi-instance deployments

---

## Security

| Measure | Implementation |
|---------|---------------|
| **CORS** | `cors.middleware.ts` — restricts origins to configured domains |
| **Helmet** | `helmet.middleware.ts` — sets X-XSS-Protection, Strict-Transport-Security, X-Frame-Options, etc. |
| **Rate Limiting** | `rateLimiter.middleware.ts` — `express-rate-limit` with configurable window/max |
| **Password Hashing** | bcryptjs with salt rounds — no plaintext passwords stored |
| **JWT Authentication** | Short-lived access tokens (15min), refresh rotation option, HTTP-only cookie for refresh |
| **Input Validation** | Zod schemas on all API inputs — prevents NoSQL injection and malformed payloads |
| **File Validation** | Multer with file type/size restrictions |
| **Authorization** | Token middleware on all protected routes, ownership checks for sensitive operations |
| **Activity Audit Trail** | All entity changes logged with user, action, and timestamp |
| **Error Handling** | Global error middleware catches unhandled errors, no stack traces leaked in production |

---

## Error Handling

### Backend

- **Global Error Middleware**: `error.middleware.ts` catches unhandled errors, logs via Winston, returns standardized JSON response
- **Validation Errors**: Zod schemas produce descriptive field-level error messages
- **Controller Error Handling**: Each route handler is wrapped in try/catch with status-code-aware error responses
- **Standard Response Format**:
  - Success: `{ success: true, data: {...} }`
  - Error: `{ success: false, error: "message", statusCode: 400 }`

### Frontend

- **API Client Interceptors**: Axios interceptors handle 401/403 with automatic token refresh
- **Error Boundaries**: React error boundaries for component-level error containment
- **Toast Notifications**: `use-toast.ts` for user-facing error messages
- **TanStack Query**: Built-in retry and error handling for server state

---

## Performance Optimizations

| Optimization | Implementation |
|-------------|---------------|
| **Memoization** | React `useMemo` and `useCallback` in complex components (KanbanBoard, TaskCard) |
| **GSAP Animation Offloading** | Hardware-accelerated animations decoupled from React render cycle |
| **Socket.IO Room Scoping** | Events broadcast only to relevant workspace/project rooms |
| **TanStack Query Caching** | Aggressive client-side caching, background refetching, request deduplication |
| **MongoDB Indexes** | Compound and text indexes on frequently queried fields |
| **Next.js SSR/SSG** | Static pages pre-rendered where possible, dynamic content server-rendered |
| **Lazy Loading** | Code splitting via Next.js App Router for route-level chunks |
| **Debounced Search** | `use-debounce` hook prevents excessive API calls during search input |

---

## Code Style

- **TypeScript**: Strict mode enabled; full type safety across frontend and backend
- **ESLint**: Unified configuration with `@typescript-eslint` rules; extended by `eslint-config-next` on frontend
- **Imports**: ESLint-enforced ordering; path aliases (`@/`) for clean import paths
- **Backend Structure**: Modular MVC with clear separation (routes → controllers → services → repositories → schemas)
- **Frontend Structure**: Feature-based organization with colocated components, hooks, and services
- **Naming Conventions**:
  - Files: `kebab-case` (e.g., `activity.service.ts`, `glass-card.tsx`)
  - Functions: `camelCase` (e.g., `getUserId`, `formatBytes`)
  - Classes: `PascalCase` (e.g., `TaskController`, `SubscriptionService`)
  - Types/Interfaces: `PascalCase` with `I` prefix for interfaces (e.g., `ISubscription`, `JwtConfig`)

---

## Future Improvements

*These suggestions are separate from implemented features and are intended as possible development directions:*

- **Offline-First Mode**: Implement IndexedDB caching for task data to enable offline editing with background sync
- **Mobile Applications**: Native mobile apps (React Native) for on-the-go task management
- **Webhook System**: Expand webhook support for third-party integrations (Slack, Discord, Jira)
- **Advanced Custom Fields**: Configurable custom fields per project (dropdowns, dates, links)
- **Time Tracking Dashboard**: Dedicated time tracking view with timesheets and reporting
- **Gantt Chart View**: Visual timeline of task dependencies and milestones
- **Multi-Factor Authentication**: TOTP or SMS-based 2FA for enhanced security
- **Bulk Operations**: Batch task operations (assign, move, delete, archive)
- **Import/Export**: CSV, JSON, and Markdown import/export for projects and tasks
- **Sprint Planning AI**: Automatic sprint suggestion based on team velocity and task estimates
- **Kanban WIP Limits**: Configurable work-in-progress limits per column
- **Reactions & Mentions**: Expand emoji reactions and @mention autocomplete
- **API Rate Limit Dashboard**: Admin dashboard for monitoring API usage
- **Redis Adapter**: Socket.IO Redis adapter for horizontal scaling with multiple instances
- **GraphQL API**: Alternative API layer for more flexible client data fetching

---

## Troubleshooting

| Issue | Likely Cause | Solution |
|-------|-------------|----------|
| Backend won't start | MongoDB not running | Start MongoDB or update `MONGODB_URI` in `.env` |
| AI features not working | Missing `GROQ_API_KEY` | Set `GROQ_API_KEY` in `backend/.env` |
| File uploads fail | Missing Cloudinary credentials | Set Cloudinary env vars or use local fallback |
| Emails not sending | Missing SMTP config | Set SMTP env vars in `backend/.env` |
| Socket.IO not connecting | CORS or port mismatch | Ensure `NEXT_PUBLIC_API_URL` matches backend address |
| Plan limit not enforced | Subscription doc missing | Visit `/subscription` page to initialize subscription |
| "action is not a valid enum" | Activity schema out of date | Add missing action values to `activity.schema.ts` |

---

## Contributing

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request.

### Development Guidelines

- Maintain TypeScript strict mode — no `any` types without explicit justification
- Add Zod validation for all new API endpoints
- Include Socket.IO events for all new real-time features
- Update activity logging for all new entity mutations
- Run `npm run lint` and `npm run build` before submitting PRs

---

## License

*License not specified.*

---

*Generated documentation. Last updated: July 2026.*
#   F l o w I Q - M E R N  
 