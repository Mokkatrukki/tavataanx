import { Router, Request, Response } from 'express';
import db from '../db/database';
import { requireAuth } from '../middleware/auth';
import { sanitizeInput } from '../middleware/validation';

const router = Router();

// GET /posts/:postId/join - Show join request form
router.get('/posts/:postId/join', requireAuth, (req: Request, res: Response) => {
  const postId = req.params.postId;

  // Get post details
  const post: any = db.prepare(`
    SELECT posts.*, users.nickname as creator_nickname
    FROM posts
    LEFT JOIN users ON posts.user_id = users.id
    WHERE posts.id = ?
  `).get(postId);

  if (!post) {
    return res.status(404).send('Post not found');
  }

  // Check if post is open
  if (post.status !== 'open') {
    return res.redirect(`/posts/${postId}`);
  }

  // Check if user is the creator
  if (post.user_id === req.session.userId) {
    return res.redirect(`/posts/${postId}`);
  }

  // Check if user already requested
  const existingRequest = db.prepare(`
    SELECT id FROM join_requests
    WHERE post_id = ? AND requester_id = ?
  `).get(postId, req.session.userId);

  if (existingRequest) {
    return res.redirect(`/posts/${postId}`);
  }

  res.render('posts/join', {
    title: 'Liity mukaan',
    post,
  });
});

// POST /posts/:postId/join - Create join request and send first message
router.post('/posts/:postId/join', requireAuth, (req: Request, res: Response) => {
  const postId = req.params.postId;
  const { message } = req.body;

  // Validate required field
  if (!message || !message.trim()) {
    const post: any = db.prepare(`
      SELECT posts.*, users.nickname as creator_nickname
      FROM posts
      LEFT JOIN users ON posts.user_id = users.id
      WHERE posts.id = ?
    `).get(postId);

    return res.render('posts/join', {
      title: 'Liity mukaan',
      post,
      error: 'Viesti on pakollinen',
      formData: req.body,
    });
  }

  // Get post to verify it exists and is open
  const post: any = db.prepare('SELECT * FROM posts WHERE id = ?').get(postId);

  if (!post) {
    return res.status(404).send('Post not found');
  }

  if (post.status !== 'open') {
    return res.redirect(`/posts/${postId}`);
  }

  if (post.user_id === req.session.userId) {
    return res.redirect(`/posts/${postId}`);
  }

  // Check if already requested
  const existingRequest: any = db.prepare(`
    SELECT id FROM join_requests
    WHERE post_id = ? AND requester_id = ?
  `).get(postId, req.session.userId);

  if (existingRequest) {
    return res.redirect(`/posts/${postId}`);
  }

  // Sanitize input
  const sanitizedMessage = sanitizeInput(message, 1000);

  // Create join request and first message in a transaction
  try {
    const result = db.prepare(`
      INSERT INTO join_requests (post_id, requester_id, status)
      VALUES (?, ?, 'pending')
    `).run(postId, req.session.userId);

    const joinRequestId = result.lastInsertRowid;

    // Create first message
    db.prepare(`
      INSERT INTO messages (join_request_id, sender_id, message_text, message_type)
      VALUES (?, ?, ?, 'user')
    `).run(joinRequestId, req.session.userId, sanitizedMessage);

    res.redirect(`/posts/${postId}`);
  } catch (error) {
    console.error('Join request creation error:', error);
    const post: any = db.prepare(`
      SELECT posts.*, users.nickname as creator_nickname
      FROM posts
      LEFT JOIN users ON posts.user_id = users.id
      WHERE posts.id = ?
    `).get(postId);

    res.render('posts/join', {
      title: 'Liity mukaan',
      post,
      error: 'Virhe pyynnön lähettämisessä',
      formData: req.body,
    });
  }
});

