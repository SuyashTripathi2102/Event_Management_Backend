const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const authenticate = require('../middlewares/authMiddleware');
const { upload } = require('../config/cloudinary');

router.get('/', eventController.getEvents);
router.get('/:id', eventController.getEventById);

router.post('/', authenticate, upload.single('event_image'), eventController.createEvent);
router.put('/:id', authenticate, upload.single('event_image'), eventController.updateEvent);
router.delete('/:id', authenticate, eventController.deleteEvent);

module.exports = router;

