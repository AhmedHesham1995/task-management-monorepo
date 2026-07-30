import Joi from 'joi';

export const registerSchema = Joi.object({
  name: Joi.string().required().min(2).max(50).messages({
    'string.empty': 'Name cannot be empty',
    'string.min': 'Name must be at least 2 characters long',
    'string.max': 'Name cannot exceed 50 characters',
  }),
  email: Joi.string().required().email().messages({
    'string.empty': 'Email cannot be empty',
    'string.email': 'Please enter a valid email address',
  }),
  password: Joi.string().required().min(6).messages({
    'string.empty': 'Password cannot be empty',
    'string.min': 'Password must be at least 6 characters long',
  }),
  role: Joi.string().valid('admin', 'member').default('member').messages({
    'any.only': 'Role must be either admin or member',
  }),
});

export const loginSchema = Joi.object({
  email: Joi.string().required().email().messages({
    'string.empty': 'Email cannot be empty',
    'string.email': 'Please enter a valid email address',
  }),
  password: Joi.string().required().messages({
    'string.empty': 'Password cannot be empty',
  }),
});