// POST /join-requests/:id/message - Send a message in the chat
router.post('/join-requests/:id/message', requireAuth, (req: Request, res: Response) => {
  const requestId = req.params.id;
  const { message } = req.body;

  if (!message || !message.trim()) {
    return res.redirect('back');
  }

  // Get join request
  const joinRequest: any = db.prepare(`
    SELECT join_requests.*, posts.user_id as post_creator_id, posts.id as post_id
    FROM join_requests
    LEFT JOIN posts ON join_requests.post_id = posts.id
    WHERE join_requests.id = ?
  `).get(requestId);

  if (!joinRequest) {
    return res.status(404).send('Join request not found');
  }

  // Verify user is either creator or requester
  const isCreator = joinRequest.post_creator_id === req.session.userId;
  const isRequester = joinRequest.requester_id === req.session.userId;

  if (!isCreator && !isRequester) {
    return res.status(403).send('Unauthorized');
  }

  // Sanitize and save message
  const sanitizedMessage = sanitizeInput(message, 1000);

  try {
    db.prepare(`
      INSERT INTO messages (join_request_id, sender_id, message_text, message_type)
      VALUES (?, ?, ?, 'user')
    `).run(requestId, req.session.userId, sanitizedMessage);

    res.redirect(`/posts/${joinRequest.post_id}/chat/${requestId}`);
  } catch (error) {
    console.error('Message send error:', error);
    res.redirect(`/posts/${joinRequest.post_id}/chat/${requestId}`);
  }
});

// POST /join-requests/:id/accept - Accept join request
router.post('/join-requests/:id/accept', requireAuth, (req: Request, res: Response) => {
  const requestId = req.params.id;

  // Get join request
  const joinRequest: any = db.prepare(`
    SELECT join_requests.*, posts.user_id as post_creator_id, posts.id as post_id
    FROM join_requests
    LEFT JOIN posts ON join_requests.post_id = posts.id
    WHERE join_requests.id = ?
  `).get(requestId);

  if (!joinRequest) {
    return res.status(404).send('Join request not found');
  }

  // Verify user is the post creator
  if (joinRequest.post_creator_id !== req.session.userId) {
    return res.status(403).send('Unauthorized');
  }

  // Verify request is pending
  if (joinRequest.status !== 'pending') {
    return res.redirect(`/posts/${joinRequest.post_id}`);
  }

  try {
    // Update join request status
    db.prepare(`
      UPDATE join_requests
      SET status = 'accepted'
      WHERE id = ?
    `).run(requestId);

    // Create system message
    db.prepare(`
      INSERT INTO messages (join_request_id, sender_id, message_text, message_type)
      VALUES (?, ?, ?, 'system')
    `).run(requestId, req.session.userId, 'Pyyntö hyväksyttiin');

    res.redirect(`/posts/${joinRequest.post_id}/chat/${requestId}`);
  } catch (error) {
    console.error('Accept request error:', error);
    res.redirect(`/posts/${joinRequest.post_id}/chat/${requestId}`);
  }
});

// POST /join-requests/:id/reject - Reject join request
router.post('/join-requests/:id/reject', requireAuth, (req: Request, res: Response) => {
  const requestId = req.params.id;

  // Get join request
  const joinRequest: any = db.prepare(`
    SELECT join_requests.*, posts.user_id as post_creator_id, posts.id as post_id
    FROM join_requests
    LEFT JOIN posts ON join_requests.post_id = posts.id
    WHERE join_requests.id = ?
  `).get(requestId);

  if (!joinRequest) {
    return res.status(404).send('Join request not found');
  }

  // Verify user is the post creator
  if (joinRequest.post_creator_id !== req.session.userId) {
    return res.status(403).send('Unauthorized');
  }

  // Verify request is pending
  if (joinRequest.status !== 'pending') {
    return res.redirect(`/posts/${joinRequest.post_id}`);
  }

  try {
    // Update join request status
    db.prepare(`
      UPDATE join_requests
      SET status = 'rejected'
      WHERE id = ?
    `).run(requestId);

    // Create system message
    db.prepare(`
      INSERT INTO messages (join_request_id, sender_id, message_text, message_type)
      VALUES (?, ?, ?, 'system')
    `).run(requestId, req.session.userId, 'Pyyntö hylättiin');

    res.redirect(`/posts/${joinRequest.post_id}/chat/${requestId}`);
  } catch (error) {
    console.error('Reject request error:', error);
    res.redirect(`/posts/${joinRequest.post_id}/chat/${requestId}`);
  }
});

