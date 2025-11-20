# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**TavataanX** is a time-oriented meetup application that connects people who want to do activities together RIGHT NOW or in the near future. Unlike traditional social apps with extensive chatting, this focuses on fast, safe, and spontaneous real-world meetups.

### Core Concept
- Users create time-sensitive posts about activities they want to do (movies, sports, hanging out, eating, etc.)
- Other users can request to join
- Post creator accepts/rejects requests with a brief message
- Emphasis on public places, safety (minors can use), and quick connections
- More anonymous than traditional social apps - meet first, decide compatibility in person

### Key Differentiators
- **Time-oriented**: Posts are about specific times/dates, not endless browsing
- **Action-first**: No lengthy chatting before meeting - just coordinate and meet
- **Safety-focused**: Only public places, optional personal details, designed for all ages including minors
- **Low-pressure**: Easy to ghost if meeting doesn't work out, no judgment culture

## Architecture Philosophy

### Mobile-First Web App
- Build as a webapp FIRST, but design everything for mobile UX/UI
- Progressive Web App (PWA) approach recommended
- Consider native mobile app later, but architecture should support it
- Touch-friendly interfaces, swipe gestures, mobile navigation patterns

### Retro Terminal Aesthetic
- **IRC/BBS/Terminal inspired design**
- Monospace font (IBM Plex Mono)
- **Warm light theme**: Cream/beige background (#FBF8F1), dark brown text (#2C2416)
- Orange-red (#D94F1F), warm orange (#E67E22), and golden yellow (#F39C12) accents
- No rounded corners, no shadows, no gradients
- Simple, plain, anonymous, oldschool
- See `/docs/DESIGN_SYSTEM.md` for complete design guide

### Language
- **All UI text is in Finnish**
- Application is targeted for Finnish users
- Forms, labels, buttons, and all user-facing text in Finnish

### Safety & Privacy First
- No home addresses allowed - only public places
- Location search integrated with public place verification
- Optional profile information (nimimerkki/nickname, age, genre)
- Minors can safely use the platform
- Minimal data collection

## Core Features & User Flows

### 1. User Profile (Optional Personal Info)
**Fields:**
- Nimimerkki (nickname) - optional
- Age - optional
- Genre (gender) - optional
- "Tietoa minusta" (about me) - small text field, optional

**Flow:**
- Profile required to create posts or request to join
- Profile viewable by other logged-in users
- Profile NOT viewable without login (safety)

### 2. Post Creation
**Required Fields:**
- Genre/Category: **elokuva, urheilu, hengailu, syöminen, pelit, muu**
- Public place/address (e.g., "Elokuvateatteri Star, Oulu")
- City (manual selection from predefined list - POC: free text, Future: dropdown)
- Date/time of activity (must be within today and 7 days ahead)
- Description: e.g., "Katsomaan yhdessä Terminaattori 2 elokuva"

**Date/Time Constraints:**
- Date must be between today and 7 days in the future
- Time uses 24-hour Finnish format
- Dates displayed in Finnish format (DD.MM.YYYY)

**Flow:**
1. User fills out post form
2. Post goes live immediately (validated: date range, required fields)
3. Post appears in city-filtered list view
4. Unlimited people can request to join
5. Creator manually closes post when satisfied
6. "Mistä minut tunnistaa" (recognition info) is provided by creator when accepting join requests, not during post creation

### 3. Post Discovery (List View)
**Default View:**
- All categories shown
- Filtered by user's city
- Sorted by newest first
- Shows: category icon, title/description snippet, time/date, location

**Interactions:**
- Filter by category
- Click to see full post details
- Click to see poster's profile (requires login)

**Visibility:**
- Anyone can see posts (no login required)
- Cannot see user profiles without login

### 4. Join Request Flow
**When Interested User Clicks "Haluan osallistua":**
1. Must be logged in
2. Form appears:
   - "Minut tunnistaa tästä" (how they'll be recognized)
   - "Olisin kiinnostunut, olen tälläinen" (brief intro/interest statement)
3. Request sent to post creator

**Post Creator Reviews Requests:**
- Can view requester's profile
- Accept or reject with message
- Message format: "ok kiva, nähdään silloin, olen tälläinen ja tälläinen"
- Unlimited people can request to join
- Creator can close post manually when satisfied

### 5. Simple Message Thread
**After acceptance:**
- Creator and accepted participant can exchange messages
- Simple thread for coordination (e.g., "juoksen myöhässä 5min")
- NOT a real-time chat - more like comment/message exchange
- Keeps communication minimal and focused on logistics

### 6. Post-Meeting Flow (FUTURE - NOT POC)
**After Activity Time:**
- Posts move to "menneet" (past) status
- "Menneet" view where users can see posts they created/joined
- Useful for finding someone's contact: "didn't ask phone number, can check post"
- NOT included in POC - posts just remain active for now

## Technical Stack (FINALIZED)

### Frontend
- **Server-rendered HTML** with **EJS** templates (simple, fast, works well)
- **TailwindCSS** for responsive mobile-first styling
- Minimal client-side JavaScript for interactivity
- **Vite** for development tooling and asset building

### Backend
- **Node.js** with **Express**
- **TypeScript** for type safety
- RESTful routing with server-rendered pages
- **Express-session** for session-based authentication

### Database
- **SQLite** for POC (simple, file-based, zero configuration)
- Migrations using raw SQL or **better-sqlite3**

### Authentication
- **Username/Password** only for POC
- Session-based (express-session with SQLite store)
- bcrypt for password hashing

### Future Enhancements (Post-POC)
- **htmx integration** for smoother navigation between chats (partial page updates, no full reloads)
- PostgreSQL migration for production
- OpenStreetMap/Nominatim for city/location API
- Profile image uploads
- Email/password authentication
- "Menneet" (past) posts view with history

## Database Schema (Initial Concepts)

### Users Table
```
id (UUID, primary key)
nickname (varchar, optional)
age (integer, optional)
genre (varchar, optional) - gender
about_me (text, optional)
email (varchar, unique, for login)
password_hash (varchar)
created_at (timestamp)
updated_at (timestamp)
city (varchar) - for filtering posts
```

### Posts Table
```
id (UUID, primary key)
user_id (UUID, foreign key -> users)
category (enum: elokuva, urheilu, hengailu, syöminen, pelit, muu)
title (varchar)
description (text)
place_name (varchar) - e.g., "Elokuvateatteri Star"
address (text)
city (varchar) - extracted from address
latitude (decimal)
longitude (decimal)
activity_datetime (timestamp) - when activity happens (must be within 7 days)
max_participants (integer, nullable) - null = unlimited
recognition_info (text, optional) - "Mistä minut tunnistaa" - provided when accepting join requests
status (enum: open, closed, completed, cancelled)
created_at (timestamp)
updated_at (timestamp)
```

### JoinRequests Table
```
id (UUID, primary key)
post_id (UUID, foreign key -> posts)
requester_id (UUID, foreign key -> users)
recognition_info (text) - how requester can be recognized
intro_message (text) - why interested/brief intro
status (enum: pending, accepted, rejected)
response_message (text) - creator's response when accepting/rejecting
created_at (timestamp)
updated_at (timestamp)

UNIQUE constraint on (post_id, requester_id) - can't request twice
```

### Messages Table
```
id (primary key)
join_request_id (foreign key -> join_requests) - ties message to specific post interaction
sender_id (foreign key -> users) - who sent this message
message_text (text)
created_at (timestamp)

Messages are post-specific: same 2 users can have separate threads in different posts
```

### Future Tables (Discuss Later)
- **Reports** - for safety/moderation
- **Blocks** - users blocking each other
- **Feedback** - post-meeting optional feedback

## Git Commit Policy

**IMPORTANT**: When creating git commits, do NOT include "Claude" in commit messages or add Claude attribution/signature. Write normal, professional commit messages without AI tool references.

## Development Commands

### Setup
```bash
npm install          # Install dependencies
npm run db:migrate   # Run database migrations
```

### Development
```bash
npm run dev          # Start development server with hot reload
npm run build        # Build for production
npm run start        # Start production server
```

### Database
```bash
npm run db:migrate   # Run migrations
npm run db:seed      # Seed with test data (development only)
```

## Development Workflow

### Phase 1: POC Planning ✓ COMPLETED
- ✓ Finalized tech stack: Express, EJS, SQLite, TypeScript, Vite
- ✓ Decided on core features and scope
- ✓ Determined what's NOT in POC

### Phase 2: POC Development ✓ COMPLETED
**Completed:**
- ✓ Set up project structure (Express + Vite + TypeScript + EJS)
- ✓ Create database schema and migrations (including messages table)
- ✓ Implement authentication (username/password + sessions)
- ✓ Build profile views (view, edit)
- ✓ Build post creation and list views
- ✓ Build single post detail view with join requests display
- ✓ All UI translated to Finnish
- ✓ Join Request System (create, accept/reject with response messages)
- ✓ Post-specific messaging between creator and accepted participants
- ✓ Post closing functionality

### Phase 3: Future Enhancements
- Migrate to PostgreSQL
- Add "menneet" posts view
- Profile images
- City/location API
- Public place validation
- Safety features (reporting, blocking)

## Key Safety Considerations

1. **No Private Locations**: System must reject/flag non-public addresses
2. **Age-Appropriate**: Design assuming minors will use (no inappropriate content)
3. **Minimal Identity Exposure**: All personal fields optional
4. **Public Place Requirement**: Hardcoded into post creation
5. **Reporting System**: Plan for future implementation
6. **No Direct Messaging Initially**: Avoid chat to reduce harassment vectors

## POC Scope - What's Included

**Core Features:**
1. ✅ Username/password authentication (session-based) - DONE
2. ✅ Basic profile (nickname, age, genre, about_me - all optional) - DONE
3. ✅ Create post (category, place, city, datetime, description) - DONE
4. ✅ List posts (all categories, newest first, city-filtered) - DONE
5. ✅ View post details + creator profile (login required) - DONE
6. ✅ Request to join post - DONE
7. ✅ Creator reviews and accepts/rejects requests - DONE
8. ✅ Simple post-specific message thread between creator and accepted participants - DONE
9. ✅ Creator can manually close posts - DONE

**Explicitly NOT in POC (Future):**
- Mailbox/notification system for new messages
- Profile images
- Email/password authentication
- "Menneet" (past posts) view
- City dropdown/API integration
- Public place validation
- Reporting/blocking
- Post editing
- Request cancellation

See `/docs/POC_PLAN.md` for detailed workflow and implementation steps.

## Files Structure (Will Be Created)

Since this is root folder, no app subdirectories:
- `/src/` - Source code
- `/docs/` - Additional documentation
  - `POC_PLAN.md` - Detailed implementation plan, database schema, all views/routes
  - `DESIGN_SYSTEM.md` - Complete UI/UX design guide (retro terminal aesthetic)
- `/views/` - EJS templates
- `/public/` - Static assets (CSS, JS, fonts)
- Package managers and config files in root
- This CLAUDE.md in root

## Finnish Terminology Reference

- **Nimimerkki**: Nickname/username
- **Mistä minut tunnistaa**: How to recognize me
- **Haluan osallistua**: I want to participate
- **Hengailu**: Hanging out
- **Tietoa minusta**: About me
- **Kaveri ja tutustumis app**: Friend and getting-to-know-you app

## Deployment (Fly.io)

### Production Setup ✓ COMPLETED

The application is deployed to **Fly.io** with cost-optimized configuration:

**Live URL:** https://tavataanx.fly.dev/

**Configuration:**
- **Region:** Stockholm (arn) - closest to Finland
- **Machine:** 256MB RAM, shared CPU (minimum size)
- **Auto-sleep:** Enabled - scales to zero when idle
- **Database:** SQLite on persistent 1GB encrypted volume
- **Expected cost:** $1-5/month for low traffic

**Key Features:**
- ✅ Database persists to `/data` volume (survives restarts)
- ✅ Migrations run automatically on startup
- ✅ Sessions work correctly behind Fly.io proxy
- ✅ Auto-stop/auto-start (1-2 sec cold start)

**Important Configuration Details:**
1. Database path: `/data/tavataanx.db` (production) vs `./data/tavataanx.db` (development)
2. Express proxy trust: `app.set('trust proxy', 1)` for Fly.io
3. Session configuration: `proxy: true`, `sameSite: 'lax'`, `secure: true`
4. Environment variables: `NODE_ENV=production`, `SESSION_SECRET` (set via Fly secrets)

See `DEPLOYMENT.md` for detailed deployment instructions and management commands.
