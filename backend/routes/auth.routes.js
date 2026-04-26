const express = require('express');
const router  = express.Router();
const { register, login, getMe, updateAvatar, updateProfile } = require('../controllers/auth.controller');
const { verifyToken } = require('../middleware/auth.middleware');

router.post('/register',  register);
router.post('/login',     login);
router.get('/me',         verifyToken, getMe);
router.put('/avatar',     verifyToken, updateAvatar);
router.put('/profile',    verifyToken, updateProfile);

module.exports = router;
