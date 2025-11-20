import db from './database';
import bcrypt from 'bcrypt';

console.log('Seeding database with test data...');

// Clear existing data
db.exec('DELETE FROM messages');
db.exec('DELETE FROM join_requests');
db.exec('DELETE FROM posts');
db.exec('DELETE FROM users');

// Create test users
const password = bcrypt.hashSync('password123', 10);

const insertUser = db.prepare(`
  INSERT INTO users (username, password_hash, nickname, age, genre, about_me)
  VALUES (?, ?, ?, ?, ?, ?)
`);

const user1 = insertUser.run(
  'user_123',
  password,
  'Mikko',
  25,
  'mies',
  'Tykkään elokuvista ja urheilusta. Olen uusi Oulussa!'
);

const user2 = insertUser.run(
  'moviefan99',
  password,
  'Anna',
  28,
  'nainen',
  'Elokuvafriikki, erityisesti sci-fi ja klasikot.'
);

const user3 = insertUser.run(
  'creator_456',
  password,
  'Jukka',
  30,
  'mies',
  'Urheilu ja hengailu kiinnostaa!'
);

console.log(`✓ Created ${3} test users`);

// Create test posts
const insertPost = db.prepare(`
  INSERT INTO posts (user_id, category, title, description, place_name, city, activity_datetime, recognition_info, status)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const post1 = insertPost.run(
  user1.lastInsertRowid,
  'elokuva',
  'Katsomaan Terminaattori 2',
  'Haluaisin mennä katsomaan klassikko elokuva Terminaattori 2. Olisi kiva jos joku tulee mukaan!',
  'Elokuvateatteri Star',
  'Oulu',
  '2025-11-25 20:30:00',
  'Minulla on punainen takki ja mustat lasit.',
  'open'
);

const post2 = insertPost.run(
  user3.lastInsertRowid,
  'hengailu',
  'Kahville keskustaan',
  'Mennään kahville ja juttelemaan! Rentoa hengailua.',
  'Café Regatta',
  'Helsinki',
  '2025-11-22 15:00:00',
  'Minulla on vihreä pippo.',
  'open'
);

const post3 = insertPost.run(
  user2.lastInsertRowid,
  'urheilu',
  'Lenkille aamulenkkiporukka',
  'Etsitään lenkkikavereita aamulenkille! Rentoa vauhtia.',
  'Tuiran uimaranta',
  'Oulu',
  '2025-11-21 07:00:00',
  null,
  'open'
);

console.log(`✓ Created ${3} test posts`);

// Create test join request
const insertJoinRequest = db.prepare(`
  INSERT INTO join_requests (post_id, requester_id, recognition_info, intro_message, status)
  VALUES (?, ?, ?, ?, ?)
`);

insertJoinRequest.run(
  post1.lastInsertRowid,
  user2.lastInsertRowid,
  'Minulla on sininen reppu',
  'Tykkään myös T2:sta! Haluaisin tulla mukaan.',
  'pending'
);

console.log(`✓ Created test join request`);

console.log('\nSeeding completed successfully!');
console.log('\nTest credentials:');
console.log('  Username: user_123, Password: password123');
console.log('  Username: moviefan99, Password: password123');
console.log('  Username: creator_456, Password: password123');

db.close();
