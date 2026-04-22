const express = require('express');
const router = express.Router();
const Trade = require('../controllers/tradeController');
const { requireLogin } = require('../middleware/auth');

router.post('/buy/:id', requireLogin, Trade.buyItem);

router.get('/sell', requireLogin, Trade.renderSellForm);
router.post('/sell', requireLogin, Trade.sellItem);

router.get('/exchange', requireLogin, Trade.renderExchangeForm);
router.post('/exchange', requireLogin, Trade.exchangeItems);

router.get('/history', requireLogin, Trade.history);

module.exports = router;
