
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createConversation,
  getConversations,
  sendMessage,
  getMessages,
  renameConversation,
  deleteConversation,
} = require("../controllers/chatController");

router.patch("/conversations/:id", protect, renameConversation);
router.delete("/conversations/:id", protect, deleteConversation);
// Create a new conversation
router.post("/conversations", protect, createConversation);

// Get all conversations
router.get("/conversations", protect, getConversations);

// Send a message
router.post("/message", protect, sendMessage);

// Get conversation messages
router.get("/messages/:id", protect, getMessages);

module.exports = router;
