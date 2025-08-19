import { Request, Response } from 'express';
export declare const softDeleteFolder: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const listTrashFolders: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const restoreFolder: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=folderController.d.ts.map