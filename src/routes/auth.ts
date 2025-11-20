import { Router, Request, Response } from 'express';
import db from '../db/database';
import { hashPassword, comparePassword } from '../utils/password';
import { validateUsername, validatePassword } from '../middleware/validation';

const router = Router();

// GET /register
router.get('/register', (req: Request, res: Response) => {
  res.render('auth/register', { title: 'Register' });
});

// POST /register
router.post('/register', async (req: Request, res: Response) => {
  const { username, password, confirmPassword } = req.body;

  // Validation
  const usernameError = validateUsername(username);
  if (usernameError) {
    return res.render('auth/register', {
      title: 'Register',
      error: usernameError,
      formData: { username },
    });
  }

  const passwordError = validatePassword(password);
  if (passwordError) {
    return res.render('auth/register', {
      title: 'Register',
      error: passwordError,
      formData: { username },
    });
  }

  if (password !== confirmPassword) {
    return res.render('auth/register', {
      title: 'Register',
      error: 'Passwords do not match',
      formData: { username },
    });
  }

  // Check if username already exists
  const existingUser = db
    .prepare('SELECT id FROM users WHERE username = ?')
    .get(username);

  if (existingUser) {
    return res.render('auth/register', {
      title: 'Register',
      error: 'Username already exists',
      formData: { username },
    });
  }

  // Create user
  try {
    const passwordHash = await hashPassword(password);

    const result = db
      .prepare(
        'INSERT INTO users (username, password_hash) VALUES (?, ?)'
      )
      .run(username, passwordHash);

    // Create session
    req.session.userId = result.lastInsertRowid as number;

    // Redirect to profile edit (first-time setup)
    res.redirect('/profile/edit');
  } catch (error) {
    console.error('Registration error:', error);
    res.render('auth/register', {
      title: 'Register',
      error: 'An error occurred during registration',
      formData: { username },
    });
  }
});

// GET /login
router.get('/login', (req: Request, res: Response) => {
  res.render('auth/login', { title: 'Login' });
});

// POST /login
router.post('/login', async (req: Request, res: Response) => {
  const { username, password } = req.body;

  const user: any = db
    .prepare('SELECT id, password_hash FROM users WHERE username = ?')
    .get(username);

  if (!user) {
    return res.render('auth/login', {
      title: 'Login',
      error: 'Invalid username or password',
      formData: { username },
    });
  }

  const isValid = await comparePassword(password, user.password_hash);

  if (!isValid) {
    return res.render('auth/login', {
      title: 'Login',
      error: 'Invalid username or password',
      formData: { username },
    });
  }

  // Create session
  req.session.userId = user.id;

  // Redirect to posts
  res.redirect('/posts');
});

// POST /logout
router.post('/logout', (req: Request, res: Response) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
    }
    res.redirect('/login');
  });
});

export default router;
