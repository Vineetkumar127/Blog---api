const express = require('express');
const router = express.Router();

// Controllers
const authorController = require('../controllers/authorController');
const commentController = require('../controllers/commentController');
const postController = require('../controllers/postController');
const middleware = require("../middleware/tokenMiddleware");


//Author Routes

router.post("/authors", authorController.registerAuthor);
router.post("/login", authorController.loginAuthor);


// Blog (Post) Routes

router.post("/posts", middleware.middle1, postController.createPost);
router.get("/posts", middleware.middle1, postController.getAllPosts);
router.get("/posts/:postId", middleware.middle1, postController.getPostById);
router.put("/posts/:blogId", middleware.middle1, postController.updatePost);
router.delete("/posts/:blogId", middleware.middle1, postController.deletePostByID);


// Comment Routes

router.post("/comments", middleware.middle1, commentController.createComment);
router.get("/comments", middleware.middle1, commentController.getCommentsByPost);
router.get("/comments/:id", middleware.middle1, commentController.getCommentById);
router.put("/comments/:id", middleware.middle1, commentController.updateComment);
router.delete("/comments/:id", middleware.middle1, commentController.deleteComment);

module.exports = router;
