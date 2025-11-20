import { Router, Request, Response } from 'express';
import db from '../db/database';
import { requireAuth } from '../middleware/auth';
import { sanitizeInput } from '../middleware/validation';

const router = Router();

// GET /messages/:joinRequestId - View message thread for a specific join request
router.get('/:joinRequestId', requireAuth, (req: Request, res: Response) => {
  const joinRequestId = req.params.joinRequestId;

  // Get join request with post and user details
  const joinRequest: any = db.prepare(`
    SELECT
      join_requests.*,
      posts.id as post_id,
      posts.title as post_title,
      posts.description as post_description,
      posts.place_name as post_place_name,
      posts.city as post_city,
      posts.activity_datetime as post_datetime,
      posts.category as post_category,
      posts.user_id as post_creator_id,
      creator.nickname as creator_nickname,
      creator.username as creator_username,
      requester.nickname as requester_nickname,
      requester.username as requester_username
    FROM join_requests
    LEFT JOIN posts ON join_requests.post_id = posts.id
    LEFT JOIN users as creator ON posts.user_id = creator.id
    LEFT JOIN users as requester ON join_requests.requester_id = requester.id
    WHERE join_requests.id = ?
  `).get(joinRequestId);

  if (!joinRequest) {
    return res.status(404).send('Join request not found');
  }

  // Verify user is either the creator or the requester
  const isCreator = joinRequest.post_creator_id === req.session.userId;
  const isRequester = joinRequest.requester_id === req.session.userId;

  if (!isCreator && !isRequester) {
    return res.status(403).send('Unauthorized');
  }

  // Verify join request is accepted
  if (joinRequest.status !== 'accepted') {
    return res.redirect(`/posts/${joinRequest.post_id}`);
  }

  // Get all messages for this join request
  const messages = db.prepare(`
    SELECT
      messages.*,
      users.nickname as sender_nickname,
      users.username as sender_username
    FROM messages
    LEFT JOIN users ON messages.sender_id = users.id
    WHERE messages.join_request_id = ?
    ORDER BY messages.created_at ASC
  `).all(joinRequestId);

  res.render('messages/thread', {
    title: 'Viestit',
    joinRequest,
    messages,
    isCreator,
    isRequester,
  });
});

// POST /messages/:joinRequestId - Send a message in the thread
router.post('/:joinRequestId', requireAuth, (req: Request, res: Response) => {
  const joinRequestId = req.params.joinRequestId;
  const { message_text } = req.body;

  // Validate message
  if (!message_text || message_text.trim().length === 0) {
    return res.redirect(`/messages/${joinRequestId}`);
  }

  // Get join request to verify access
  const joinRequest: any = db.prepare(`
    SELECT
      join_requests.*,
      posts.user_id as post_creator_id
    FROM join_requests
    LEFT JOIN posts ON join_requests.post_id = posts.id
    WHERE join_requests.id = ?
  `).get(joinRequestId);

  if (!joinRequest) {
    return res.status(404).send('Join request not found');
  }

  // Verify user is either the creator or the requester
  const isCreator = joinRequest.post_creator_id === req.session.userId;
  const isRequester = joinRequest.requester_id === req.session.userId;

  if (!isCreator && !isRequester) {
    return res.status(403).send('Unauthorized');
  }

  // Verify join request is accepted
  if (joinRequest.status !== 'accepted') {
    return res.redirect(`/posts/${joinRequest.post_id}`);
  }

  // Sanitize message
  const sanitizedMessage = sanitizeInput(message_text, 1000);

  // Insert message
  try {
    db.prepare(`
      INSERT INTO messages (join_request_id, sender_id, message_text)
      VALUES (?, ?, ?)
    `).run(joinRequestId, req.session.userId, sanitizedMessage);

    res.redirect(`/messages/${joinRequestId}`);
  } catch (error) {
    console.error('Message send error:', error);
    res.redirect(`/messages/${joinRequestId}`);
  }
});

export default router;
