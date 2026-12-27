# 🚀 Startup Guide - AgentX Multi-Agent System

## 🔴 Error: ECONNREFUSED

You're seeing this error because the backend services are not running or not connected properly.

---

## ✅ Quick Fix - Start All Services

### Option 1: Start Each Service Manually

Open **3 separate terminals** and run:

```powershell
# Terminal 1 - Auth Service (Port 5000)
cd backend\services\auth
npm run dev

# Terminal 2 - Chat Service (Port 5001)
cd backend\services\chat
npm run dev

# Terminal 3 - Agent Service (Port 5002)
cd backend\services\agent
npm run dev
```

### Option 2: Use Concurrently (Recommended)

Create a startup script in the backend root:

```powershell
# From backend directory
cd backend
npm install concurrently --save-dev
```

Then create `backend/package.json`:
```json
{
  "name": "agentx-backend",
  "scripts": {
    "dev:all": "concurrently \"npm --prefix services/auth run dev\" \"npm --prefix services/chat run dev\" \"npm --prefix services/agent run dev\""
  },
  "devDependencies": {
    "concurrently": "^8.2.2"
  }
}
```

Then start all:
```powershell
cd backend
npm run dev:all
```

---

## 🔧 Check Prerequisites

### 1. MongoDB Running?
```powershell
# Check if MongoDB is running
Get-Process -Name mongod -ErrorAction SilentlyContinue
```

If not running:
```powershell
# Start MongoDB
net start MongoDB
# OR if installed manually:
mongod --dbpath C:\data\db
```

### 2. Redis Running?
```powershell
# Check if Redis is running
Get-Process -Name redis-server -ErrorAction SilentlyContinue
```

If not running:
```powershell
# Windows: Download Redis from GitHub
# Or use Docker:
docker run -d -p 6379:6379 redis
```

### 3. Environment Variables Set?

Each service needs a `.env` file:

#### **backend/services/auth/.env**
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/agentx_auth
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY=your-private-key
FIREBASE_CLIENT_EMAIL=your-client-email
```

#### **backend/services/chat/.env**
```env
PORT=5001
MONGO_URI=mongodb://localhost:27017/agentx_chat
```

#### **backend/services/agent/.env**
```env
PORT=5002
MONGO_URI=mongodb://localhost:27017/agentx_agent
REDIS_URL=redis://localhost:6379
CHAT_SERVICE=http://localhost:5001
GROQ_API_KEY=your-groq-api-key
TAVILY_API_KEY=your-tavily-api-key
GOOGLE_API_KEY=your-google-api-key
```

---

## 📋 Service Architecture

```
┌─────────────────────────────────────────┐
│          Frontend (Port 5173)           │
│         React + Vite + Tailwind         │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│      API Gateway (Port 8000)            │
│          Nginx/Express                  │
└──────┬──────────┬──────────────┬────────┘
       │          │              │
       ▼          ▼              ▼
  ┌────────┐ ┌────────┐    ┌─────────┐
  │  Auth  │ │  Chat  │    │  Agent  │
  │  :5000 │ │  :5001 │    │  :5002  │
  └────┬───┘ └────┬───┘    └────┬────┘
       │          │              │
       ▼          ▼              ▼
  ┌─────────────────────────────────┐
  │      MongoDB (Port 27017)       │
  └─────────────────────────────────┘
                   │
                   ▼
            ┌─────────────┐
            │    Redis    │
            │   :6379     │
            └─────────────┘
```

---

## 🔍 Debugging Steps

### 1. Check What's Running
```powershell
# Check all node processes
Get-Process -Name node | Select-Object Id, StartTime

# Check ports in use
netstat -ano | findstr "5000 5001 5002 8000"
```

### 2. Test Each Service
```powershell
# Auth service
curl http://localhost:5000

# Chat service
curl http://localhost:5001

# Agent service
curl http://localhost:5002
```

### 3. Check MongoDB Connection
```powershell
# Connect to MongoDB
mongo
# or
mongosh

# List databases
show dbs
```

### 4. Check Redis Connection
```powershell
# Connect to Redis
redis-cli ping
# Should return: PONG
```

---

## 🎯 Complete Startup Sequence

### Step 1: Start Infrastructure
```powershell
# Start MongoDB
net start MongoDB

