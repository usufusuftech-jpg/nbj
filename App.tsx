/**
 * JUBCHATHUB SERVERLESS BACKEND
 * Vercel-compatible, zero-error architecture
 * In-memory runtime storage only
 */

// In-memory storage (reset on each deployment/restart)
let rooms = {};
let messages = {};
let bannedKeys = new Set();
let adminSessions = new Map();

// Constants
const ROOM_LIFETIME = 24 * 60 * 60 * 1000; // 24 hours
const ADMIN_USERNAME = 'Admin';
const ADMIN_PASSWORD = '57585857';

/**
 * AUTO CLEANUP ENGINE
 * Called before every API request
 */
function cleanupExpiredRooms() {
  const now = Date.now();
  const expiredRooms = [];

  for (const [key, room] of Object.entries(rooms)) {
    if (now - room.createdAt > ROOM_LIFETIME) {
      expiredRooms.push(key);
    }
  }

  expiredRooms.forEach((key) => {
    delete rooms[key];
    delete messages[key];
  });
}

/**
 * Generate secure room key
 * FORMAT: XXXX-XXXX-XXXX
 */
function generateRoomKey() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const segments = [];

  for (let i = 0; i < 3; i++) {
    let segment = '';
    for (let j = 0; j < 4; j++) {
      segment += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    segments.push(segment);
  }

  return segments.join('-');
}

/**
 * Validate room key format
 */
function isValidRoomKey(key) {
  return /^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(key);
}

/**
 * Sanitize input to prevent XSS
 */
