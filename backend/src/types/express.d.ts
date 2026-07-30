import { IUser } from '../models/types';

declare global {
  namespace Express {
    interface Request {
      user?: IUser;
    }
  }
}
