const express = require('express');
const router  = express.Router();
const {
  getAllPosts, getPostBySlug, createPost,
  updatePost, deletePost, getMyPosts,
} = require('../controllers/post.controller');
const { verifyToken, optionalAuth } = require('../middleware/auth.middleware');
const { upload } = require('../config/cloudinary');

// Public routes
router.get('/',      getAllPosts);
router.get('/my',    verifyToken, getMyPosts);
// optionalAuth — attaches user if logged in so we can skip view count for author
router.get('/:slug', optionalAuth, getPostBySlug);

// Protected routes
router.post('/',     verifyToken, upload.single('coverImage'), createPost);
router.put('/:id',   verifyToken, upload.single('coverImage'), updatePost);
router.delete('/:id',verifyToken, deletePost);

module.exports = router;
