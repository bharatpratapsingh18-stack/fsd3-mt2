const express = require('express');
const {
  createRegistration,
  getRegistrations,
} = require('../controllers/registration.controller');

const router = express.Router();

router.route('/').post(createRegistration).get(getRegistrations);

module.exports = router;