// OLD ROUTES BELOW - TO BE REMOVED

// GET /join-requests/:id/accept - Show accept form
router.get('/join-requests/:id/accept-old', requireAuth, (req: Request, res: Response) => {
  const requestId = req.params.id;

  // Get join request with post and requester info
  const joinRequest: any = db.prepare(`
    SELECT
      join_requests.*,
      posts.title as post_title,
      posts.user_id as post_creator_id,
      users.nickname as requester_nickname,
      users.username as requester_username,
      users.age as requester_age,
      users.genre as requester_genre,
      users.about_me as requester_about_me
    FROM join_requests
    LEFT JOIN posts ON join_requests.post_id = posts.id
    LEFT JOIN users ON join_requests.requester_id = users.id
    WHERE join_requests.id = ?
  `).get(requestId);

  if (!joinRequest) {
    return res.status(404).send('Join request not found');
  }

  // Verify user is the post creator
  if (joinRequest.post_creator_id !== req.session.userId) {
    return res.status(403).send('Unauthorized');
  }

  // Verify request is pending
  if (joinRequest.status !== 'pending') {
    return res.redirect(`/posts/${joinRequest.post_id}`);
  }

  res.render('join-requests/accept', {
    title: 'Hyväksy pyyntö',
    joinRequest,
  });
});

// POST /join-requests/:id/accept - Accept join request
router.post('/join-requests/:id/accept', requireAuth, (req: Request, res: Response) => {
  const requestId = req.params.id;
  const { response_message, recognition_info } = req.body;

  // Validate required fields
  if (!response_message || !recognition_info) {
    const joinRequest: any = db.prepare(`
      SELECT
        join_requests.*,
        posts.title as post_title,
        posts.user_id as post_creator_id,
        users.nickname as requester_nickname,
        users.username as requester_username,
        users.age as requester_age,
        users.genre as requester_genre,
        users.about_me as requester_about_me
      FROM join_requests
      LEFT JOIN posts ON join_requests.post_id = posts.id
      LEFT JOIN users ON join_requests.requester_id = users.id
      WHERE join_requests.id = ?
    `).get(requestId);

    return res.render('join-requests/accept', {
      title: 'Hyväksy pyyntö',
      joinRequest,
      error: 'Molemmat kentät ovat pakollisia',
      formData: req.body,
    });
  }

  // Get join request
  const joinRequest: any = db.prepare(`
    SELECT join_requests.*, posts.user_id as post_creator_id
    FROM join_requests
    LEFT JOIN posts ON join_requests.post_id = posts.id
    WHERE join_requests.id = ?
  `).get(requestId);

  if (!joinRequest) {
    return res.status(404).send('Join request not found');
  }

  // Verify user is the post creator
  if (joinRequest.post_creator_id !== req.session.userId) {
    return res.status(403).send('Unauthorized');
  }

  // Verify request is pending
  if (joinRequest.status !== 'pending') {
    return res.redirect(`/posts/${joinRequest.post_id}`);
  }

  // Sanitize inputs
  const sanitizedResponseMessage = sanitizeInput(response_message, 500);
  const sanitizedRecognitionInfo = sanitizeInput(recognition_info, 200);

  try {
    // Update join request status
    db.prepare(`
      UPDATE join_requests
      SET status = 'accepted', response_message = ?
      WHERE id = ?
    `).run(sanitizedResponseMessage, requestId);

    // Update post recognition_info
    db.prepare(`
      UPDATE posts
      SET recognition_info = ?
      WHERE id = ?
    `).run(sanitizedRecognitionInfo, joinRequest.post_id);

    res.redirect(`/posts/${joinRequest.post_id}`);
  } catch (error) {
    console.error('Accept request error:', error);
    const joinRequestData = db.prepare(`
      SELECT
        join_requests.*,
        posts.title as post_title,
        posts.user_id as post_creator_id,
        users.nickname as requester_nickname,
        users.username as requester_username,
        users.age as requester_age,
        users.genre as requester_genre,
        users.about_me as requester_about_me
      FROM join_requests
      LEFT JOIN posts ON join_requests.post_id = posts.id
      LEFT JOIN users ON join_requests.requester_id = users.id
      WHERE join_requests.id = ?
    `).get(requestId);

    res.render('join-requests/accept', {
      title: 'Hyväksy pyyntö',
      joinRequest: joinRequestData,
      error: 'Virhe pyynnön hyväksymisessä',
      formData: req.body,
    });
  }
});

