const express = require('express');
const router = express.Router();
const Auth = require('../controllers/authController');

router.get('/login', Auth.renderLogin);
router.post('/login', Auth.login);
router.get('/register', Auth.renderRegister);
router.post('/register', Auth.register);
router.get('/logout', Auth.logout);

module.exports = router;
