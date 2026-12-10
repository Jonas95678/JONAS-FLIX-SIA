const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Public authentication endpoints: registration, login, and ID-token refresh.
router.post('/register', authController.registerUser);
router.post('/login', authController.loginUser);
router.post('/refresh', authController.refreshIdToken);

module.exports = router;
