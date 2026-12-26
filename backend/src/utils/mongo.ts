import { Types } from 'mongoose';
import { BadRequestError } from './AppError.js';

export function isValidObjectId(id: string | undefined | null): id is string {
  return Boolean(id && Types.ObjectId.isValid(id));
}

export function toObjectId(id: string, label = 'identifier'): Types.ObjectId {
  if (!Types.ObjectId.isValid(id)) {
    throw new BadRequestError(`Invalid ${label}.`);
  }
  return new Types.ObjectId(id);
}
