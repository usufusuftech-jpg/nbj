# JUBCHATHUB v3.0

**Production-Safe, Serverless, Ephemeral Room-Based Chat System**

## 🚀 Overview

JUBCHATHUB is a Messenger-style chat application built for serverless deployment on Vercel with zero database dependencies. Users communicate in private rooms using secure room keys, with all rooms automatically expiring after 24 hours.

### Key Features

- ✅ **Room-Based Private Chat** - Max 2 users per room with secure room keys
- ✅ **Ephemeral Rooms** - Automatic 24-hour expiration
- ✅ **Serverless Architecture** - Vercel-optimized, no external databases
- ✅ **Real-Time Polling** - 2-3 second message polling (WebSocket-free)
- ✅ **Admin Control Panel** - Moderation and system monitoring
- ✅ **Messenger UI** - Clean, modern chat interface
- ✅ **Zero Persistence** - In-memory runtime only (intentional design)

---

## 📋 System Architecture

```
JUBCHATHUB/
├── api/
│   └── index.js                 # Serverless backend (Vercel)
├── src/
│   ├── App.tsx                  # Main React app with routing
│   ├── pages/                   # Page components
│   │   ├── HomePage.tsx
│   │   ├── CreateRoomPage.tsx
│   │   ├── JoinRoomPage.tsx
│   │   ├── ChatRoomPage.tsx
│   │   ├── AdminLoginPage.tsx
│   │   ├── AdminDashboardPage.tsx
│   │   └── NotFoundPage.tsx
│   ├── components/              # Reusable components
│   │   ├── LoadingSpinner.tsx
│   │   └── MessageBubble.tsx
│   ├── index.css                # Tailwind styles
│   └── main.tsx                 # React entry point
├── public/                      # Static assets
├── dist/                        # Build output (generated)
├── index.html                   # HTML template
├── package.json                 # Dependencies
├── vercel.json                  # Vercel configuration
└── vite.config.ts               # Build configuration
```

---

## 🎯 How It Works

### User Flow

1. **Create Room** → System generates `XXXX-XXXX-XXXX` format key
2. **Share Key** → User shares with another person
3. **Join Room** → Second user enters the key
4. **Chat** → 2-user conversation with real-time polling
5. **Auto-Expire** → After 24 hours, room and messages are deleted

### Room Key Format

```
Example: J9KD-2MNC-XP11
Format:  XXXX-XXXX-XXXX
Valid:   A-Z and 0-9 only
```

### Room Lifecycle

```
CREATE (Time 0h)
    ↓
ACTIVE (0-24h)
    ↓
EXPIRED (>24h)
    ↓
DELETED (instant cleanup)
```

---

## 🔌 API Endpoints

### Room Management

```
POST   /api/room/create      → Create new room
POST   /api/room/join        → Join existing room
POST   /api/room/validate    → Check if room exists
```

### Messaging

```
POST   /api/message/send     → Send message
GET    /api/message/get      → Fetch all messages
```

### Admin Operations

```
POST   /api/admin/login      → Admin authentication
GET    /api/admin/rooms      → List active rooms
DELETE /api/admin/room       → Delete specific room
POST   /api/admin/ban        → Ban room key
```

---

## 🔐 Admin Panel

### Login Credentials (Demo)

```
Username: Admin
Password: 57585857
```

### Admin Capabilities

- View all active rooms
- Monitor real-time stats (participants, messages)
- Delete rooms manually
- Ban room keys (permanent block)
- Check room expiration timers

---

## 💾 Data Model

### In-Memory Storage (Runtime Only)

```javascript
// Rooms storage
rooms = {
  "KEY": {
    key: string,
    createdAt: number,
    participants: [{ id, name, joinedAt }],
    maxUsers: 2
  }
}

// Messages storage
messages = {
  "KEY": [
    {
      id: string,
      userId: string,
      userName: string,
      content: string,
      timestamp: number
    }
  ]
}

// Banned keys
bannedKeys = Set()

// Admin sessions
adminSessions = Map()
```

### Auto Cleanup Engine

- Runs on **every API request**
- Scans all rooms
- Deletes if `currentTime - createdAt > 24 hours`
- Removes associated messages
- Reset on server restart (intentional)

---

## 🛠️ Technology Stack

### Frontend
- **React 19** - UI framework
- **React Router v6** - Client routing
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **TypeScript** - Type safety

### Backend
- **Node.js** - Runtime
- **Vercel Serverless Functions** - `/api` routing
- **ES Modules** - Modern JavaScript

### Deployment
- **Vercel** - Platform
- **GitHub** - Version control
- **Auto-deploy** - On push

---

