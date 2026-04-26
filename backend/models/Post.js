const mongoose = require('mongoose');
const slugify  = require('slugify');

const PostSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: 200,
    },
    slug: {
      type: String,
      unique: true,
    },
    excerpt: {
      type: String,
      maxlength: 300,
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
    },
    coverImage: {
      type: String,  // Cloudinary URL
      default: '',
    },
    category: {
      type: String,
      enum: ['technology','lifestyle','travel','food','health','business','education','entertainment','other'],
      default: 'other',
    },
    tags: [String],
    readTime: {
      type: Number,
      default: 1,
    },
    views: {
      type: Number,
      default: 0,
    },
    // Reference to the User who created this post
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

// Auto-generate slug from title before saving
PostSchema.pre('save', function (next) {
  if (this.isModified('title')) {
    this.slug = slugify(this.title, { lower: true, strict: true }) +
                '-' + Date.now().toString(36);
  }
  // Auto-calculate read time (avg 200 words/min)
  if (this.isModified('content')) {
    const words = this.content.trim().split(/\s+/).length;
    this.readTime = Math.max(1, Math.ceil(words / 200));
  }
  next();
});

module.exports = mongoose.model('Post', PostSchema);
