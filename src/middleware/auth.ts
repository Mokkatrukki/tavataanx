import { Request, Response, NextFunction } from 'express';
import db from '../db/database';

declare module 'express-session' {
  interface SessionData {
    userId?: number;
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session?.userId) {
    return res.redirect('/login');
  }
  next();
}

export function optionalAuth(req: Request, res: Response, next: NextFunction) {
  if (req.session?.userId) {
    const user = db.prepare('SELECT id, username, nickname, age, genre, about_me FROM users WHERE id = ?')
      .get(req.session.userId);
    res.locals.user = user;
  }
  next();
}

export function requirePostOwner(req: Request, res: Response, next: NextFunction) {
  const post = db.prepare('SELECT user_id FROM posts WHERE id = ?').get(req.params.id) as any;

  if (!post || post.user_id !== req.session.userId) {
    return res.status(403).send('Forbidden');
  }

  next();
}
