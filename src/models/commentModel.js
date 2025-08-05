const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema({
  content: {
     type: String, 
    required: true 
  },
  postId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Post", 
    required: true 
  },
  authorId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
  },
  isDeleted: { 
    type: Boolean, 
    default: false
   },
  deletedAt: {
     type: Date,
      default: null 
    }
}, { timestamps: true });

module.exports = mongoose.model("Comment", commentSchema);