function sanitizeInput(input) {
  if (typeof input !== 'string') return '';
  return input
    .substring(0, 2000)
    .replace(/[<>\"'&]/g, (char) => {
      const map = { '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '&': '&amp;' };
      return map[char];
    });
}

/**
 * Parse request body
 */
async function parseBody(req) {
  if (req.method === 'GET') return {};
  try {
    let body = '';
    for await (const chunk of req) {
      body += chunk.toString();
    }
    return JSON.parse(body || '{}');
  } catch {
    return {};
  }
}

/**
 * ROUTE HANDLERS
 */

// POST /api/room/create
async function handleCreateRoom(req, res) {
  cleanupExpiredRooms();
  const roomKey = generateRoomKey();

  rooms[roomKey] = {
    key: roomKey,
    createdAt: Date.now(),
    participants: [],
    maxUsers: 2,
  };

  messages[roomKey] = [];

  return {
    statusCode: 201,
    body: JSON.stringify({
      success: true,
      roomKey: roomKey,
      message: 'Room created successfully',
    }),
  };
}

// POST /api/room/join
async function handleJoinRoom(req, res, body) {
  cleanupExpiredRooms();

  const { roomKey, userName } = body;

  // Validation
  if (!roomKey || !isValidRoomKey(roomKey)) {
    return {
      statusCode: 400,
      body: JSON.stringify({ success: false, message: 'Invalid room key format' }),
    };
  }

  if (bannedKeys.has(roomKey)) {
    return {
      statusCode: 403,
      body: JSON.stringify({ success: false, message: 'Room is banned' }),
    };
  }

  if (!rooms[roomKey]) {
    return {
      statusCode: 404,
      body: JSON.stringify({ success: false, message: 'Room not found or expired' }),
    };
  }

  const room = rooms[roomKey];

  if (room.participants.length >= room.maxUsers) {
    return {
      statusCode: 409,
      body: JSON.stringify({ success: false, message: 'Room is full' }),
    };
  }

  const userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const sanitizedName = sanitizeInput(userName || `User${room.participants.length + 1}`);

  room.participants.push({
    id: userId,
    name: sanitizedName,
    joinedAt: Date.now(),
  });

  return {
    statusCode: 200,
    body: JSON.stringify({
      success: true,
      roomKey: roomKey,
      userId: userId,
      participants: room.participants,
      message: 'Joined room successfully',
    }),
  };
}

// POST /api/room/validate
async function handleValidateRoom(req, res, body) {
  cleanupExpiredRooms();

  const { roomKey } = body;

  if (!roomKey || !isValidRoomKey(roomKey)) {
    return {
      statusCode: 400,
      body: JSON.stringify({ success: false, message: 'Invalid room key format' }),
    };
  }

  const room = rooms[roomKey];

  if (!room) {
    return {
      statusCode: 404,
      body: JSON.stringify({ success: false, message: 'Room not found or expired' }),
    };
  }

  return {
    statusCode: 200,
    body: JSON.stringify({
      success: true,
      room: {
        key: room.key,
        participants: room.participants,
        messageCount: (messages[roomKey] || []).length,
      },
    }),
  };
}

// POST /api/message/send
async function handleSendMessage(req, res, body) {
  cleanupExpiredRooms();

  const { roomKey, userId, userName, content } = body;

  if (!roomKey || !isValidRoomKey(roomKey)) {
    return {
      statusCode: 400,
      body: JSON.stringify({ success: false, message: 'Invalid room key' }),
    };
  }

  if (!rooms[roomKey]) {
    return {
      statusCode: 404,
      body: JSON.stringify({ success: false, message: 'Room expired or not found' }),
    };
  }

  if (!content || typeof content !== 'string') {
    return {
      statusCode: 400,
      body: JSON.stringify({ success: false, message: 'Invalid message content' }),
    };
  }

  const sanitizedContent = sanitizeInput(content);

  if (!messages[roomKey]) {
    messages[roomKey] = [];
  }

  const message = {
    id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    userId: userId,
    userName: sanitizeInput(userName),
    content: sanitizedContent,
    timestamp: Date.now(),
  };

  messages[roomKey].push(message);

  // Keep only last 1000 messages per room
  if (messages[roomKey].length > 1000) {
    messages[roomKey] = messages[roomKey].slice(-1000);
  }

  return {
    statusCode: 201,
    body: JSON.stringify({
      success: true,
      message: message,
    }),
  };
}

// GET /api/message/get
async function handleGetMessages(req, res) {
  cleanupExpiredRooms();

  const url = new URL(req.url, 'http://localhost');
  const roomKey = url.searchParams.get('roomKey');

  if (!roomKey || !isValidRoomKey(roomKey)) {
    return {
      statusCode: 400,
      body: JSON.stringify({ success: false, message: 'Invalid room key' }),
    };
  }

  if (!rooms[roomKey]) {
    return {
      statusCode: 404,
      body: JSON.stringify({ success: false, message: 'Room not found' }),
    };
  }

  const roomMessages = messages[roomKey] || [];

  return {
    statusCode: 200,
    body: JSON.stringify({
      success: true,
      roomKey: roomKey,
      messages: roomMessages,
      participants: rooms[roomKey].participants,
    }),
  };
}

// POST /api/admin/login
async function handleAdminLogin(req, res, body) {
  const { username, password } = body;

  if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
    return {
      statusCode: 401,
      body: JSON.stringify({ success: false, message: 'Invalid credentials' }),
    };
  }

  const sessionId = `admin_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  adminSessions.set(sessionId, {
    createdAt: Date.now(),
    username: username,
  });

  return {
    statusCode: 200,
    body: JSON.stringify({
      success: true,
      sessionId: sessionId,
      message: 'Login successful',
    }),
  };
}

// GET /api/admin/rooms
async function handleGetAdminRooms(req, res) {
  cleanupExpiredRooms();

  const url = new URL(req.url, 'http://localhost');
  const sessionId = url.searchParams.get('sessionId');

  if (!sessionId || !adminSessions.has(sessionId)) {
    return {
      statusCode: 401,
      body: JSON.stringify({ success: false, message: 'Unauthorized' }),
    };
  }

  const roomList = Object.entries(rooms).map(([key, room]) => ({
    key: room.key,
    createdAt: room.createdAt,
    participantCount: room.participants.length,
    messageCount: (messages[key] || []).length,
    expiresIn: ROOM_LIFETIME - (Date.now() - room.createdAt),
  }));

  return {
    statusCode: 200,
    body: JSON.stringify({
      success: true,
      rooms: roomList,
      totalRooms: roomList.length,
    }),
  };
}

// DELETE /api/admin/room
async function handleDeleteAdminRoom(req, res, body) {
  cleanupExpiredRooms();

  const { sessionId, roomKey } = body;

  if (!sessionId || !adminSessions.has(sessionId)) {
    return {
      statusCode: 401,
      body: JSON.stringify({ success: false, message: 'Unauthorized' }),
    };
  }

  if (!roomKey || !isValidRoomKey(roomKey)) {
    return {
      statusCode: 400,
      body: JSON.stringify({ success: false, message: 'Invalid room key' }),
    };
  }

  if (!rooms[roomKey]) {
    return {
      statusCode: 404,
      body: JSON.stringify({ success: false, message: 'Room not found' }),
    };
  }

  delete rooms[roomKey];
  delete messages[roomKey];

  return {
    statusCode: 200,
    body: JSON.stringify({
      success: true,
      message: 'Room deleted successfully',
    }),
  };
}

// POST /api/admin/ban
async function handleBanRoom(req, res, body) {
  cleanupExpiredRooms();

  const { sessionId, roomKey } = body;

  if (!sessionId || !adminSessions.has(sessionId)) {
    return {
      statusCode: 401,
      body: JSON.stringify({ success: false, message: 'Unauthorized' }),
    };
  }

  if (!roomKey || !isValidRoomKey(roomKey)) {
    return {
      statusCode: 400,
      body: JSON.stringify({ success: false, message: 'Invalid room key' }),
    };
  }

  bannedKeys.add(roomKey);
  delete rooms[roomKey];
  delete messages[roomKey];

  return {
    statusCode: 200,
    body: JSON.stringify({
      success: true,
      message: 'Room banned successfully',
    }),
  };
}

// MAIN ROUTER
export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  const url = new URL(req.url, 'http://localhost');
  const pathname = url.pathname;
  const method = req.method;

  let body = {};
  if (method !== 'GET') {
    body = await parseBody(req);
  }

  // Routes
  if (pathname === '/api/room/create' && method === 'POST') {
    const result = await handleCreateRoom(req, res);
    res.writeHead(result.statusCode, { 'Content-Type': 'application/json' });
    res.end(result.body);
  } else if (pathname === '/api/room/join' && method === 'POST') {
    const result = await handleJoinRoom(req, res, body);
    res.writeHead(result.statusCode, { 'Content-Type': 'application/json' });
    res.end(result.body);
  } else if (pathname === '/api/room/validate' && method === 'POST') {
    const result = await handleValidateRoom(req, res, body);
    res.writeHead(result.statusCode, { 'Content-Type': 'application/json' });
    res.end(result.body);
  } else if (pathname === '/api/message/send' && method === 'POST') {
    const result = await handleSendMessage(req, res, body);
    res.writeHead(result.statusCode, { 'Content-Type': 'application/json' });
    res.end(result.body);
  } else if (pathname === '/api/message/get' && method === 'GET') {
    const result = await handleGetMessages(req, res);
    res.writeHead(result.statusCode, { 'Content-Type': 'application/json' });
    res.end(result.body);
  } else if (pathname === '/api/admin/login' && method === 'POST') {
    const result = await handleAdminLogin(req, res, body);
    res.writeHead(result.statusCode, { 'Content-Type': 'application/json' });
    res.end(result.body);
  } else if (pathname === '/api/admin/rooms' && method === 'GET') {
    const result = await handleGetAdminRooms(req, res);
    res.writeHead(result.statusCode, { 'Content-Type': 'application/json' });
    res.end(result.body);
  } else if (pathname === '/api/admin/room' && method === 'DELETE') {
    const result = await handleDeleteAdminRoom(req, res, body);
    res.writeHead(result.statusCode, { 'Content-Type': 'application/json' });
    res.end(result.body);
  } else if (pathname === '/api/admin/ban' && method === 'POST') {
    const result = await handleBanRoom(req, res, body);
    res.writeHead(result.statusCode, { 'Content-Type': 'application/json' });
    res.end(result.body);
  } else {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: false, message: 'Not found' }));
  }
}
