const Joi = require('joi');

exports.createEventSchema = Joi.object({
    title: Joi.string().min(3).max(255).required(),
    description: Joi.string().optional().allow(''),
    location: Joi.string().max(255).optional().allow(''),
    start_date: Joi.date().iso().required(),
    end_date: Joi.date().iso().greater(Joi.ref('start_date')).required().messages({
        'date.greater': 'end_date must be after start_date'
    }),
    tags: Joi.string().optional()   
});

exports.updateEventSchema = Joi.object({
    title: Joi.string().min(3).max(255).optional(),
    description: Joi.string().optional().allow(''),
    location: Joi.string().max(255).optional().allow(''),
    start_date: Joi.date().iso().optional(),
    end_date: Joi.date().iso().optional(),
    tags: Joi.string().optional()  
});
