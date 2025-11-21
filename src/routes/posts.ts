import { Router, Request, Response } from 'express';
import db from '../db/database';
import { requireAuth, optionalAuth } from '../middleware/auth';
import { sanitizeInput } from '../middleware/validation';
import { getCityNames, FINNISH_CITIES } from '../data/cities';

const router = Router();

// Create city coordinates lookup object for frontend
const cityCoords = FINNISH_CITIES.reduce((acc, city) => {
  acc[city.name] = { lat: city.lat, lon: city.lon };
  return acc;
}, {} as Record<string, { lat: number; lon: number }>);

// GET /posts - List all posts
router.get('/', optionalAuth, (req: Request, res: Response) => {
  const category = req.query.category as string || '';
  const city = req.query.city as string || '';

  let query = `
    SELECT
      posts.*,
      users.nickname as creator_nickname
    FROM posts
    LEFT JOIN users ON posts.user_id = users.id
    WHERE 1=1
  `;

  const params: any[] = [];

  if (category) {
    query += ' AND posts.category = ?';
    params.push(category);
  }

  if (city) {
    query += ' AND posts.city LIKE ?';
    params.push(`%${city}%`);
  }

  query += ' ORDER BY posts.created_at DESC';

  const posts = db.prepare(query).all(...params);

  res.render('posts/index', {
    title: 'Posts',
    posts,
    category,
    city,
  });
});

// GET /posts/new - Show create post form
router.get('/new', requireAuth, (req: Request, res: Response) => {
  res.render('posts/new', {
    title: 'Create Post',
    cities: getCityNames(),
    cityCoords: cityCoords
  });
});

