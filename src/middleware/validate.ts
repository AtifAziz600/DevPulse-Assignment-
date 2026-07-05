import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';

export const requireFields = (fields: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const missing = fields.filter((f) => !req.body[f]);
    if (missing.length > 0) {
      return next(new AppError(400, `Missing required fields: ${missing.join(', ')}`));
    }
    next();
  };
};

const validTypes = ['bug', 'feature_request'];
const validStatuses = ['open', 'in_progress', 'resolved'];

export const validateIssueType = (req: Request, res: Response, next: NextFunction): void => {
  if (req.body.type !== undefined && !validTypes.includes(req.body.type)) {
    return next(new AppError(400, 'Invalid issue type'));
  }
  next();
};

export const validateIssueStatus = (req: Request, res: Response, next: NextFunction): void => {
  if (req.body.status !== undefined && !validStatuses.includes(req.body.status)) {
    return next(new AppError(400, 'Invalid issue status'));
  }
  next();
};

export const validateDescriptionLength = (req: Request, res: Response, next: NextFunction): void => {
  if (req.body.description !== undefined && req.body.description.length < 20) {
    return next(new AppError(400, 'Description must be at least 20 characters'));
  }
  next();
};

export const validateTitleLength = (req: Request, res: Response, next: NextFunction): void => {
  if (req.body.title !== undefined && req.body.title.length > 150) {
    return next(new AppError(400, 'Title must not exceed 150 characters'));
  }
  next();
};