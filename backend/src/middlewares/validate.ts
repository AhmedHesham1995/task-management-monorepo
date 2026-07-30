import { Request, Response, NextFunction } from 'express';
import { Schema } from 'joi';

export const validate = (schema: Schema, source: 'body' | 'query' | 'params' = 'body') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error, value } = schema.validate(req[source], {
      abortEarly: false,
      stripUnknown: true, // Strips unknown fields for security/sanitization!
    });

    if (error) {
      return next(error);
    }

    // Replace request object with validated and sanitized values
    req[source] = value;
    next();
  };
};

export default validate;
