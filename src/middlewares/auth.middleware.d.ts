import { Request, Response, NextFunction } from 'express'; 
declare function authMiddleware(req: Request, res: Response, next: NextFunction): void; 
export default authMiddleware; 
