const express = require('express');
const router  = express.Router();
const {
  getAllUsers, adminDeletePost,
  adminGetAllPosts, changeUserRole, deleteUser,
} = require('../controllers/admin.controller');
const { verifyToken, requireAdmin } = require('../middleware/auth.middleware');

router.use(verifyToken, requireAdmin);

router.get('/users',              getAllUsers);
router.get('/posts',              adminGetAllPosts);
router.delete('/posts/:id',       adminDeletePost);
router.put('/users/:id/role',     changeUserRole);
router.delete('/users/:id',       deleteUser);       // ← new

module.exports = router;
