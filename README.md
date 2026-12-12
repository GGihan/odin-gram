# Odin-Gram

A full-stack Instagram inspired social media web application built with React, Node.js, Express, PostgreSQL, and Prisma. 
Users can create accounts, share posts with images, follow other users, interact via likes and comments, and edit their profile/posts.

**Live Demo:** [https://your-live-demo-link.vercel.app](https://odin-gram.vercel.app)

*(Note: The backend runs on a free hosting tier and may take ~30–50 seconds to wake up on the initial request.
Use the **Try demo** button on the sign-in page to explore the website as a auto generated guest user immediately.)*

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
