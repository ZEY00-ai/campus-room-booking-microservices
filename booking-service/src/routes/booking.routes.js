const router = require('express').Router();
const auth = require('../middlewares/auth');
const controller = require('../controllers/booking.controller');

router.get('/availability', controller.availability); // publik, harus di atas auth

router.use(auth);
router.post('/', controller.create);
router.get('/', controller.list);
router.patch('/:id/cancel', controller.cancel);

module.exports = router;