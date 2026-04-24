const router = require('express').Router();
const { sendMoney, transactionHistory } = require('../controller/transaction.Controller');
const protect = require('../middleware/authmiddleware');

router.post('/send-money',protect,sendMoney);
router.get('/history',protect,transactionHistory)


module.exports = router;