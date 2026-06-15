# JUBCHATHUB - Quick Start Guide

## 🚀 Deploy in 3 Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Build for Production
```bash
npm run build
```

### 3. Deploy to Vercel
```bash
vercel
```

---

## 💻 Development Mode

```bash
npm run dev
```

Opens on `http://localhost:5173`

---

## 🔗 User Flows

### Create & Share a Room

```
1. Click "Create Room" on home page
2. System generates: J9KD-2MNC-XP11
3. Copy and share the key
4. Click "Enter Chat Room"
5. Start chatting!
```

### Join a Room

```
1. Click "Join Room" on home page
2. Paste the room key you received
3. Enter your name (optional)
4. Click "Join Room"
5. Start chatting!
```

---

## 👨‍💼 Admin Access

### Login to Dashboard

```
URL: http://localhost:5173/admin/login
Username: Admin
Password: 57585857
```

### Admin Actions

- View all active rooms
- Monitor participants & messages
- Delete specific rooms
- Ban room keys permanently

---

## 📋 Key Endpoints

### Frontend Pages
- `/` - Home page
- `/create` - Create room
- `/join` - Join room
- `/chat/:roomKey` - Chat room
- `/admin/login` - Admin login
- `/admin/dashboard` - Admin panel

### API Endpoints
- `POST /api/room/create` - Create room
- `POST /api/room/join` - Join room
- `POST /api/message/send` - Send message
- `GET /api/message/get?roomKey=...` - Get messages
- `POST /api/admin/login` - Admin login
- `GET /api/admin/rooms?sessionId=...` - List rooms
- `DELETE /api/admin/room` - Delete room
- `POST /api/admin/ban` - Ban room

---

## 🔐 Room Key Format

```
Valid:   XXXX-XXXX-XXXX
Example: A1B2-C3D4-E5F6
Length:  14 characters (with dashes)
Chars:   A-Z, 0-9 only
```

---

## ⏱️ Room Lifetime

```
Created:  Time 0h
Active:   0-24 hours
Expires:  After 24 hours
Deleted:  Automatically
```

---

## 💾 Storage

- **Type:** In-memory (Runtime only)
- **Reset:** On every deployment
- **Persistence:** None (intentional)
- **Max Messages:** 1000 per room
- **Max Users:** 2 per room

---

## 🧪 Testing Locally

### Test Create & Chat
1. Run `npm run dev`
2. Go to http://localhost:5173
3. Click "Create Room"
4. Copy the key (e.g., `A1B2-C3D4-E5F6`)
5. Open another browser tab
6. Click "Join Room"
7. Paste the key and join
8. Send messages back and forth

### Test Admin
1. Click "Admin Portal" on home
2. Username: `Admin`
3. Password: `57585857`
4. View rooms and manage them

---

## 📱 Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (responsive)

---

## 🐛 Common Issues

| Issue | Solution |
|-------|----------|
| Room not found | Room expired (24h max). Create new one. |
| Messages slow | Check polling interval (2-3s). Reload page. |
| Admin login fails | Username: `Admin`, Password: `57585857` |
| Can't join room | Check key format (XXXX-XXXX-XXXX) |
| Build fails | Run `npm install` first |

---

## 📊 System Limits

| Limit | Value |
|-------|-------|
| Room lifetime | 24 hours |
| Max users/room | 2 |
| Message polling | 2-3 seconds |
| Max message length | 2000 chars |
| Max messages/room | 1000 |
| Session storage | localStorage + sessionStorage |

---

## 🎯 Features

✅ Room-based chat
✅ Secure room keys
✅ Ephemeral rooms
✅ Real-time polling
✅ Admin panel
✅ Responsive UI
✅ No database
✅ Serverless-ready

---

## 📞 Support

For issues:
1. Check browser console (F12)
2. Verify credentials
3. Check room key format
4. Review API endpoints
5. Check network tab

---

**JUBCHATHUB v3.0** - Production-Ready Ephemeral Chat
