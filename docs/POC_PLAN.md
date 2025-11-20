# TavataanX POC - Detailed Implementation Plan

This document contains the detailed implementation plan for the Proof of Concept (POC) version of TavataanX.

## Database Schema (Final)

### users
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  nickname TEXT,
  age INTEGER,
  genre TEXT,  -- 'mies', 'nainen', 'muu', or NULL
  about_me TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### posts
```sql
CREATE TABLE posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  category TEXT NOT NULL,  -- 'elokuva', 'urheilu', 'hengailu', 'syöminen', 'pelit', 'muu'
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  place_name TEXT NOT NULL,
  city TEXT NOT NULL,
  activity_datetime DATETIME NOT NULL,
  recognition_info TEXT,  -- "Mistä minut tunnistaa"
  status TEXT DEFAULT 'open',  -- 'open', 'closed'
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_posts_city ON posts(city);
CREATE INDEX idx_posts_category ON posts(category);
CREATE INDEX idx_posts_activity_datetime ON posts(activity_datetime);
CREATE INDEX idx_posts_status ON posts(status);
```

### join_requests
```sql
CREATE TABLE join_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id INTEGER NOT NULL,
  requester_id INTEGER NOT NULL,
  recognition_info TEXT NOT NULL,  -- "Minut tunnistaa tästä"
  intro_message TEXT NOT NULL,  -- "Olisin kiinnostunut..."
  status TEXT DEFAULT 'pending',  -- 'pending', 'accepted', 'rejected'
  response_message TEXT,  -- Creator's response when accepting/rejecting
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE(post_id, requester_id)  -- Can't request same post twice
);

CREATE INDEX idx_join_requests_post_id ON join_requests(post_id);
CREATE INDEX idx_join_requests_requester_id ON join_requests(requester_id);
CREATE INDEX idx_join_requests_status ON join_requests(status);
```

### messages
```sql
CREATE TABLE messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  join_request_id INTEGER NOT NULL,
  sender_id INTEGER NOT NULL,  -- Either post creator or requester
  message TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (join_request_id) REFERENCES join_requests(id) ON DELETE CASCADE,
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_messages_join_request_id ON messages(join_request_id);
```

**Note:** Messages are tied to join_requests. Only creator and accepted participant can exchange messages.

## Views & Routes - Detailed Breakdown

### 1. Authentication Views

#### `/register` (GET)
**Purpose:** User registration form
**View:** Simple form with username + password
**Fields:**
- Username (text, required, unique)
- Password (password, required, min 8 chars)
- Confirm Password (password, required, must match)

**Validation:**
- Username: 3-20 chars, alphanumeric + underscore only
- Password: min 8 chars
- Check username uniqueness

#### `/register` (POST)
**Processing:**
1. Validate input
2. Check username doesn't exist
3. Hash password with bcrypt
4. Insert into users table
5. Create session
6. Redirect to `/profile/edit` (first-time setup)

#### `/login` (GET)
**Purpose:** Login form
**View:** Simple form
**Fields:**
- Username
- Password

#### `/login` (POST)
**Processing:**
1. Find user by username
2. Compare password with bcrypt
3. Create session with user.id
4. Redirect to `/posts` (main feed)

#### `/logout` (POST)
**Processing:**
1. Destroy session
2. Redirect to `/`

---

### 2. Profile Views

#### `/profile/edit` (GET)
**Purpose:** Edit own profile
**Auth Required:** Yes
**View:** Form with optional fields
**Fields:**
- Nickname (text, optional)
- Age (number, optional)
- Genre (select: mies/nainen/muu, optional)
- About me (textarea, optional, max 500 chars)

#### `/profile/edit` (POST)
**Processing:**
1. Validate input (sanitize, length limits)
2. Update users table
3. Redirect to `/profile/me`

#### `/profile/me` (GET)
**Purpose:** View own profile
**Auth Required:** Yes
**View:** Display profile info with "Edit Profile" button

