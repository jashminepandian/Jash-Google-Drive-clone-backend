import { Request, Response } from 'express';
interface SignupBody {
    name?: string;
    email: string;
    password: string;
}
interface LoginBody {
    email: string;
    password: string;
}
/**
 * Signup Controller
 */
export declare const signup: (req: Request<{}, {}, SignupBody>, res: Response) => Promise<Response<any, Record<string, any>>>;
/**
 * Login Controller
 */
export declare const login: (req: Request<{}, {}, LoginBody>, res: Response) => Promise<Response<any, Record<string, any>>>;
/**
 * Refresh Token Controller
 */
export declare const refresh: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
/**
 * Logout Controller
 */
export declare const logout: (req: Request, res: Response) => Promise<Response<any, Record<string, any>>>;
export {};
//# sourceMappingURL=auth.controller.d.ts.map