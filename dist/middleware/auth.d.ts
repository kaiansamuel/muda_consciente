import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
export declare function getAdminPassword(): string;
export declare function authMiddleware(req: AuthRequest, res: Response, next: NextFunction): void;
//# sourceMappingURL=auth.d.ts.map