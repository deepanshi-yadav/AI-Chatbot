
const mongoose = require("mongoose");

const conversationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    chatbot: {
      type: String,
      enum: ["General AI", "Health AI", "Study AI", "Career AI"],
      required: true,
    },

    title: {
      type: String,
      default: "New Chat",
      trim: true,
      minlength: [1, "Conversation title cannot be empty"],
      maxlength: [60, "Title cannot exceed 60 characters"],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Conversation", conversationSchema);
