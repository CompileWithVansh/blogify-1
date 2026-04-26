const jwt  = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

const getAvatarUrl = (name) =>
  `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name)}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;

// ── REGISTER ──────────────────────────────────────────────────────────────────
exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ success: false, message: 'Email already registered' });
    const role   = email === process.env.ADMIN_EMAIL ? 'admin' : 'user';
    const avatar = getAvatarUrl(name);
    const user   = await User.create({ name, email, password, role, avatar });
    res.status(201).json({
      success: true,
      token: generateToken(user._id),
      user: { id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar, bio: user.bio },
    });
  } catch (error) { next(error); }
};

// ── LOGIN ─────────────────────────────────────────────────────────────────────
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Please provide email and password' });
    const user = await User.findOne({ email }).select('+password');
    if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    const isMatch = await user.matchPassword(password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    if (!user.avatar) { user.avatar = getAvatarUrl(user.name); await user.save(); }
    res.json({
      success: true,
      token: generateToken(user._id),
      user: { id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar, bio: user.bio },
    });
  } catch (error) { next(error); }
};

// ── GET ME ────────────────────────────────────────────────────────────────────
exports.getMe = async (req, res) => {
  const user = req.user;
  if (!user.avatar) { user.avatar = getAvatarUrl(user.name); await user.save(); }
  res.json({ success: true, user });
};

// ── UPDATE AVATAR ─────────────────────────────────────────────────────────────
exports.updateAvatar = async (req, res, next) => {
  try {
    const { avatar } = req.body;
    if (!avatar) return res.status(400).json({ success: false, message: 'Avatar URL required' });
    const user = await User.findByIdAndUpdate(req.user._id, { avatar }, { new: true });
    res.json({ success: true, user });
  } catch (error) { next(error); }
};

// ── UPDATE PROFILE (bio/tagline) ──────────────────────────────────────────────
exports.updateProfile = async (req, res, next) => {
  try {
    const { bio } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { bio: bio?.slice(0, 60) },  // max 60 chars
      { new: true }
    );
    res.json({ success: true, user });
  } catch (error) { next(error); }
};
