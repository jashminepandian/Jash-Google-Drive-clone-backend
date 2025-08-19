import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
export declare const uploadFile: (req: AuthRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getFiles: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getFileById: (req: AuthRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=fileController.d.ts.map