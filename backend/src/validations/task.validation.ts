import Joi from 'joi';

const objectIdPattern = /^[0-9a-fA-F]{24}$/;

export const createTaskSchema = Joi.object({
  title: Joi.string().required().min(3).max(100).messages({
    'string.empty': 'Task title is required',
    'string.min': 'Task title must be at least 3 characters long',
    'string.max': 'Task title cannot exceed 100 characters',
  }),
  description: Joi.string().required().min(3).max(1000).messages({
    'string.empty': 'Task description is required',
    'string.min': 'Task description must be at least 3 characters long',
    'string.max': 'Task description cannot exceed 1000 characters',
  }),
  status: Joi.string().valid('To Do', 'In Progress', 'Done').default('To Do').messages({
    'any.only': 'Status must be To Do, In Progress, or Done',
  }),
  priority: Joi.string().valid('low', 'medium', 'high').default('medium').messages({
    'any.only': 'Priority must be low, medium, or high',
  }),
  dueDate: Joi.date().iso().allow(null, '').messages({
    'date.format': 'Due date must be a valid ISO date',
  }),
  assignee: Joi.string().pattern(objectIdPattern).allow(null, '').messages({
    'string.pattern.base': 'Invalid assignee user ID format',
  }),
});

export const updateTaskSchema = Joi.object({
  title: Joi.string().min(3).max(100).messages({
    'string.min': 'Task title must be at least 3 characters long',
    'string.max': 'Task title cannot exceed 100 characters',
  }),
  description: Joi.string().min(3).max(1000).messages({
    'string.min': 'Task description must be at least 3 characters long',
    'string.max': 'Task description cannot exceed 1000 characters',
  }),
  status: Joi.string().valid('To Do', 'In Progress', 'Done').messages({
    'any.only': 'Status must be To Do, In Progress, or Done',
  }),
  priority: Joi.string().valid('low', 'medium', 'high').messages({
    'any.only': 'Priority must be low, medium, or high',
  }),
  dueDate: Joi.date().iso().allow(null, '').messages({
    'date.format': 'Due date must be a valid ISO date',
  }),
  assignee: Joi.string().pattern(objectIdPattern).allow(null, '').messages({
    'string.pattern.base': 'Invalid assignee user ID format',
  }),
});
