/**
 * Chat App Backend
 * ------------------
 * - Express REST API for dummy login + message history
 * - Socket.io for real-time messaging
 * - Everything is stored in memory (no DB) to keep the assignment simple.
 *   Swap `db.js` for a real database later without touching the routes/socket logic much.
 */

const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
const { v4: uuidv4 } = require("uuid");

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // fine for local dev / assignment; lock this down in production
    methods: ["GET", "POST"],
  },
});

const PORT = process.env.PORT || 4000;

// ---------------------------------------------------------------------------
// "Database" (in-memory)
// ---------------------------------------------------------------------------

// Dummy users for login. In a real app this would be a hashed-password DB table.
const USERS = [
  { username: "alice", password: "password123" },
  { username: "bob", password: "password123" },
];

// Full chat history, most recent last. Kept small on purpose for the demo.
let messages = [];

// username -> socket.id, so we know who is currently online
const onlineUsers = new Map();

// ---------------------------------------------------------------------------
// REST API
// ---------------------------------------------------------------------------

// Dummy login: checks against the hardcoded USERS list above.
// Returns a fake token (just the username, base64'd) - good enough for a demo.
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required." });
  }

  const user = USERS.find((u) => u.username === username && u.password === password);

  if (!user) {
    return res.status(401).json({ error: "Invalid username or password." });
  }

  const token = Buffer.from(`${username}:${Date.now()}`).toString("base64");
  return res.json({ token, username: user.username });
});

// Returns full message history, so a freshly-loaded client can populate the chat.
app.get("/api/messages", (req, res) => {
  res.json(messages);
});

// Simple healthcheck, handy when deploying.
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", onlineUsers: [...onlineUsers.keys()] });
});

// ---------------------------------------------------------------------------
// Socket.io real-time layer
// ---------------------------------------------------------------------------

io.on("connection", (socket) => {
  console.log(`[socket] connected: ${socket.id}`);

  // Client announces who they are right after connecting.
  socket.on("join", (username) => {
    socket.data.username = username;
    onlineUsers.set(username, socket.id);

    console.log(`[socket] ${username} joined`);

    // Let everyone know who's online now.
    io.emit("online_users", [...onlineUsers.keys()]);

    // System message so the room sees someone joined.
    const systemMessage = {
      id: uuidv4(),
      type: "system",
      text: `${username} joined the chat`,
      timestamp: new Date().toISOString(),
    };
    messages.push(systemMessage);
    io.emit("receive_message", systemMessage);
  });

  // Core chat event: someone sends a message, broadcast it to everyone (incl. sender).
  socket.on("send_message", ({ username, text }) => {
    if (!text || !text.trim()) return;

    const message = {
      id: uuidv4(),
      type: "message",
      username,
      text: text.trim(),
      timestamp: new Date().toISOString(),
    };

    messages.push(message);
    // Cap history so memory doesn't grow forever during a long demo session.
    if (messages.length > 500) messages.shift();

    io.emit("receive_message", message);
  });

  // Optional bonus: typing indicator.
  socket.on("typing", (username) => {
    socket.broadcast.emit("user_typing", username);
  });
  socket.on("stop_typing", (username) => {
    socket.broadcast.emit("user_stop_typing", username);
  });

  socket.on("disconnect", () => {
    const username = socket.data.username;
    if (username) {
      onlineUsers.delete(username);
      io.emit("online_users", [...onlineUsers.keys()]);

      const systemMessage = {
        id: uuidv4(),
        type: "system",
        text: `${username} left the chat`,
        timestamp: new Date().toISOString(),
      };
      messages.push(systemMessage);
      io.emit("receive_message", systemMessage);
    }
    console.log(`[socket] disconnected: ${socket.id}`);
  });
});

server.listen(PORT, () => {
  console.log(`Chat backend running on http://localhost:${PORT}`);
});
