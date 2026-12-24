const express = require('express');
const { createEvent, getEvents, deleteEvent } = require('../controllers/event.controller');

const router = express.Router();

router.route('/').post(createEvent).get(getEvents);
router.route('/:id').delete(deleteEvent);

module.exports = router;
