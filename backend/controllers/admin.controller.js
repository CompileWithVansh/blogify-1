const Post = require('../models/Post');
const User = require('../models/User');

// GET /api/admin/users
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, data: users, total: users.length });
  } catch (error) { next(error); }
};

// GET /api/admin/posts
exports.adminGetAllPosts = async (req, res, next) => {
  try {
    const posts = await Post.find().populate('author', 'name email').sort({ createdAt: -1 });
    res.json({ success: true, data: posts, total: posts.length });
  } catch (error) { next(error); }
};

// DELETE /api/admin/posts/:id
exports.adminDeletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
    await post.deleteOne();
    res.json({ success: true, message: 'Post deleted by admin' });
  } catch (error) { next(error); }
};

// PUT /api/admin/users/:id/role
exports.changeUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }

    const targetUser = await User.findById(req.params.id);
    if (!targetUser) return res.status(404).json({ success: false, message: 'User not found' });

    // Protect super admin — cannot be demoted by anyone
    if (targetUser.email === process.env.ADMIN_EMAIL) {
      return res.status(403).json({ success: false, message: 'Super admin role cannot be changed' });
    }

    targetUser.role = role;
    await targetUser.save();
    res.json({ success: true, data: targetUser });
  } catch (error) { next(error); }
};

// DELETE /api/admin/users/:id
exports.deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own account' });
    }

    const targetUser = await User.findById(req.params.id);
    if (!targetUser) return res.status(404).json({ success: false, message: 'User not found' });

    // Protect super admin — cannot be deleted by anyone
    if (targetUser.email === process.env.ADMIN_EMAIL) {
      return res.status(403).json({ success: false, message: 'Super admin cannot be deleted' });
    }

    await User.findByIdAndDelete(req.params.id);
    await Post.deleteMany({ author: req.params.id });
    res.json({ success: true, message: `${targetUser.name} and their posts have been removed` });
  } catch (error) { next(error); }
};
