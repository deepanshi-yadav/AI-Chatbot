
const express = require("express");
const cors = require("cors");
const http = require("http");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { Server } = require("socket.io");

require("dotenv").config();

const connectDB = require("./config/db");
const Conversation = require("./models/Conversation");
const authRoutes = require("./routes/authRoutes");
const chatRoutes = require("./routes/chatRoutes");

const app = express();
const server = http.createServer(app);

// Allow local frontend and deployed Vercel frontend
const allowedOrigins = [
  "http://localhost:5173",
  ...(process.env.CLIENT_URL || "")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean),
];

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    callback(new Error("Not allowed by CORS"));
  },
  methods: ["GET", "POST", "PATCH", "DELETE"],
};

const io = new Server(server, {
  cors: corsOptions,
});

// Middleware
app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);

// Health check
app.get("/", (req, res) => {
  res.send("AI Chatbot Backend is running!");
});

// Authenticate Socket.io connections
io.use((socket, next) => {
  const token = socket.handshake.auth?.token;

  if (!token) {
    return next(new Error("Authentication required"));
  }

  if (!process.env.JWT_SECRET) {
    return next(new Error("Authentication service unavailable"));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.id) {
      return next(new Error("Invalid token"));
    }

    socket.userId = decoded.id;
    next();
  } catch {
    next(new Error("Invalid or expired token"));
  }
});

// Secure Socket.io events
io.on("connection", (socket) => {
  console.log("Authenticated user connected:", socket.id);

  socket.on("joinConversation", async (conversationId) => {
    try {
      if (!mongoose.isValidObjectId(conversationId)) {
        socket.emit("socketError", "Invalid conversation ID");
        return;
      }

      const conversation = await Conversation.findOne({
        _id: conversationId,
        user: socket.userId,
      });

      if (!conversation) {
        socket.emit("socketError", "Conversation not found or unauthorized");
        return;
      }

      socket.join(conversationId);
      console.log("Joined conversation:", conversationId);
    } catch (error) {
      console.error("Socket join error:", error.message);
      socket.emit("socketError", "Unable to join conversation");
    }
  });

  socket.on("leaveConversation", (conversationId) => {
    if (typeof conversationId === "string") {
      socket.leave(conversationId);
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// Make Socket.io available to controllers
app.set("io", io);

// Handle invalid JSON
app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({
      message: "Invalid JSON request",
    });
  }

  next(error);
});

// Central error handler
app.use((error, req, res, next) => {
  console.error("Server error:", error.message);

  res.status(error.status || 500).json({
    message: error.status ? error.message : "Internal server error",
  });
});

// Start server
const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    server.listen(PORT, "0.0.0.0", () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  });

server.on("error", (error) => {
  console.error("Server startup error:", error.message);
  process.exit(1);
});