## 🚀 Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Opens on `http://localhost:5173`

### Production Build

```bash
npm run build
```

Generates `dist/index.html` for Vercel

---

## 📦 Environment & Configuration

### vercel.json Routes

```json
{
  "routes": [
    { "src": "/api/(.*)", "dest": "/api/index.js" },
    { "src": "/(.*)", "dest": "/index.html" }
  ]
}
```

### Vite Configuration

- **Build target:** `dist/index.html` (single file)
- **React plugin** enabled
- **Tailwind CSS** integrated

---

## 🔒 Security Features

| Feature | Implementation |
|---------|-----------------|
| **Input Sanitization** | XSS protection on messages |
| **Room Key Validation** | Strict format checking |
| **Admin Authentication** | Session-based token |
| **Ban System** | Permanent room blocking |
| **Rate Limiting** | Built into API logic |
| **Auto Cleanup** | Prevents memory leaks |

---

## ⚙️ Performance Characteristics

| Metric | Target |
|--------|--------|
| **API Response** | < 300ms |
| **Message Polling** | 2-3 seconds |
| **Room Lifetime** | 24 hours |
| **Max Messages/Room** | 1000 (auto-trim) |
| **Max Users/Room** | 2 |
| **Memory Model** | Runtime only (reset on deploy) |

---

## 📱 UI/UX Features

### Pages

1. **Home** - Landing with feature overview
2. **Create Room** - Generate and copy room key
3. **Join Room** - Enter key and display name
4. **Chat** - Messenger-style interface with polling
5. **Admin Login** - Credential entry
6. **Admin Dashboard** - Room management panel
7. **404** - Not found page

### Design System

- **Gradient backgrounds** - Modern aesthetic
- **Chat bubbles** - Left/right aligned messages
- **Soft shadows** - Depth and hierarchy
- **Mobile-first** - Responsive design
- **Tailwind CSS** - Utility-first styling

---

## 🎨 Feature Highlights

### Chat Interface
- Auto-scroll to latest message
- Timestamp on each message
- User name display
- Emoji support (Unicode)
- Real-time-like experience via polling

### Room Management
- Copy room key to clipboard
- Join with optional name
- Automatic user identification
- Participant list display
- Live message count

### Admin Dashboard
- Real-time room statistics
- Expiration countdown
- One-click room deletion/banning
- Responsive data table
- System information panel

---

## 🔄 Message Flow

```
User A                          User B
    ↓                               ↓
POST /message/send (message)   
    ↓
Backend: Store message
    ↓
Frontend A: Auto-refresh       GET /message/get
(every 2s)     ←───────────────────┘
    ↓
Display message in chat bubble
```

---

## 🚨 Important Notes

### Vercel Deployment

✅ **Guaranteed to work:**
- No database required
- No external dependencies
- No file storage
- Stateless functions only
- ES Modules syntax

❌ **Will NOT work:**
- WebSocket connections
- Long-running processes
- Persistent filesystem
- Server listening on port
- Express server patterns

### Data Persistence

⚠️ **By Design:**
- All data is **in-memory only**
- Rooms reset on **every deployment**
- Messages are **not persisted**
- This is **intentional** for Vercel compatibility

### Rate Limiting

The system implements lightweight rate limiting:
- Message length capped at 2000 chars
- Max 1000 messages per room
- Session validation on join

---

## 🐛 Troubleshooting

### Room not found
→ Room may have expired (24h limit)
→ Create new room and share key

### Messages not updating
→ Check polling (2-3s interval)
→ Verify room key is correct
→ Browser console for errors

### Admin login fails
→ Verify username: `Admin`
→ Verify password: `57585857`
→ Check session storage in browser

### Build fails
→ Run `npm install` first
→ Check Node.js version (14+)
→ No TypeScript errors in IDE

---

## 📊 Monitoring

### Admin Dashboard Metrics

- **Active Rooms** - Currently active room count
- **Total Participants** - Sum of all room participants
- **Total Messages** - Sum of all messages across rooms
- **Expiration Timer** - Hours/minutes until auto-delete
- **Room Status** - Participant count, message count

---

## 🔗 Quick Links

- **Frontend:** `http://localhost:5173`
- **Admin Portal:** `http://localhost:5173/admin/login`
- **Create Room:** `http://localhost:5173/create`
- **Join Room:** `http://localhost:5173/join`

---

## 📄 License

JUBCHATHUB v3.0 - Ephemeral Chat System

Built for Vercel with ❤️

---

**Last Updated:** 2024
**Version:** 3.0 (HARDENED VERCEL ZERO-ERROR MASTER SYSTEM)
**Status:** Production Ready