# Start Redis (or Docker)
docker run -d -p 6379:6379 redis
```

### Step 2: Start Backend Services
```powershell
# Option A: Separate terminals (3 terminals)
cd backend\services\auth && npm run dev
cd backend\services\chat && npm run dev
cd backend\services\agent && npm run dev

# Option B: One command (after setting up concurrently)
cd backend && npm run dev:all
```

### Step 3: Start Frontend
```powershell
cd frontend
npm run dev
```

### Step 4: Verify
- Frontend: http://localhost:5173
- Auth API: http://localhost:5000
- Chat API: http://localhost:5001
- Agent API: http://localhost:5002

---

## 🐛 Common Issues & Fixes

### Issue 1: Port Already in Use
```powershell
# Find process using port
netstat -ano | findstr ":5000"

# Kill process (replace PID)
taskkill /PID <process_id> /F
```

### Issue 2: MongoDB Not Found
```powershell
# Install MongoDB Community Edition
# Download from: https://www.mongodb.com/try/download/community

# Or use Docker
docker run -d -p 27017:27017 --name mongodb mongo
```

### Issue 3: Redis Not Found
```powershell
# Windows: Use WSL or Docker
docker run -d -p 6379:6379 --name redis redis

# Or download Windows port:
# https://github.com/microsoftarchive/redis/releases
```

### Issue 4: Missing Dependencies
```powershell
# Install all dependencies
cd backend\services\auth && npm install
cd backend\services\chat && npm install
cd backend\services\agent && npm install
cd frontend && npm install
```

### Issue 5: .env Files Missing
Create `.env` files as shown in the "Environment Variables" section above.

---

## 📝 Logs to Check

### View Service Logs
```powershell
# Auth service logs
cd backend\services\auth
npm run dev
# Look for: "auth server is running on port 5000"

# Chat service logs
cd backend\services\chat
npm run dev
# Look for: "chat server is running on port 5001"

# Agent service logs
cd backend\services\agent
npm run dev
# Look for: "agent server is running on port 5002"
```

### Expected Output
```
✓ MongoDB connected successfully
✓ Redis connected successfully
✓ auth server is running on port 5000
✓ chat server is running on port 5001
✓ agent server is running on port 5002
```

---

## 🔄 Restart Services

If services are stuck or not responding:

```powershell
# Kill all node processes
Get-Process -Name node | Stop-Process -Force

# Restart each service
cd backend\services\auth && npm run dev
cd backend\services\chat && npm run dev
cd backend\services\agent && npm run dev
```

---

## ✅ Health Check Script

Create `backend/health-check.js`:
```javascript
import http from 'http';

const services = [
  { name: 'Auth', port: 5000 },
  { name: 'Chat', port: 5001 },
  { name: 'Agent', port: 5002 },
];

services.forEach(({ name, port }) => {
  http.get(`http://localhost:${port}`, (res) => {
    console.log(`✓ ${name} service: Running (${res.statusCode})`);
  }).on('error', () => {
    console.log(`✗ ${name} service: Not running`);
  });
});
```

Run it:
```powershell
node backend/health-check.js
```

---

## 🎉 Success Checklist

Before using the app, verify:

- [ ] MongoDB is running
- [ ] Redis is running
- [ ] Auth service (5000) responds
- [ ] Chat service (5001) responds
- [ ] Agent service (5002) responds
- [ ] Frontend (5173) loads
- [ ] Can login with Google
- [ ] Can create new chat
- [ ] Can send messages
- [ ] Can upload images

---

## 📞 Still Having Issues?

1. Check all `.env` files exist and have correct values
2. Verify MongoDB and Redis are running
3. Check firewall isn't blocking ports
4. Try restarting your computer
5. Check Node.js version: `node --version` (should be v18+)

---

## 🚀 Quick Start (All in One)

```powershell
# 1. Start MongoDB (if not already running)
net start MongoDB

# 2. Start Redis (Docker)
docker run -d -p 6379:6379 redis

# 3. Start backend services (3 separate terminals)
# Terminal 1
cd backend\services\auth
npm run dev

# Terminal 2
cd backend\services\chat
npm run dev

# Terminal 3
cd backend\services\agent
npm run dev

# 4. Start frontend (new terminal)
cd frontend
npm run dev

# 5. Open browser
# http://localhost:5173
```

---

**That's it!** Your AgentX multi-agent system should now be running! 🎉
