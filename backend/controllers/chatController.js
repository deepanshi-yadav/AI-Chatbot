
const mongoose = require("mongoose");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const generateAIResponse = require("../services/openaiService");

const validChatbots = [
  "General AI",
  "Health AI",
  "Study AI",
  "Career AI",
];

// Create Conversation
const createConversation = async (req, res) => {
  try {
    const { chatbot } = req.body;

    if (!validChatbots.includes(chatbot)) {
      return res.status(400).json({
        message: "Invalid assistant",
      });
    }

    const conversation = await Conversation.create({
      user: req.user,
      chatbot,
    });

    return res.status(201).json(conversation);
  } catch (error) {
    console.error("Create Conversation Error:", error.message);
    return res.status(500).json({
      message: "Unable to create conversation",
    });
  }
};

// Get User Conversations
const getConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({
      user: req.user,
    }).sort({ updatedAt: -1 });

    return res.json(conversations);
  } catch (error) {
    console.error("Get Conversations Error:", error.message);
    return res.status(500).json({
      message: "Unable to fetch conversations",
    });
  }
};

// Send Message
const sendMessage = async (req, res) => {
  try {
    const { conversationId, content } = req.body;

    if (!conversationId || !mongoose.isValidObjectId(conversationId)) {
      return res.status(400).json({
        message: "Valid conversation ID is required",
      });
    }

    if (
      typeof content !== "string" ||
      !content.trim() ||
      content.trim().length > 10000
    ) {
      return res.status(400).json({
        message: "Message must contain 1 to 10000 characters",
      });
    }

    const conversation = await Conversation.findOne({
      _id: conversationId,
      user: req.user,
    });

    if (!conversation) {
      return res.status(404).json({
        message: "Conversation not found",
      });
    }

    const userContent = content.trim();

    await Message.create({
      conversation: conversationId,
      sender: "user",
      content: userContent,
    });

    const history = await Message.find({
      conversation: conversationId,
    }).sort({ createdAt: 1 });

    const aiReply = await generateAIResponse(
      conversation.chatbot,
      history
    );

    const aiMessage = await Message.create({
      conversation: conversationId,
      sender: "ai",
      content: aiReply,
    });

    if (conversation.title === "New Chat") {
      conversation.title = userContent.substring(0, 40);
    }

    await conversation.save();

    const io = req.app.get("io");

    if (io) {
      io.to(conversationId).emit("newMessage", {
        userMessage: {
          sender: "user",
          content: userContent,
        },
        aiMessage,
      });
    }

    return res.json({
      userMessage: userContent,
      aiMessage,
    });
  } catch (error) {
    console.error("Chat Error:", error.message);

    return res.status(500).json({
      message: "Unable to generate AI response. Please try again.",
    });
  }
};

// Get Conversation Messages
const getMessages = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid conversation ID",
      });
    }

    const conversation = await Conversation.findOne({
      _id: id,
      user: req.user,
    });

    if (!conversation) {
      return res.status(404).json({
        message: "Conversation not found",
      });
    }

    const messages = await Message.find({
      conversation: conversation._id,
    }).sort({ createdAt: 1 });

    return res.json(messages);
  } catch (error) {
    console.error("Get Messages Error:", error.message);
    return res.status(500).json({
      message: "Unable to fetch messages",
    });
  }
};

// Rename Conversation
const renameConversation = async (req, res) => {
  try {
    const { id } = req.params;
    const { title } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid conversation ID",
      });
    }

    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.trim().length > 60
    ) {
      return res.status(400).json({
        message: "Title must contain 1 to 60 characters",
      });
    }

    const conversation = await Conversation.findOneAndUpdate(
      {
        _id: id,
        user: req.user,
      },
      {
        title: title.trim(),
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!conversation) {
      return res.status(404).json({
        message: "Conversation not found",
      });
    }

    return res.json({
      message: "Conversation renamed successfully",
      conversation,
    });
  } catch (error) {
    console.error("Rename Conversation Error:", error.message);
    return res.status(500).json({
      message: "Unable to rename conversation",
    });
  }
};

// Delete Conversation
const deleteConversation = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid conversation ID",
      });
    }

    const conversation = await Conversation.findOne({
      _id: id,
      user: req.user,
    });

    if (!conversation) {
      return res.status(404).json({
        message: "Conversation not found",
      });
    }

    await Message.deleteMany({
      conversation: conversation._id,
    });

    await conversation.deleteOne();

    return res.json({
      message: "Conversation deleted successfully",
    });
  } catch (error) {
    console.error("Delete Conversation Error:", error.message);
    return res.status(500).json({
      message: "Unable to delete conversation",
    });
  }
};

module.exports = {
  createConversation,
  getConversations,
  sendMessage,
  getMessages,
  renameConversation,
  deleteConversation,
};
