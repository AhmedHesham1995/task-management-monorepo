import Joi from 'joi';

const objectIdPattern = /^[0-9a-fA-F]{24}$/;

export const createProjectSchema = Joi.object({
  title: Joi.string().required().min(3).max(100).messages({
    'string.empty': 'Project title is required',
    'string.min': 'Project title must be at least 3 characters long',
    'string.max': 'Project title cannot exceed 100 characters',
  }),
  description: Joi.string().required().min(5).max(500).messages({
    'string.empty': 'Project description is required',
    'string.min': 'Description must be at least 5 characters long',
    'string.max': 'Description cannot exceed 500 characters',
  }),
  members: Joi.array().items(Joi.string().pattern(objectIdPattern).messages({
    'string.pattern.base': 'Invalid member user ID format',
  })).default([]),
});

export const updateProjectSchema = Joi.object({
  title: Joi.string().min(3).max(100).messages({
    'string.min': 'Project title must be at least 3 characters long',
    'string.max': 'Project title cannot exceed 100 characters',
  }),
  description: Joi.string().min(5).max(500).messages({
    'string.min': 'Description must be at least 5 characters long',
    'string.max': 'Description cannot exceed 500 characters',
  }),
  members: Joi.array().items(Joi.string().pattern(objectIdPattern).messages({
    'string.pattern.base': 'Invalid member user ID format',
  })),
});