#### `/profile/:id` (GET)
**Purpose:** View another user's profile
**Auth Required:** Yes (can't see profiles without login)
**View:** Display user's public info (nickname, age, genre, about_me)
**Shows:**
- Nickname or "Käyttäjä #[id]" if no nickname
- Age, genre (if provided)
- About me
- "Member since" date

---

### 3. Post Views

#### `/posts` (GET) - **Main Feed**
**Purpose:** List all posts
**Auth Required:** No (anyone can browse)
**Query Params:**
- `category` (optional) - filter by category
- `city` (optional) - filter by city

**View:**
- Filter bar: Category dropdown (all, elokuva, urheilu, hengailu, syöminen, pelit, muu)
- Filter bar: City input (future: dropdown)
- List of post cards, newest first
- Each card shows:
  - Category icon/badge
  - Title
  - City
  - Activity date/time (formatted nicely)
  - Status (open/closed)
  - "Posted by [nickname]" (if logged in, link to profile)

**Post Card Click:** Redirect to `/posts/:id`

#### `/posts/new` (GET)
**Purpose:** Create new post form
**Auth Required:** Yes
**Fields:**
- Category (select: required)
- Title (text, required, e.g., "Katsomaan Terminaattori 2")
- Description (textarea, required, max 1000 chars)
- Place name (text, required, e.g., "Elokuvateatteri Star")
- City (text, required)
- Activity date (date picker, required)
- Activity time (time picker, required)
- Recognition info (textarea, optional, "Mistä minut tunnistaa")

#### `/posts/new` (POST)
**Processing:**
1. Validate all fields
2. Combine date + time into activity_datetime
3. Insert into posts table with user_id from session
4. Redirect to `/posts/:id` (newly created post)

#### `/posts/:id` (GET)
**Purpose:** View single post details
**Auth Required:** No (to view), Yes (to see creator profile link, join button)
**View:**
- Full post details
- Creator info (if logged in: link to `/profile/:id`)
- Activity details (date, time, place, city)
- Recognition info (if provided)
- Status (open/closed)
- **If logged in:**
  - "Haluan osallistua" button (if not creator, post is open, hasn't requested yet)
  - "Close Post" button (if creator and post is open)
  - List of join requests (if creator)
- **If creator:**
  - Section showing all join requests (pending, accepted, rejected)
  - For each pending request: Accept/Reject buttons
  - For each accepted request: Link to message thread

#### `/posts/:id/close` (POST)
**Purpose:** Close post (creator only)
**Auth Required:** Yes
**Processing:**
1. Verify logged-in user is post creator
2. Update post status to 'closed'
3. Redirect back to `/posts/:id`

---

### 4. Join Request Views

#### `/posts/:id/join` (GET)
**Purpose:** Show form to request joining
**Auth Required:** Yes
**Validation Before Showing:**
- User is not post creator
- Post is still open
- User hasn't already requested

**Fields:**
- Recognition info (textarea, required, "Minut tunnistaa tästä")
- Intro message (textarea, required, "Olisin kiinnostunut...")

#### `/posts/:id/join` (POST)
**Processing:**
1. Validate fields
2. Check user hasn't already requested (UNIQUE constraint)
3. Insert join_request with status='pending'
4. Redirect to `/posts/:id` with success message

#### `/join-requests/:id/accept` (POST)
**Purpose:** Accept a join request
**Auth Required:** Yes (must be post creator)
**Form Data:**
- Response message (required, e.g., "ok kiva, nähdään silloin...")

**Processing:**
1. Verify logged-in user is post creator
2. Update join_request status to 'accepted'
3. Save response_message
4. Create initial message in messages table (creator's acceptance message)
5. Redirect back to `/posts/:post_id`

#### `/join-requests/:id/reject` (POST)
**Purpose:** Reject a join request
**Auth Required:** Yes (must be post creator)
**Form Data:**
- Response message (optional)

**Processing:**
1. Verify logged-in user is post creator
2. Update join_request status to 'rejected'
3. Save response_message (if provided)
4. Redirect back to `/posts/:post_id`

---

### 5. Messaging Views

#### `/messages/:join_request_id` (GET)
**Purpose:** View message thread between creator and accepted participant
**Auth Required:** Yes
**Access Control:** Only post creator OR accepted requester can view
**View:**
- Shows all messages in thread (chronological)
- Each message shows: sender nickname, message text, timestamp
- Form at bottom to send new message

#### `/messages/:join_request_id/send` (POST)
**Purpose:** Send message in thread
**Auth Required:** Yes
**Access Control:** Only post creator OR accepted requester can send
**Form Data:**
- Message text (required, max 500 chars)

**Processing:**
1. Verify user is creator or accepted requester
2. Verify join_request status is 'accepted'
3. Insert message into messages table
4. Redirect back to `/messages/:join_request_id`

---

### 6. Dashboard Views (Optional for POC)

#### `/dashboard` (GET)
**Purpose:** User's personal dashboard
**Auth Required:** Yes
**View Shows:**
- **My Active Posts:**
  - Posts created by user with status='open'
  - Number of pending join requests per post
  - Link to each post
- **My Join Requests:**
  - Posts user has requested to join
  - Status (pending/accepted/rejected)
  - If accepted: link to message thread
- **Accepted Meetups:**
  - Posts where user's request was accepted
  - Upcoming activity datetime
  - Link to message thread

**Note:** This is useful but optional for POC. Can be added after core functionality works.

---

## User Workflows (Step-by-Step)

### Workflow A: New User Creates First Post

1. User visits `/` (homepage)
2. Clicks "Register"
3. Fills `/register` form → submits
4. Redirected to `/profile/edit` (first-time setup)
5. Fills optional profile info → saves
6. Clicks "Create Post" (nav link)
7. Fills `/posts/new` form → submits
8. Redirected to `/posts/:id` (their new post)
9. Sees "No join requests yet"
10. Waits for other users to request joining

### Workflow B: User Finds and Joins a Post

1. User visits `/posts` (can browse without login)
2. Browses posts, filters by category
3. Clicks interesting post → `/posts/:id`
4. Reads details, clicks "Haluan osallistua"
5. Prompted to log in (if not logged in)
6. After login, redirected to `/posts/:id/join`
7. Fills recognition info + intro message → submits
8. Redirected back to `/posts/:id` with "Request sent!" message
9. Waits for post creator to accept/reject

### Workflow C: Creator Reviews and Accepts Request

1. Creator logs in, goes to `/posts` or `/dashboard`
2. Sees their post has pending requests
3. Clicks post → `/posts/:id`
4. Sees list of join requests (pending, accepted, rejected tabs)
5. Clicks requester's nickname → `/profile/:id` (views their profile)
6. Returns to `/posts/:id`
7. Clicks "Accept" on a request
8. Modal/form appears for response message
9. Types "ok kiva, nähdään siellä! Minulla on punainen takki"
10. Submits → request marked as accepted
11. Can now click "Messages" to open thread with accepted user

### Workflow D: Messaging After Acceptance

1. Either creator or accepted requester goes to post details
2. Clicks "Messages" next to accepted request
3. Redirected to `/messages/:join_request_id`
4. Sees creator's initial acceptance message
5. Types new message: "Juoksen 5 min myöhässä!"
6. Submits → message appears in thread
7. Other party visits same thread, sees message
8. Can reply with coordination details

### Workflow E: Creator Closes Post

1. Creator has accepted enough people
2. Goes to `/posts/:id`
3. Clicks "Close Post" button
4. Post status changes to 'closed'
5. "Haluan osallistua" button disappears for other users
6. Post still visible in list (shows app is active)
7. No new join requests can be made

---

## Technical Implementation Details

### Project Structure
```
/
├── src/
│   ├── index.ts              # Express app entry point
│   ├── routes/
│   │   ├── auth.ts           # /register, /login, /logout
│   │   ├── profile.ts        # /profile/*
│   │   ├── posts.ts          # /posts/*
│   │   ├── joinRequests.ts   # /join-requests/*
│   │   └── messages.ts       # /messages/*
│   ├── middleware/
│   │   ├── auth.ts           # requireAuth, optionalAuth
│   │   └── validation.ts     # Input validation helpers
│   ├── db/
│   │   ├── database.ts       # SQLite connection setup
│   │   ├── migrations/
│   │   │   └── 001_initial.sql
│   │   └── seed.ts           # Test data seeding
│   ├── models/
│   │   ├── User.ts
│   │   ├── Post.ts
│   │   ├── JoinRequest.ts
│   │   └── Message.ts
│   └── utils/
│       ├── password.ts       # bcrypt helpers
│       └── datetime.ts       # Date formatting helpers
├── views/
│   ├── layouts/
│   │   └── main.ejs          # Base layout with nav
│   ├── auth/
│   │   ├── register.ejs
│   │   └── login.ejs
│   ├── profile/
│   │   ├── edit.ejs
│   │   ├── me.ejs
│   │   └── show.ejs
│   ├── posts/
│   │   ├── index.ejs         # List view
│   │   ├── show.ejs          # Single post
│   │   ├── new.ejs           # Create form
│   │   └── join.ejs          # Join request form
│   ├── messages/
│   │   └── thread.ejs
│   └── partials/
│       ├── nav.ejs
│       ├── post-card.ejs
│       └── join-request-card.ejs
├── public/
│   ├── css/
│   │   └── main.css          # Compiled Tailwind
│   └── js/
│       └── main.js           # Minimal client JS
├── docs/
│   ├── POC_PLAN.md           # This file
│   └── DATABASE.md           # (Future) DB schema details
├── CLAUDE.md
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── .gitignore
```

### Session Management
```typescript
import session from 'express-session';
import SqliteStore from 'better-sqlite3-session-store';

const SessionStore = SqliteStore(session);

app.use(session({
  store: new SessionStore({
    client: db, // SQLite connection
    expired: {
      clear: true,
      intervalMs: 900000 // 15 min
    }
  }),
  secret: process.env.SESSION_SECRET || 'dev-secret-change-in-prod',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production'
  }
}));
```

### Auth Middleware
```typescript
// middleware/auth.ts

export function requireAuth(req, res, next) {
  if (!req.session?.userId) {
    return res.redirect('/login');
  }
  next();
}

export function optionalAuth(req, res, next) {
  // Just sets res.locals.user if logged in
  if (req.session?.userId) {
    // Fetch user from DB and attach to res.locals
    res.locals.user = getUserById(req.session.userId);
  }
  next();
}

export function requirePostOwner(req, res, next) {
  const post = getPostById(req.params.id);
  if (post.user_id !== req.session.userId) {
    return res.status(403).send('Forbidden');
  }
  next();
}
```

### Validation Helpers
```typescript
// middleware/validation.ts

export function validateUsername(username: string) {
  if (!username || username.length < 3 || username.length > 20) {
    return 'Username must be 3-20 characters';
  }
  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return 'Username can only contain letters, numbers, and underscores';
  }
  return null;
}

export function validatePassword(password: string) {
  if (!password || password.length < 8) {
    return 'Password must be at least 8 characters';
  }
  return null;
}

// ... more validators
```

---

## Development Phases

### Phase 1: Project Setup
- [ ] Initialize npm project
- [ ] Install dependencies (express, ejs, better-sqlite3, bcrypt, express-session, typescript, vite, tailwindcss)
- [ ] Set up TypeScript config
- [ ] Set up Vite for CSS/JS building
- [ ] Create folder structure
- [ ] Set up SQLite database connection
- [ ] Create initial migration (all tables)

### Phase 2: Authentication
- [ ] Create users table migration
- [ ] Implement password hashing utilities
- [ ] Build register form + route
- [ ] Build login form + route
- [ ] Implement session middleware
- [ ] Build logout route
- [ ] Create auth middleware (requireAuth, optionalAuth)

### Phase 3: Profiles
- [ ] Build profile edit form + route
- [ ] Build "view my profile" page
- [ ] Build "view other user profile" page
- [ ] Implement profile update logic

### Phase 4: Posts - Creation & Listing
- [ ] Create posts table migration
- [ ] Build post creation form
- [ ] Implement post creation logic
- [ ] Build post list view (with filters)
- [ ] Build single post view
- [ ] Implement post closing

### Phase 5: Join Requests
- [ ] Create join_requests table migration
- [ ] Build join request form
- [ ] Implement join request submission
- [ ] Show join requests on post detail page (for creator)
- [ ] Implement accept/reject logic
- [ ] Show request status to requester

### Phase 6: Messaging
- [ ] Create messages table migration
- [ ] Build message thread view
- [ ] Implement send message logic
- [ ] Add access control (only creator + accepted requester)

### Phase 7: Polish & Testing
- [ ] Mobile responsiveness with Tailwind
- [ ] Form validation and error messages
- [ ] Success/error flash messages
- [ ] Seed database with test data
- [ ] Manual testing of all workflows
- [ ] Fix bugs

### Phase 8: Deployment Prep
- [ ] Environment variables setup
- [ ] Production build scripts
- [ ] Security review (SQL injection, XSS, CSRF)
- [ ] Add basic error handling

---

## Future Enhancements (Post-POC)

### High Priority
1. **"Menneet" (Past) Posts View**
   - Archive posts after activity_datetime
   - View posts user created/joined
   - Find contact info from past meetups

2. **City/Location Integration**
   - Integrate OpenStreetMap Nominatim API
   - City dropdown instead of free text
   - Validate public places only

3. **Profile Images**
   - Upload and store profile photos
   - Display in profiles and post cards

### Medium Priority
4. **Post Editing**
   - Allow creator to edit post details before anyone joins
   - Lock editing after first accepted request

5. **Request Cancellation**
   - Allow requester to cancel pending request
   - Notify creator

6. **Email Authentication**
   - Add email field to users
   - Email verification
   - Password reset functionality

### Low Priority / Safety Features
7. **Reporting System**
   - Report posts or users
   - Admin moderation panel

8. **Blocking Users**
   - Block specific users from seeing your posts or joining

9. **Notifications**
   - Email notifications for new join requests
   - Email notifications for accepted/rejected requests

10. **PostgreSQL Migration**
    - Migrate from SQLite to PostgreSQL for production
    - Better performance and scalability

---

## Security Checklist

- [ ] Passwords hashed with bcrypt (salt rounds: 10+)
- [ ] SQL injection prevention (use parameterized queries)
- [ ] XSS prevention (escape all user input in templates - EJS does this by default with `<%= %>`)
- [ ] CSRF protection (express-csrf or similar)
- [ ] Session security (httpOnly cookies, secure in production)
- [ ] Input validation on all forms
- [ ] Rate limiting on auth routes (optional for POC)
- [ ] No sensitive data in client-side JS or HTML
- [ ] Proper error messages (don't leak system info)

---

## Testing Plan

### Manual Testing Workflows
1. **Registration & Login**
   - Register new user
   - Try duplicate username (should fail)
   - Login with correct credentials
   - Login with wrong password (should fail)
   - Logout

2. **Profile Management**
   - Edit profile with all fields
   - Edit profile with no fields (all optional)
   - View own profile
   - View another user's profile while logged in
   - Try to view profile while logged out (should redirect)

3. **Post Creation**
   - Create post with all fields
   - Create post with only required fields
   - Try to create post while logged out (should redirect)
   - Verify post appears in list

4. **Post Discovery**
   - Browse posts without login
   - Filter by category
   - Filter by city
   - Click into post details

5. **Join Request Flow**
   - Request to join post (while logged in)
   - Try to request same post twice (should fail)
   - Try to request own post (should be blocked)
   - Try to request closed post (button should be hidden)

6. **Request Review (Creator)**
   - View pending requests on own post
   - View requester's profile
   - Accept request with message
   - Reject request with message
   - Verify status updates

7. **Messaging**
   - Send message from creator
   - Send message from requester
   - Try to access thread as unauthorized user (should fail)
   - Exchange multiple messages

8. **Post Closing**
   - Close own post
   - Verify "Join" button disappears
   - Try to close someone else's post (should fail)

---

## Edge Cases to Handle

1. **User tries to join their own post** → Button should not appear
2. **User requests to join same post twice** → DB constraint prevents, show friendly error
3. **Creator tries to accept already-accepted request** → Show error or disable button
4. **User deletes account** → CASCADE deletes posts, requests, messages (handle gracefully)
5. **Post with no join requests is closed** → Allow (maybe they changed their mind)
6. **Activity datetime in the past** → Allow for POC (filtering added later)
7. **Extremely long text inputs** → Enforce max lengths in DB and forms
8. **Special characters in username** → Validate to alphanumeric + underscore only
9. **SQL injection attempts** → Parameterized queries prevent
10. **XSS attempts in posts/messages** → EJS escaping prevents

---

## Questions for Future Discussion

1. Should we show number of accepted participants on post cards?
2. Should requester be able to see other requesters on same post?
3. Should there be a notification system (in-app or email)?
4. How long should posts stay visible after closing?
5. Should there be user reputation/feedback system later?
6. What happens if both users ghost each other after accepting?
7. Should we add "report post" or "report user" in POC or later?
8. Mobile app: native (React Native?) or just PWA?

---

## Notes for Developers

- Keep mobile-first mindset: design all views for small screens first
- Use Tailwind utility classes for responsive design
- Keep JavaScript minimal - server-rendered HTML is the priority
- Database is SQLite for POC - design queries to work with PostgreSQL later
- Focus on core functionality first, polish later
- Test all auth flows thoroughly - security is critical
- Comment complex business logic (especially join request access control)
- Use TypeScript types for database models and request/response shapes
