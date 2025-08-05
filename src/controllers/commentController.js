const mongoose = require("mongoose");
const commentModel = require("../models/commentModel");
const postModel = require("../models/postModel");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// create Comment 

const createComment = async (req, res) => {
  try {
    const { content, postId } = req.body;
    const authorId = req.authorId;

    if (!content || !postId) {
      return res.status(400).send({ status: false, message: "Content and postId are required" });
    }

    if (!isValidObjectId(postId)) {
      return res.status(400).send({ status: false, message: "Invalid postId" });
    }

    const post = await postModel.findOne({ _id: postId, isDeleted: false });
    if (!post) {
      return res.status(404).send({ status: false, message: "Post not found" });
    }

    const newComment = await commentModel.create({
      content,
      postId,
      authorId
    });

    return res.status(201).send({
      status: true,
      message: "Comment created",
      data: newComment
    });
  } catch (error) {
    return res.status(500).send({ status: false, message: error.message });
  }
};

// Get comment bt post

const getCommentsByPost = async (req, res) => {
  try {
    const postId = req.query.postId;

    if (!isValidObjectId(postId)) {
      return res.status(400).send({ status: false, message: "Invalid postId" });
    }

    const comments = await commentModel.find({ postId, isDeleted: false });

    if (!comments.length) {
      return res.status(404).send({ status: false, message: "No comments found" });
    }

    return res.status(200).send({
      status: true,
      message: "Comments fetched successfully",
      data: comments
    });
  } catch (error) {
    return res.status(500).send({ status: false, message: error.message });
  }
};

// Get Comment By Id 

const getCommentById = async (req, res) => {
  try {
    const commentId = req.params.id;

    if (!isValidObjectId(commentId)) {
      return res.status(400).send({ status: false, message: "Invalid comment ID" });
    }

    const comment = await commentModel.findOne({ _id: commentId, isDeleted: false });

    if (!comment) {
      return res.status(404).send({ status: false, message: "Comment not found" });
    }

    return res.status(200).send({
      status: true,
      message: "Comment fetched",
      data: comment
    });
  } catch (error) {
    return res.status(500).send({ status: false, message: error.message });
  }
};


// update Comment

const updateComment = async (req, res) => {
  try {
    const commentId = req.params.id;
    const authorIdFromToken = req.authorId;
    const { content } = req.body;

    if (!isValidObjectId(commentId)) {
      return res.status(400).send({ status: false, message: "Invalid comment ID" });
    }

    const comment = await commentModel.findOne({ _id: commentId, isDeleted: false });

    if (!comment) {
      return res.status(404).send({ status: false, message: "Comment not found" });
    }

    if (comment.authorId.toString() !== authorIdFromToken) {
      return res.status(403).send({ status: false, message: "Unauthorized to update this comment" });
    }

    if (!content) {
      return res.status(400).send({ status: false, message: "No content provided to update" });
    }

    comment.content = content;
    comment.updatedAt = new Date();
    await comment.save();

    return res.status(200).send({
      status: true,
      message: "Comment updated",
      data: comment
    });
  } catch (error) {
    return res.status(500).send({ status: false, message: error.message });
  }
};

//-----------------------------------
//Delete Comment 


const deleteComment = async (req, res) => {
  try {
    const commentId = req.params.id;
    const authorIdFromToken = req.authorId;

    if (!isValidObjectId(commentId)) {
      return res.status(400).send({ status: false, message: "Invalid comment ID" });
    }

    const comment = await commentModel.findOne({ _id: commentId });

    if (!comment || comment.isDeleted) {
      return res.status(404).send({ status: false, message: "Comment not found or already deleted" });
    }

    if (comment.authorId.toString() !== authorIdFromToken) {
      return res.status(403).send({ status: false, message: "Unauthorized to delete this comment" });
    }

    comment.isDeleted = true;
    comment.deletedAt = new Date();
    await comment.save();

    return res.status(200).send({
      status: true,
      message: "Comment deleted successfully",
      data: comment
    });
  } catch (error) {
    return res.status(500).send({ status: false, message: error.message });
  }
};


module.exports = {
  createComment,
  getCommentsByPost,
  getCommentById,
  updateComment,
  deleteComment
};
