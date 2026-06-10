import { Request } from 'express';

declare global {
  namespace Express {
    interface User {
      id: number;
      username: string;
      role: 'owner' | 'coach' | 'reception';
      staffId?: number;
    }

    interface Request {
      user?: User;
    }
  }
}

export {};
