import { Request, Response } from 'express';
export declare const uploadFile: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getFiles: (req: Request, res: Response) => Promise<void>;
export declare const getFileById: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const updateFile: (req: Request, res: Response) => Promise<void>;
export declare const deleteFile: (req: Request, res: Response) => Promise<void>;
//# sourceMappingURL=fileController.d.ts.map