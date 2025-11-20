import express from 'express';
import session from 'express-session';
import path from 'path';
import ejsMate from 'ejs-mate';
import db from './db/database';
import { optionalAuth } from './middleware/auth';

// Import routes
import authRoutes from './routes/auth';
import profileRoutes from './routes/profile';
import postsRoutes from './routes/posts';
import joinRequestsRoutes from './routes/joinRequests';
import messagesRoutes from './routes/messages';

const app = express();
const PORT = process.env.PORT || 3000;

// View engine setup
app.engine('ejs', ejsMate);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));

// Trust proxy for Fly.io
if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../public')));

// Session setup
const SqliteStore = require('better-sqlite3-session-store')(session);

app.use(
  session({
    store: new SqliteStore({
      client: db,
      expired: {
        clear: true,
        intervalMs: 900000, // 15 min
      },
    }),
    secret: process.env.SESSION_SECRET || 'dev-secret-change-in-prod',
    resave: false,
    saveUninitialized: false,
    proxy: process.env.NODE_ENV === 'production',
    cookie: {
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'lax' : 'strict',
    },
  })
);

// Make user available in all views
app.use(optionalAuth);

// Routes
app.use('/', authRoutes);
app.use('/profile', profileRoutes);
app.use('/posts', postsRoutes);
app.use('/', joinRequestsRoutes);
app.use('/messages', messagesRoutes);

// Home page - redirect to posts
app.get('/', (req, res) => {
  res.redirect('/posts');
});

// Start server
app.listen(PORT, () => {
  console.log(`
┌─────────────────────────────────────┐
│                                     │
│     T A V A T A A N X               │
│                                     │
│     Server running on port ${PORT}     │
│     http://localhost:${PORT}            │
│                                     │
└─────────────────────────────────────┘
  `);
});
