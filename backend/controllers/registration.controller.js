const mongoose = require('mongoose');
const Event = require('../models/Event');
const Registration = require('../models/Registration');

// @desc    Register a student for an event
// @route   POST /api/registrations
const createRegistration = async (req, res, next) => {
  try {
    const { studentName, rollNumber, email, department, eventId } = req.body;

    if (
      !studentName?.toString().trim() ||
      !rollNumber?.toString().trim() ||
      !email?.toString().trim() ||
      !department?.toString().trim() ||
      !eventId?.toString().trim()
    ) {
      return res.status(400).json({
        message: 'All fields are mandatory: studentName, rollNumber, email, department, and eventId.',
      });
    }

    const trimmedEventId = eventId.toString().trim();
    if (!mongoose.Types.ObjectId.isValid(trimmedEventId)) {
      return res.status(400).json({ message: 'Invalid event ID format.' });
    }

    const normalizedRoll = rollNumber.toString().trim().toUpperCase();
    const normalizedEmail = email.toString().trim().toLowerCase();

    // Ensure the selected event exists
    const event = await Event.findById(trimmedEventId);
    if (!event) {
      return res.status(404).json({ message: 'Selected event does not exist.' });
    }

    // Prevent duplicate registration for the same event
    const existingRegistration = await Registration.findOne({
      eventId: trimmedEventId,
      $or: [{ rollNumber: normalizedRoll }, { email: normalizedEmail }],
    });

    if (existingRegistration) {
      return res.status(409).json({
        message: 'This student is already registered for the selected event.',
      });
    }

    // Enforce maximum participants capacity
    const currentCount = await Registration.countDocuments({ eventId: trimmedEventId });
    if (currentCount >= event.maxParticipants) {
      return res.status(400).json({
        message: `Registration closed: "${event.title}" has reached its maximum capacity of ${event.maxParticipants} participants.`,
      });
    }

    const registration = await Registration.create({
      studentName: studentName.toString().trim(),
      rollNumber: normalizedRoll,
      email: normalizedEmail,
      department: department.toString().trim(),
      eventId: trimmedEventId,
    });

    const populatedRegistration = await Registration.findById(registration._id).populate(
      'eventId',
      'title description category venue eventDate maxParticipants'
    );

    return res.status(201).json(populatedRegistration);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'This student is already registered for the selected event.',
      });
    }
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ message: messages.join(' ') });
    }
    return next(error);
  }
};

// @desc    Get all registrations with populated event details
// @route   GET /api/registrations
const getRegistrations = async (req, res, next) => {
  try {
    const registrations = await Registration.find()
      .populate('eventId', 'title description category venue eventDate maxParticipants')
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json(registrations);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createRegistration,
  getRegistrations,
};
