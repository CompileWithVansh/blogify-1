const Post = require('../models/Post');

// ── GET ALL POSTS ─────────────────────────────────────────────────────────────
// GET /api/posts  (public)
exports.getAllPosts = async (req, res, next) => {
  try {
    const { category, search, page = 1, limit = 9 } = req.query;

    // Build filter object
    const filter = {};
    if (category && category !== 'all') filter.category = category;
    if (search) filter.title = { $regex: search, $options: 'i' }; // case-insensitive search

    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .populate('author', 'name email avatar') // join author details
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Post.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: posts,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ── GET SINGLE POST BY SLUG ───────────────────────────────────────────────────
// GET /api/posts/:slug  (public)
exports.getPostBySlug = async (req, res, next) => {
  try {
    const post = await Post.findOne({ slug: req.params.slug })
      .populate('author', 'name email avatar');

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    // Only increment views if:
    // 1. The viewer is NOT the author
    // 2. Use findOneAndUpdate with $inc to avoid race conditions (atomic operation)
    const viewerId = req.user?._id?.toString();
    const authorId = post.author?._id?.toString();
    const isAuthor = viewerId && viewerId === authorId;

    if (!isAuthor) {
      await Post.findByIdAndUpdate(post._id, { $inc: { views: 1 } });
      post.views += 1; // reflect in response
    }

    res.json({ success: true, data: post });
  } catch (error) {
    next(error);
  }
};

// ── CREATE POST ───────────────────────────────────────────────────────────────
// POST /api/posts  (protected)
exports.createPost = async (req, res, next) => {
  try {
    const { title, content, excerpt, category, tags } = req.body;

    // If image was uploaded via multer, req.file.path = Cloudinary URL
    const coverImage = req.file ? req.file.path : '';

    const post = await Post.create({
      title,
      content,
      excerpt,
      category,
      coverImage,
      tags: tags ? tags.split(',').map((t) => t.trim()) : [],
      author: req.user._id, // from verifyToken middleware
    });

    res.status(201).json({ success: true, data: post });
  } catch (error) {
    next(error);
  }
};

// ── UPDATE POST ───────────────────────────────────────────────────────────────
// PUT /api/posts/:id  (protected - owner only)
exports.updatePost = async (req, res, next) => {
  try {
    let post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    // Check ownership — only author or admin can update
    if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const { title, content, excerpt, category, tags } = req.body;
    const coverImage = req.file ? req.file.path : post.coverImage;

    post = await Post.findByIdAndUpdate(
      req.params.id,
      { title, content, excerpt, category, coverImage, tags: tags ? tags.split(',').map((t) => t.trim()) : post.tags },
      { new: true, runValidators: true }
    ).populate('author', 'name email');

    res.json({ success: true, data: post });
  } catch (error) {
    next(error);
  }
};

// ── DELETE POST ───────────────────────────────────────────────────────────────
// DELETE /api/posts/:id  (protected - owner OR admin)
exports.deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    // RBAC: owner can delete their own post, admin can delete any post
    const isOwner = post.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this post' });
    }

    await post.deleteOne();

    res.json({ success: true, message: 'Post deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// ── GET MY POSTS ──────────────────────────────────────────────────────────────
// GET /api/posts/my  (protected)
exports.getMyPosts = async (req, res, next) => {
  try {
    const posts = await Post.find({ author: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: posts, total: posts.length });
  } catch (error) {
    next(error);
  }
};
