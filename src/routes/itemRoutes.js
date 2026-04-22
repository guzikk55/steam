const express = require('express');
const router = express.Router();
const Items = require('../controllers/itemController');
const { requireLogin } = require('../middleware/auth');

router.get('/', Items.home);
router.get('/catalog', Items.catalog);
router.get('/my-items', requireLogin, Items.myItems);

module.exports = router;