// POST /posts/new - Create new post
router.post('/new', requireAuth, (req: Request, res: Response) => {
  const {
    category,
    title,
    description,
    place_name,
    city,
    activity_date,
    activity_time,
    latitude,
    longitude,
  } = req.body;

  // Validate required fields
  if (!category || !title || !description || !place_name || !city || !activity_date || !activity_time) {
    return res.render('posts/new', {
      title: 'Create Post',
      error: 'Kaikki pakolliset kentät täytyy täyttää',
      formData: req.body,
      cities: getCityNames(),
      cityCoords: cityCoords
    });
  }

  // Validate category
  const validCategories = ['elokuva', 'urheilu', 'hengailu', 'syöminen', 'pelit', 'muu'];
  if (!validCategories.includes(category)) {
    return res.render('posts/new', {
      title: 'Create Post',
      error: 'Virheellinen kategoria',
      formData: req.body,
      cities: getCityNames(),
      cityCoords: cityCoords
    });
  }

  // Validate date range (today to 7 days ahead)
  const activityDate = new Date(activity_date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const oneWeekFromNow = new Date(today);
  oneWeekFromNow.setDate(today.getDate() + 7);

  if (activityDate < today || activityDate > oneWeekFromNow) {
    return res.render('posts/new', {
      title: 'Create Post',
      error: 'Päivämäärän täytyy olla tänään ja viikon sisällä',
      formData: req.body,
      cities: getCityNames(),
      cityCoords: cityCoords
    });
  }

  // Combine date and time
  const activityDatetime = `${activity_date} ${activity_time}:00`;

  // Sanitize inputs
  const sanitizedTitle = sanitizeInput(title, 100);
  const sanitizedDescription = sanitizeInput(description, 1000);
  const sanitizedPlaceName = sanitizeInput(place_name, 100);
  const sanitizedCity = sanitizeInput(city, 50);

  // Parse coordinates (optional for now, will be added in Session 2)
  const lat = latitude ? parseFloat(latitude) : null;
  const lon = longitude ? parseFloat(longitude) : null;

  // Insert post (recognition_info will be provided when accepting join requests)
  try {
    const result = db.prepare(`
      INSERT INTO posts (user_id, category, title, description, place_name, city, activity_datetime, latitude, longitude)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      req.session.userId,
      category,
      sanitizedTitle,
      sanitizedDescription,
      sanitizedPlaceName,
      sanitizedCity,
      activityDatetime,
      lat,
      lon
    );

    res.redirect(`/posts/${result.lastInsertRowid}`);
  } catch (error) {
    console.error('Post creation error:', error);
    res.render('posts/new', {
      title: 'Create Post',
      error: 'Virhe ilmoituksen luomisessa',
      formData: req.body,
      cities: getCityNames(),
      cityCoords: cityCoords
    });
  }
});

// GET /posts/:id - View single post
router.get('/:id', optionalAuth, (req: Request, res: Response) => {
  const postId = req.params.id;

  // Get post with creator info
  const post: any = db.prepare(`
    SELECT
      posts.*,
      users.nickname as creator_nickname,
      users.age as creator_age,
      users.genre as creator_genre,
      users.about_me as creator_about_me,
      users.username as creator_username
    FROM posts
    LEFT JOIN users ON posts.user_id = users.id
    WHERE posts.id = ?
  `).get(postId);

  if (!post) {
    return res.status(404).send('Post not found');
  }

  // Get join requests if user is the creator
  let joinRequests: any[] = [];
  let requestMessages: any = {};
  if (req.session.userId && req.session.userId === post.user_id) {
    joinRequests = db.prepare(`
      SELECT
        join_requests.*,
        users.nickname as requester_nickname,
        users.username as requester_username,
        users.age as requester_age,
        users.genre as requester_genre
      FROM join_requests
      LEFT JOIN users ON join_requests.requester_id = users.id
      WHERE join_requests.post_id = ?
      ORDER BY join_requests.created_at DESC
    `).all(postId);

    // Fetch messages for all join requests
    joinRequests.forEach((request: any) => {
      const messages = db.prepare(`
        SELECT
          messages.*,
          users.nickname as sender_nickname,
          users.username as sender_username
        FROM messages
        LEFT JOIN users ON messages.sender_id = users.id
        WHERE messages.join_request_id = ?
        ORDER BY messages.created_at ASC
      `).all(request.id);
      requestMessages[request.id] = messages;
    });
  }

  // Check if current user has already requested to join
  let userJoinRequest: any = null;
  let userMessages: any[] = [];
  if (req.session.userId) {
    userJoinRequest = db.prepare(`
      SELECT * FROM join_requests
      WHERE post_id = ? AND requester_id = ?
    `).get(postId, req.session.userId);

    // Fetch messages for user's own join request
    if (userJoinRequest) {
      userMessages = db.prepare(`
        SELECT
          messages.*,
          users.nickname as sender_nickname,
          users.username as sender_username
        FROM messages
        LEFT JOIN users ON messages.sender_id = users.id
        WHERE messages.join_request_id = ?
        ORDER BY messages.created_at ASC
      `).all(userJoinRequest.id);
    }
  }

  const isCreator = req.session.userId === post.user_id;

  res.render('posts/detail', {
    title: post.title,
    post,
    joinRequests,
    requestMessages,
    userJoinRequest,
    userMessages,
    isCreator,
  });
});

// GET /posts/:postId/chat/:requestId - View chat with specific join request
router.get('/:postId/chat/:requestId', requireAuth, (req: Request, res: Response) => {
  const postId = req.params.postId;
  const requestId = req.params.requestId;

  // Get post with creator info
  const post: any = db.prepare(`
    SELECT
      posts.*,
      users.nickname as creator_nickname,
      users.age as creator_age,
      users.genre as creator_genre,
      users.about_me as creator_about_me,
      users.username as creator_username
    FROM posts
    LEFT JOIN users ON posts.user_id = users.id
    WHERE posts.id = ?
  `).get(postId);

  if (!post) {
    return res.status(404).send('Post not found');
  }

  // Get the specific join request
  const joinRequest: any = db.prepare(`
    SELECT
      join_requests.*,
      users.nickname as requester_nickname,
      users.username as requester_username,
      users.age as requester_age,
      users.genre as requester_genre,
      users.about_me as requester_about_me
    FROM join_requests
    LEFT JOIN users ON join_requests.requester_id = users.id
    WHERE join_requests.id = ? AND join_requests.post_id = ?
  `).get(requestId, postId);

  if (!joinRequest) {
    return res.status(404).send('Join request not found');
  }

  // Check authorization: user must be either the post creator or the requester
  const isCreator = req.session.userId === post.user_id;
  const isRequester = req.session.userId === joinRequest.requester_id;

  if (!isCreator && !isRequester) {
    return res.status(403).send('Unauthorized');
  }

  // Get all join requests for navigation (only if creator)
  let allRequests: any[] = [];
  let currentIndex = -1;
  let prevRequestId = null;
  let nextRequestId = null;

  if (isCreator) {
    allRequests = db.prepare(`
      SELECT id FROM join_requests
      WHERE post_id = ?
      ORDER BY created_at DESC
    `).all(postId);

    currentIndex = allRequests.findIndex((r: any) => r.id === parseInt(requestId));
    if (currentIndex > 0) {
      prevRequestId = allRequests[currentIndex - 1].id;
    }
    if (currentIndex < allRequests.length - 1) {
      nextRequestId = allRequests[currentIndex + 1].id;
    }
  }

  // Get messages for this join request
  const messages = db.prepare(`
    SELECT
      messages.*,
      users.nickname as sender_nickname,
      users.username as sender_username
    FROM messages
    LEFT JOIN users ON messages.sender_id = users.id
    WHERE messages.join_request_id = ?
    ORDER BY messages.created_at ASC
  `).all(requestId);

  res.render('posts/chat', {
    title: 'Keskustelu',
    post,
    joinRequest,
    messages,
    isCreator,
    isRequester,
    currentIndex: currentIndex + 1, // 1-indexed for display
    totalRequests: allRequests.length,
    prevRequestId,
    nextRequestId,
  });
});

// POST /posts/:id/close - Close a post
router.post('/:id/close', requireAuth, (req: Request, res: Response) => {
  const postId = req.params.id;

  // Get post
  const post: any = db.prepare('SELECT * FROM posts WHERE id = ?').get(postId);

  if (!post) {
    return res.status(404).send('Post not found');
  }

  // Verify user is the creator
  if (post.user_id !== req.session.userId) {
    return res.status(403).send('Unauthorized');
  }

  // Update post status to closed
  try {
    db.prepare('UPDATE posts SET status = ? WHERE id = ?').run('closed', postId);
    res.redirect(`/posts/${postId}`);
  } catch (error) {
    console.error('Post close error:', error);
    res.redirect(`/posts/${postId}`);
  }
});

export default router;
