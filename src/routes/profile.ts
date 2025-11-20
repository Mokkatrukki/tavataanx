import { Router, Request, Response } from 'express';
import db from '../db/database';
import { requireAuth } from '../middleware/auth';
import { sanitizeInput } from '../middleware/validation';

const router = Router();

// GET /profile/edit
router.get('/edit', requireAuth, (req: Request, res: Response) => {
  const user: any = db
    .prepare('SELECT * FROM users WHERE id = ?')
    .get(req.session.userId);

  res.render('profile/edit', { title: 'Edit Profile', user });
});

// POST /profile/edit
router.post('/edit', requireAuth, (req: Request, res: Response) => {
  const { nickname, age, genre, about_me } = req.body;

  // Sanitize and validate
  const sanitizedNickname = nickname ? sanitizeInput(nickname, 50) : null;
  const sanitizedAboutMe = about_me ? sanitizeInput(about_me, 500) : null;
  const sanitizedGenre = genre && ['mies', 'nainen', 'muu'].includes(genre) ? genre : null;
  const sanitizedAge = age && !isNaN(parseInt(age)) ? parseInt(age) : null;

  // Update profile
  db.prepare(`
    UPDATE users
    SET nickname = ?, age = ?, genre = ?, about_me = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(sanitizedNickname, sanitizedAge, sanitizedGenre, sanitizedAboutMe, req.session.userId);

  res.redirect('/profile/me');
});

// GET /profile/me
router.get('/me', requireAuth, (req: Request, res: Response) => {
  const user: any = db
    .prepare('SELECT * FROM users WHERE id = ?')
    .get(req.session.userId);

  res.render('profile/me', { title: 'My Profile', user });
});

// GET /profile/:id
router.get('/:id', requireAuth, (req: Request, res: Response) => {
  const profileUser: any = db
    .prepare('SELECT id, username, nickname, age, genre, about_me, created_at FROM users WHERE id = ?')
    .get(req.params.id);

  if (!profileUser) {
    return res.status(404).send('User not found');
  }

  res.render('profile/show', { title: 'User Profile', profileUser });
});

export default router;