// GET /join-requests/:id/reject - Show reject form
router.get('/join-requests/:id/reject', requireAuth, (req: Request, res: Response) => {
  const requestId = req.params.id;

  // Get join request with post and requester info
  const joinRequest: any = db.prepare(`
    SELECT
      join_requests.*,
      posts.title as post_title,
      posts.user_id as post_creator_id,
      users.nickname as requester_nickname,
      users.username as requester_username
    FROM join_requests
    LEFT JOIN posts ON join_requests.post_id = posts.id
    LEFT JOIN users ON join_requests.requester_id = users.id
    WHERE join_requests.id = ?
  `).get(requestId);

  if (!joinRequest) {
    return res.status(404).send('Join request not found');
  }

  // Verify user is the post creator
  if (joinRequest.post_creator_id !== req.session.userId) {
    return res.status(403).send('Unauthorized');
  }

  // Verify request is pending
  if (joinRequest.status !== 'pending') {
    return res.redirect(`/posts/${joinRequest.post_id}`);
  }

  res.render('join-requests/reject', {
    title: 'Hylkää pyyntö',
    joinRequest,
  });
});

// POST /join-requests/:id/reject - Reject join request
router.post('/join-requests/:id/reject', requireAuth, (req: Request, res: Response) => {
  const requestId = req.params.id;
  const { response_message } = req.body;

  // Validate required field
  if (!response_message) {
    const joinRequest: any = db.prepare(`
      SELECT
        join_requests.*,
        posts.title as post_title,
        posts.user_id as post_creator_id,
        users.nickname as requester_nickname,
        users.username as requester_username
      FROM join_requests
      LEFT JOIN posts ON join_requests.post_id = posts.id
      LEFT JOIN users ON join_requests.requester_id = users.id
      WHERE join_requests.id = ?
    `).get(requestId);

    return res.render('join-requests/reject', {
      title: 'Hylkää pyyntö',
      joinRequest,
      error: 'Viesti on pakollinen',
      formData: req.body,
    });
  }

  // Get join request
  const joinRequest: any = db.prepare(`
    SELECT join_requests.*, posts.user_id as post_creator_id
    FROM join_requests
    LEFT JOIN posts ON join_requests.post_id = posts.id
    WHERE join_requests.id = ?
  `).get(requestId);

  if (!joinRequest) {
    return res.status(404).send('Join request not found');
  }

  // Verify user is the post creator
  if (joinRequest.post_creator_id !== req.session.userId) {
    return res.status(403).send('Unauthorized');
  }

  // Verify request is pending
  if (joinRequest.status !== 'pending') {
    return res.redirect(`/posts/${joinRequest.post_id}`);
  }

  // Sanitize input
  const sanitizedResponseMessage = sanitizeInput(response_message, 500);

  try {
    // Update join request status
    db.prepare(`
      UPDATE join_requests
      SET status = 'rejected', response_message = ?
      WHERE id = ?
    `).run(sanitizedResponseMessage, requestId);

    res.redirect(`/posts/${joinRequest.post_id}`);
  } catch (error) {
    console.error('Reject request error:', error);
    const joinRequestData = db.prepare(`
      SELECT
        join_requests.*,
        posts.title as post_title,
        posts.user_id as post_creator_id,
        users.nickname as requester_nickname,
        users.username as requester_username
      FROM join_requests
      LEFT JOIN posts ON join_requests.post_id = posts.id
      LEFT JOIN users ON join_requests.requester_id = users.id
      WHERE join_requests.id = ?
    `).get(requestId);

    res.render('join-requests/reject', {
      title: 'Hylkää pyyntö',
      joinRequest: joinRequestData,
      error: 'Virhe pyynnön hylkäämisessä',
      formData: req.body,
    });
  }
});

export default router;
