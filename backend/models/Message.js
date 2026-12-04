
const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },

    sender: {
      type: String,
      enum: ["user", "ai"],
      required: true,
    },

    content: {
      type: String,
      required: true,
      trim: true,
      minlength: [1, "Message cannot be empty"],
      maxlength: [10000, "Message cannot exceed 10000 characters"],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Message", messageSchema);
