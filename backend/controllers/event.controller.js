const mongoose = require('mongoose');
const Event = require('../models/Event');
const Registration = require('../models/Registration');

const { EVENT_CATEGORIES } = Event;

// Escape special regex characters for safe title searching
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @desc    Add a new event
// @route   POST /api/events
const createEvent = async (req, res, next) => {
  try {
    const { title, description, category, venue, eventDate, maxParticipants } = req.body;

    if (
      !title?.toString().trim() ||
      !description?.toString().trim() ||
      !category?.toString().trim() ||
      !venue?.toString().trim() ||
      !eventDate ||
      maxParticipants === undefined ||
      maxParticipants === null ||
      maxParticipants === ''
    ) {
      return res.status(400).json({
        message: 'All fields are mandatory: title, description, category, venue, eventDate, and maxParticipants.',
      });
    }

    if (!EVENT_CATEGORIES.includes(category.trim())) {
      return res.status(400).json({
        message: `Invalid category. Allowed values are: ${EVENT_CATEGORIES.join(', ')}.`,
      });
    }

    const parsedDate = new Date(eventDate);
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ message: 'Please provide a valid eventDate.' });
    }

    const parsedMax = Number(maxParticipants);
    if (!Number.isFinite(parsedMax) || !Number.isInteger(parsedMax) || parsedMax < 1) {
      return res.status(400).json({ message: 'maxParticipants must be a positive integer (at least 1).' });
    }

    const event = await Event.create({
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      venue: venue.trim(),
      eventDate: parsedDate,
      maxParticipants: parsedMax,
    });

    return res.status(201).json({
      ...event.toObject(),
      registeredCount: 0,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ message: messages.join(' ') });
    }
    return next(error);
  }
};

// @desc    Get all events (supports optional ?search= title query)
// @route   GET /api/events
const getEvents = async (req, res, next) => {
  try {
    const { search, category } = req.query;
    const filter = {};

    if (search && search.trim() !== '') {
      filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    if (category && category.trim() !== '' && category !== 'All') {
      filter.category = category.trim();
    }

    const events = await Event.find(filter).sort({ eventDate: 1, createdAt: -1 }).lean();

    // Attach current registration count per event
    const counts = await Registration.aggregate([
      {
        $group: {
          _id: '$eventId',
          count: { $sum: 1 },
        },
      },
    ]);

    const countMap = counts.reduce((acc, item) => {
      acc[item._id.toString()] = item.count;
      return acc;
    }, {});

    const eventsWithCounts = events.map((event) => ({
      ...event,
      registeredCount: countMap[event._id.toString()] || 0,
    }));

    return res.status(200).json(eventsWithCounts);
  } catch (error) {
    return next(error);
  }
};

// @desc    Delete an event (and its associated registrations)
// @route   DELETE /api/events/:id
const deleteEvent = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid event ID format.' });
    }

    const deletedEvent = await Event.findByIdAndDelete(id);

    if (!deletedEvent) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    const deletedRegs = await Registration.deleteMany({ eventId: id });

    return res.status(200).json({
      message: 'Event deleted successfully.',
      deletedEvent,
      deletedRegistrationsCount: deletedRegs.deletedCount,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createEvent,
  getEvents,
  deleteEvent,
};
