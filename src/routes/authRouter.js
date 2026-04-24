const router = require('express').Router()

const { register, login, setMpin, profile, resetMpin } = require('../controller/authController')
const protect = require('../middleware/authmiddleware')

router.post('/register', register)
router.post('/login', login)
router.put('/set-mpin', protect,setMpin)
router.put('/reset-mpin', protect, resetMpin)
router.get('/profile', protect,profile )  
module.exports = router 