# Odin-Gram

A full-stack Instagram inspired social media web application built with React, Node.js, Express, PostgreSQL, and Prisma. 
Users can create accounts, share posts with images, follow other users, interact via likes and comments, and edit their profile/posts.

**Live Demo:** [View Odin-Gram](https://odin-gram.vercel.app)

*(Note: The backend runs on a free hosting tier and may take ~30–50 seconds to wake up on the initial request.
Use the **Try Demo** button on the sign-in page to explore the website as a auto generated guest user immediately.)*

**Screenshots:**

<p align="center">
  <img src="./screenshots/odin_gram_home_page.png" alt="Home Page" width="48%" />
  <img src="./screenshots/odin_gram_login_page.png" alt="Login Page" width="48%" />
</p>

<p align="center">
  <img src="./screenshots/odin_gram_profile_page.png" alt="Desktop Profile" width="70%" />
  <img src="./screenshots/odin_gram_profile_page_mobile.png" alt="Mobile Profile" width="24%" />
</p>

---

## Core Features

- **Authentication & Demo Access:** Secure user registration and login using Passport.js, Express Session, bcrypt, plus a one-click guest/demo account for quick testing.
- **Social Graph (Follow System):** Self-referential many-to-many user relationships allowing users to follow/unfollow accounts and view a personalized feed of followed users alongside a global feed.
- **Posts & Media Uploads:** Create, edit, and delete text and image posts, with media stored via Cloudinary.
- **Interactive Engagement:** Real-time-feeling optimistic UI updates for liking posts and adding/deleting comments.
- **User Profiles:** Customizable user bios, avatars, post history, and follower/following counts.

---

## Tech Stack

- **Frontend:** React, TypeScript, Vite, CSS Modules
- **Backend:** Node.js, Express
- **Database & ORM:** PostgreSQL, Prisma ORM 
- **Authentication & Validation:** Passport.js, Express Session, bcrypt, Zod
- **Deployment:** Vercel (Frontend), Render (Backend), Supabase (PostgreSQL)
- **Testing:** Vitest, Supertest, Faker

---

## Architecture & Technical Decisions

- **Relational Schema Design:** Modeled normalized tables for `Users`, `Profiles`, `Posts`, `Attachments`, `Comments`, `PostLikes`, `CommentLikes` and a self-referencing `Follows` join table with composite primary keys (`followerId`, `followingId`) to prevent duplicate relationships at the database level.
- **Authorization Middleware:** Protected mutation routes (`PUT`/`DELETE` on posts, comments, and profile updates) verify resource ownership on the server before executing database queries.
- **Frontend State & API Layer:** Separated API calls into a dedicated service layer with centralized error handling and loading states so UI components remain focused on rendering.
- **Monorepo & End-to-End Type Safety:** Co-locating the frontend client and backend server within a single repository enables shared TypeScript DTOs and validation schemas, guaranteeing contract consistency across the API boundary and enabling atomic full-stack changes.
- **Media Offloading (Cloudinary):** Offloading user-uploaded media to Cloudinary decouples binary storage from the relational database, preventing database bloat while enabling on-the-fly image optimization, resizing, and CDN delivery.
- **Database Seeding & Ephemeral Demo Mode:** Uses `@faker-js/faker` to seed realistic relational graphs (users, posts, comments, and interactions). An interactive **Try Demo** flow dynamically provisions an isolated guest account populated with sample activity; tagging these records with a dedicated `guest` role enables straightforward, automated cleanup of stale demo data.
- **Normalized Viewer Context:** Rather than embedding viewer-specific flags (`isLiked`, `isFollowing`, `isFollowedBy`) directly inside core entity payloads, `GET` endpoints return a separate, normalized `viewerContext` map keyed by entity ID. The API client merges this payload into a centralized client store, and components read from it via a custom `useViewerSelector` hook—scoping subscriptions to the exact slice of state accessed so unrelated updates never trigger unnecessary re-renders.
- **Real-Time Events & State Sync (Socket.IO):** Integrates Socket.IO for bidirectional event streaming across active user sessions. Incoming events trigger instant toast notifications (e.g., incoming follow requests) and patch the centralized client store in real time—reflecting another user's actions (such as follow acceptance) immediately in the UI without polling or manual page refreshes.

---

## Database Schema

Built on **PostgreSQL** and **Prisma**, the relational schema separates authentication credentials from public profile metadata and models social interactions through indexed join tables.

### Core Models

| Model | Purpose & Key Constraints |
| :--- | :--- |
| **`User` & `Profile`** | 1:1 split separating auth credentials (`username`, hashed `password`, `Role` enum: `SEED`, `GUEST`, `USER`, `ADMIN`) from public profile metadata (`displayName`, `avatarUrl`, `bio`). |
| **`Post` & `Attachment`** | Posts belong to an author (`@@index([authorId, createdAt])`). `Attachment` supports nullable `postId` so media can be uploaded to Cloudinary before post creation, with `@@unique([postId, order])` enforcing deterministic carousel ordering. |
| **`Comment`** | Linked to both `User` and `Post` with composite indexes on `[postId, createdAt]` and `[authorId, createdAt]` for fast chronological thread queries. |
| **`Follow`** | Self-referential many-to-many join table (`sourceId` $\rightarrow$ `targetId`) with a composite primary key (`@@id([sourceId, targetId])`), `RequestStatus` (`PENDING`, `ACCEPTED`), and bidirectional indexes on status and timestamps. |
| **`PostLike` & `CommentLike`** | Explicit join tables enforcing single-like-per-user constraints via `@@unique([userId, postId])` and `@@unique([userId, commentId])`. |
| **`Session`** | Persistent database-backed session store (`sid`, serialized `data`, `expiresAt`). |

---

### Key Data-Modeling Decisions

- **1:1 `User` / `Profile` Separation:** Keeps authentication queries lean and prevents accidental exposure of sensitive user fields when querying public profile data.
- **Pre-Attachable Media (`Attachment.postId?`):** Making `postId` optional allows `/api/attachments` to upload and persist Cloudinary metadata immediately upon file selection, then bind those records to a `Post` on submission—with `onDelete: Cascade` preventing orphaned rows when a user or post is deleted.
- **Role-Based Lifecycle Isolation (`SEED` / `GUEST`):** Distinguishing `SEED` and `GUEST` accounts at the enum level enables targeted batch cleanup of ephemeral demo sessions without touching organic `USER` or `ADMIN` records.

---

## API Overview

The backend is organized into seven domain-driven Express routers under `/api`, returning normalized `viewerContext` maps and pagination alongside primary entity payloads on `GET` requests:

| Resource | Base Path | Responsibilities |
| :--- | :--- | :--- |
| **Auth** | `/api/auth` | Registration, login/logout, session verification, and ephemeral `guest` demo provisioning |
| **Users** | `/api/users` | User search, user index page, and user posts/follows |
| **Profiles** | `/api/profiles` | Updating displayname, bios, and avatars |
| **Posts** | `/api/posts` | Feed pagination, post CRUD, like toggles, and post comments |
| **Comments** | `/api/comments` | Comment CRUD, and like toggles |
| **Follows** | `/api/follows` | Follow requests, request acceptance/rejection/cancelation, unfollows, and removing followers |
| **Attachments** | `/api/attachments` | Media upload handling and Cloudinary asset integration |

---

### Environment Variables

Create `.env` files in both `backend/` and `frontend/` based on their `.env.example` templates:

| Variable | Workspace | Required | Description | Example |
| :--- | :--- | :--- | :--- | :--- |
| `NODE_ENV` | `backend` | Yes | Runtime environment (`development` or `production`) | `development` |
| `PORT` | `backend` | No | Port the Express & Socket.IO server listens on (defaults to `8080`) | `8080` |
| `FRONTEND_URL` | `backend` | Yes | Allowed origin for CORS and Socket.IO connections | `http://localhost:5173` |
| `SESSION_SECRET` | `backend` | Yes | Hex secret used to sign Express session cookies | `64-char-hex-string` |
| `DATABASE_URL` | `backend` | Yes | PostgreSQL connection string (supports pooled connections) | `postgresql://user:pass@localhost:5432/odin_gram` |
| `DIRECT_URL` | `backend` | Yes | Direct PostgreSQL connection string for Prisma migrations | `postgresql://user:pass@localhost:5432/odin_gram` |
| `CLOUDINARY_CLOUD_NAME` | `backend` | Yes | Cloudinary cloud name for media uploads | `your-cloud-name` |
| `CLOUDINARY_API_KEY` | `backend` | Yes | Cloudinary API key | `your-api-key` |
| `CLOUDINARY_API_SECRET` | `backend` | Yes | Cloudinary API secret | `your-api-secret` |
| `VITE_API_BASE_URL` | `frontend` | Yes | Base URL of the backend REST API & Socket.IO server | `http://localhost:8080` |

---

## Local Setup

### Prerequisites
- **Node.js** (v20+)
- **PostgreSQL** (running locally or via a cloud provider such as Supabase)
- **Cloudinary Account** (for image uploads)

### 1. Clone & Install Dependencies

```bash
git clone [https://github.com/GGihan/odin-gram.git](https://github.com/GGihan/odin-gram.git)
cd odin-gram

# Install root, backend, and frontend dependencies
npm install
npm install --prefix backend
npm install --prefix frontend
```

### 2. Create Local Databases

Create both the development and test databases in PostgreSQL (`psql`):

```sql
CREATE DATABASE odin_gram;
CREATE DATABASE odin_gram_test;
```

### 3. Configure Environment Variables

Copy the example environment files and fill in your credentials:

```bash
cp backend/.env.example backend/.env
cp backend/.env.example backend/.env.test
cp frontend/.env.example frontend/.env
```

Generate a 32-byte hex string for `SESSION_SECRET`:

```bash
openssl rand -hex 32
```

> **Note:** Point `DATABASE_URL` and `DIRECT_URL` inside `backend/.env.test` to `odin_gram_test` so running tests does not mutate your development data.

### 4. Run Database Migrations & Seed Data

```bash
cd backend
npm run db:migrate
npm run seed
```

### 5. Start the Application

Run the backend and frontend development servers in separate terminals:

```bash
# Terminal 1 — Backend (Express + Socket.IO on port 8080)
cd backend
npm run dev

# Terminal 2 — Frontend (Vite dev server on port 5173)
cd frontend
npm run dev
```
### Running Tests

The backend integration test suite automatically pushes the Prisma schema to `odin_gram_test` via `backend/.env.test` before executing Vitest:

```bash
cd backend
npm test
```

---

## Sources

- **Fonts**:

Fraunces, designed by Undercase Type, Phaedra Charles, Flavia Zimbardi.

Inter, designed by Rasmus Andersson.

- **Icons**:

https://fonts.google.com/icons

https://pictogrammers.com/library/mdi/

- **images**:

background_filler = www.magnific.com, Designed by Magnific.
