const eventService = require('../services/eventServices');
const { createEventSchema, updateEventSchema } = require('../validations/eventValidation');

exports.createEvent = async (req, res) => {
    try {
        const { error } = createEventSchema.validate(req.body);
        if (error) return res.status(400).json({ error: error.details[0].message });

        const event_image = req.file ? req.file.path : null;
        const tags = req.body.tags ? JSON.parse(req.body.tags) : [];

        const data = { ...req.body, tags, event_image };
        const result = await eventService.createEvent(data, req.user.id);

        res.status(201).json({ message: "Event created successfully", data: result });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.getEvents = async (req, res) => {
    try {
        const events = await eventService.getEvents(req.query);
        res.status(200).json({ message: "Events fetched", data: events });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.getEventById = async (req, res) => {
    try {
        const event = await eventService.getEventById(req.params.id);
        res.status(200).json({ message: "Event fetched", data: event });
    } catch (error) {
        res.status(404).json({ error: error.message });
    }
};

exports.updateEvent = async (req, res) => {
    try {
        const { error } = updateEventSchema.validate(req.body);
        if (error) return res.status(400).json({ error: error.details[0].message });

        const data = req.body;

        if (req.file) data.event_image = req.file.path;
        if (req.body.tags) data.tags = JSON.parse(req.body.tags);

        await eventService.updateEvent(req.params.id, data, req.user.id);
        res.status(200).json({ message: "Event updated successfully" });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.deleteEvent = async (req, res) => {
    try {
        await eventService.deleteEvent(req.params.id, req.user.id);
        res.status(200).json({ message: "Event deleted successfully" });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

